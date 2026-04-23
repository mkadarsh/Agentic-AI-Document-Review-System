import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateDocument } from '../lib/api';

const DOCUMENT_TYPES = [
  'PRD',
  'Business Proposal',
  'SOP',
  'Memo',
  'Compliance Report',
  'Marketing Plan',
  'Project Plan',
] as const;

export default function GeneratePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [type, setType] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ title?: string; type?: string; notes?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  function validate() {
    const errs: typeof errors = {};
    if (!title.trim()) errs.title = 'Title is required';
    if (!type) errs.type = 'Please select a document type';
    if (!notes.trim()) errs.notes = 'Notes or transcript are required';
    else if (notes.trim().length < 20) errs.notes = 'Please provide at least 20 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      const result = await generateDocument(title.trim(), type, notes.trim());
      toast.success(result.message ?? 'Document generated successfully!');
      navigate(`/document/${result.document.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ??
        'Failed to generate document. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Generate New Document</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Provide your notes and let AI agents craft a professional document
        </p>
      </div>

      <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm p-6">
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Document title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q3 Marketing Strategy Plan"
              disabled={isLoading}
              className={`w-full rounded-lg border px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-60 ${
                errors.title ? 'border-red-400' : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            {errors.title && <p className="mt-1.5 text-xs text-red-500">{errors.title}</p>}
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Document type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              disabled={isLoading}
              className={`w-full rounded-lg border px-4 py-2.5 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-60 ${
                errors.type ? 'border-red-400' : 'border-gray-300 dark:border-gray-700'
              }`}
            >
              <option value="">Select a type…</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            {errors.type && <p className="mt-1.5 text-xs text-red-500">{errors.type}</p>}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Notes / transcript
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your raw notes, transcript, or bullet points here. The AI will structure and expand them into a professional document…"
              rows={10}
              disabled={isLoading}
              className={`w-full rounded-lg border px-4 py-3 text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:opacity-60 resize-y min-h-[160px] ${
                errors.notes ? 'border-red-400' : 'border-gray-300 dark:border-gray-700'
              }`}
            />
            <div className="flex items-center justify-between mt-1.5">
              {errors.notes ? (
                <p className="text-xs text-red-500">{errors.notes}</p>
              ) : (
                <span />
              )}
              <p className="text-xs text-gray-400">{notes.length} chars</p>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                AI agents are working…
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Sparkles className="h-4 w-4" />
                Generate Document
              </span>
            )}
          </button>
        </form>

        {isLoading && (
          <div className="mt-6 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-blue-800 dark:text-blue-300">
                  AI agents are working on your document…
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                  This may take up to 30 seconds. The document is being drafted, reviewed, and scored by multiple AI agents.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
