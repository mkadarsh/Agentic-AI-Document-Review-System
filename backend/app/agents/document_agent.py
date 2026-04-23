"""
AI Agent workflow using LangGraph.

Writer Agent → Critic Agent → (if score < 8, repeat up to 3 times) → Final Document
"""

import json
import logging
from typing import Annotated, Any, Dict, List, Optional, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.graph import END, StateGraph

from app.core.config import settings

logger = logging.getLogger(__name__)

# ── LLM ──────────────────────────────────────────────────────────────────────
def _get_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model="gpt-4o",
        temperature=0.3,
        api_key=settings.OPENAI_API_KEY,
    )


# ── State ─────────────────────────────────────────────────────────────────────
class DocumentState(TypedDict):
    title: str
    doc_type: str
    input_notes: str
    current_draft: str
    revision_count: int
    score: float
    approved: bool
    feedback: List[str]


# ── Writer Agent ──────────────────────────────────────────────────────────────
WRITER_SYSTEM = """You are a senior business analyst and technical writer with 15+ years of experience.
Your task is to convert rough notes, bullet points, or transcripts into a polished, 
professional, and highly structured business document.

Guidelines:
- Use clear headings and sub-headings
- Maintain a formal, professional tone
- Ensure all sections are complete and well-developed
- Use numbered lists or bullet points where appropriate
- Include an executive summary / overview section
- Make the document ready for stakeholder presentation
- Format the document in clean Markdown
"""


def writer_agent(state: DocumentState) -> DocumentState:
    """Generate or revise the document draft."""
    llm = _get_llm()
    feedback_section = ""
    if state["feedback"]:
        feedback_section = f"""
**Previous Critic Feedback (address ALL points):**
{chr(10).join(f"- {f}" for f in state["feedback"])}

Revise the document to fully address every piece of feedback above.
"""

    user_prompt = f"""Document Type: {state["doc_type"]}
Title: {state["title"]}

Raw Notes / Input:
{state["input_notes"]}
{feedback_section}
Please produce the complete, professional {state["doc_type"]} document now.
"""

    messages = [SystemMessage(content=WRITER_SYSTEM), HumanMessage(content=user_prompt)]
    response = llm.invoke(messages)
    draft = response.content

    return {
        **state,
        "current_draft": draft,
        "revision_count": state["revision_count"],
    }


# ── Critic Agent ──────────────────────────────────────────────────────────────
CRITIC_SYSTEM = """You are a strict senior document reviewer and quality assurance expert.
Evaluate the provided document and return ONLY valid JSON (no markdown fences).

Scoring criteria (each 0-2 points, total max 10):
1. Completeness – all expected sections for the document type are present
2. Logic & Clarity – ideas flow logically and are clearly expressed
3. Grammar & Language – no grammatical errors, professional vocabulary
4. Formatting – proper headings, lists, spacing, Markdown structure
5. Professional Tone – formal, stakeholder-ready language

Return this exact JSON structure:
{
  "score": <number 1-10>,
  "approved": <true if score >= 8, else false>,
  "feedback": [<string>, ...]
}

Be strict. Only approve documents that are truly publication-ready.
"""


def critic_agent(state: DocumentState) -> DocumentState:
    """Review the current draft and return score + feedback."""
    llm = _get_llm()

    user_prompt = f"""Document Type: {state["doc_type"]}
Title: {state["title"]}

Document to Review:
{state["current_draft"]}

Evaluate and return the JSON review object now.
"""

    messages = [SystemMessage(content=CRITIC_SYSTEM), HumanMessage(content=user_prompt)]
    response = llm.invoke(messages)
    raw = response.content.strip()

    # Strip markdown fences if the model added them
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]

    try:
        review = json.loads(raw)
        score = float(review.get("score", 5))
        approved = bool(review.get("approved", score >= 8))
        feedback = list(review.get("feedback", []))
    except (json.JSONDecodeError, ValueError):
        logger.warning("Critic returned non-JSON; defaulting to score 5")
        score = 5.0
        approved = False
        feedback = ["Unable to parse critic response – please revise for quality."]

    return {
        **state,
        "score": score,
        "approved": approved,
        "feedback": feedback,
        "revision_count": state["revision_count"] + 1,
    }


# ── Routing ───────────────────────────────────────────────────────────────────
MAX_REVISIONS = 3


def should_revise(state: DocumentState) -> str:
    """Decide whether to revise or finish."""
    if state["approved"]:
        return "finish"
    if state["revision_count"] >= MAX_REVISIONS:
        return "finish"
    return "revise"


# ── Graph ─────────────────────────────────────────────────────────────────────
def build_graph() -> StateGraph:
    graph = StateGraph(DocumentState)

    graph.add_node("writer", writer_agent)
    graph.add_node("critic", critic_agent)

    graph.set_entry_point("writer")
    graph.add_edge("writer", "critic")
    graph.add_conditional_edges(
        "critic",
        should_revise,
        {
            "revise": "writer",
            "finish": END,
        },
    )

    return graph.compile()


# ── Public API ────────────────────────────────────────────────────────────────
async def generate_document(
    title: str,
    doc_type: str,
    input_notes: str,
) -> Dict[str, Any]:
    """
    Run the Writer → Critic workflow and return the final state.

    Returns:
        {
            "generated_output": str,
            "score": float,
            "revisions": int,
            "critic_feedback": List[str],
            "approved": bool,
        }
    """
    workflow = build_graph()

    initial_state: DocumentState = {
        "title": title,
        "doc_type": doc_type,
        "input_notes": input_notes,
        "current_draft": "",
        "revision_count": 0,
        "score": 0.0,
        "approved": False,
        "feedback": [],
    }

    final_state = await workflow.ainvoke(initial_state)

    return {
        "generated_output": final_state["current_draft"],
        "score": final_state["score"],
        "revisions": max(0, final_state["revision_count"] - 1),  # revisions after first draft
        "critic_feedback": final_state["feedback"],
        "approved": final_state["approved"],
    }
