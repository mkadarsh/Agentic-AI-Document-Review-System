import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, Download, Star, RefreshCw, MessageSquare, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDocument } from '../lib/api';
import type { Document } from '../types';
import { cn } from '../lib/utils';

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  const color =
    score >= 8
      ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border-green-200 dark:border-green-800'
      : score >= 6
      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
      : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 border-red-200 dark:border-red-800';
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold', color)}>
      <Star className="h-4 w-4" />
      Score: {score.toFixed(1)} / 10
    </span>
  );
}

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    getDocument(id)
      .then(setDocument)
      .catch(() => {
        toast.error('Failed to load document');
        navigate('/history');
      })
      .finally(() => setIsLoading(false));
  }, [id, navigate]);

  async function handleCopy() {
    if (!document?.generated_output) return;
    await navigator.clipboard.writeText(document.generated_output);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownload() {
    if (!document?.generated_output) return;
    const blob = new Blob([document.generated_output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.title.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Download started!');
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!document) return null;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate('/history')}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to History
      </button>

      {/* Header card */}
      <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{document.title}</h1>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="rounded-full bg-blue-100 dark:bg-blue-900/40 px-3 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-400">
                {document.type}
              </span>
              <ScoreBadge score={document.score} />
              <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                <RefreshCw className="h-3 w-3" />
                {document.revisions} revision{document.revisions !== 1 ? 's' : ''}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {new Date(document.created_at).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={handleCopy}
              className="flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
              {copied ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              <Download className="h-4 w-4" />
              Download
            </button>
          </div>
        </div>
      </div>

      {/* Generated content */}
      <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">Generated Document</h2>
        </div>
        <div className="p-6">
          {document.generated_output ? (
            <pre className="whitespace-pre-wrap font-sans text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
              {document.generated_output}
            </pre>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-sm italic">No content generated yet.</p>
          )}
        </div>
      </div>

      {/* Critic feedback */}
      {document.critic_feedback && document.critic_feedback.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-gray-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">AI Critic Feedback</h2>
          </div>
          <ul className="p-6 space-y-3">
            {document.critic_feedback.map((fb, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/40 text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {i + 1}
                </span>
                {fb}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
