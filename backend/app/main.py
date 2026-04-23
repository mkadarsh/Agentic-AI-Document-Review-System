from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.models.database import Base, engine
from app.models import user, document  # noqa: F401 – ensure tables are registered
from app.api import auth, document as doc_router, admin

# Create DB tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Agentic AI Document Review System",
    description="Multi-agent AI system that converts rough notes into professional documents.",
    version="1.0.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(doc_router.router)
app.include_router(admin.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
