import { useEffect, useMemo, useState } from "react";
import { Search, AlertCircle, FileQuestion, Trash2, X } from "lucide-react";
import axiosClient from "../utils/axiosClient";

const DIFFICULTY_STYLES = {
  easy: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  medium: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  hard: "bg-rose-500/10 text-rose-600 border-rose-500/30",
};

const TAG_LABELS = {
  array: "Array",
  linkedList: "Linked List",
  graph: "Graph",
  dp: "Dynamic Programming",
};

function TableSkeleton() {
  return (
    <div className="divide-y divide-base-200">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <div className="h-4 w-48 animate-pulse rounded bg-base-300/60" />
          <div className="h-5 w-16 animate-pulse rounded-full bg-base-300/60" />
          <div className="h-4 w-24 animate-pulse rounded bg-base-300/60" />
          <div className="ml-auto h-8 w-20 animate-pulse rounded-lg bg-base-300/60" />
        </div>
      ))}
    </div>
  );
}

function ConfirmDeleteModal({ problem, isDeleting, onCancel, onConfirm }) {
  if (!problem) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-sm rounded-xl border border-base-300 bg-base-100 p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/10">
            <Trash2 size={18} className="text-rose-600" />
          </div>
          <button
            onClick={onCancel}
            className="rounded-md p-1 text-base-content/40 hover:bg-base-200/60 hover:text-base-content"
          >
            <X size={16} />
          </button>
        </div>
        <h3 className="text-base font-semibold">Delete this problem?</h3>
        <p className="mt-1.5 text-sm text-base-content/60">
          <span className="font-medium text-base-content">{problem.title}</span> will be permanently
          removed. This can't be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border border-base-300 px-4 py-2 text-sm font-semibold hover:bg-base-200/60 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isDeleting ? "Deleting…" : "Delete problem"}
          </button>
        </div>
      </div>
    </div>
  );
}

const AdminDelete = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [pendingDelete, setPendingDelete] = useState(null); // problem object
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await axiosClient.get("/problems/");
        setProblems(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch problems");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProblems();
  }, []);

  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      const matchesSearch = problem.title?.toLowerCase().includes(search.trim().toLowerCase());
      const matchesDifficulty = difficultyFilter === "all" || problem.difficulty === difficultyFilter;
      return matchesSearch && matchesDifficulty;
    });
  }, [problems, search, difficultyFilter]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeletingId(pendingDelete._id);
    setError(null);
    try {
      await axiosClient.delete(`/problems/delete/${pendingDelete._id}`);
      setProblems((prev) => prev.filter((problem) => problem._id !== pendingDelete._id));
      setPendingDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete problem");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-base-200/40">
      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Delete problems</h1>
          <p className="text-sm text-base-content/60">
            {loading
              ? "Loading problems…"
              : `${problems.length} problem${problems.length === 1 ? "" : "s"} on the platform`}
          </p>
        </div>

        {/* Error banner (doesn't replace the table) */}
        {error && (
          <div className="mb-4 flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-500/5 p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        {/* Filters */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title…"
              className="w-full rounded-lg border border-base-300 bg-base-100 py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
            />
          </div>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="rounded-lg border border-base-300 bg-base-100 px-3 py-2 text-sm outline-none focus:border-primary sm:w-44"
          >
            <option value="all">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
          {loading ? (
            <TableSkeleton />
          ) : filteredProblems.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
              <FileQuestion size={28} className="text-base-content/30" />
              <p className="text-sm font-medium text-base-content/70">
                {problems.length === 0 ? "No problems left" : "No problems match your filters"}
              </p>
              <p className="text-xs text-base-content/50">
                {problems.length === 0
                  ? "Everything's been cleared out."
                  : "Try a different search term or difficulty."}
              </p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-base-200 text-left text-xs font-semibold uppercase tracking-wide text-base-content/50">
                  <th className="w-14 px-6 py-3">#</th>
                  <th className="px-6 py-3">Title</th>
                  <th className="px-6 py-3">Difficulty</th>
                  <th className="px-6 py-3">Tag</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-base-200">
                {filteredProblems.map((problem, index) => (
                  <tr key={problem._id} className="transition-colors hover:bg-base-200/40">
                    <td className="px-6 py-3.5 text-base-content/40">{index + 1}</td>
                    <td className="px-6 py-3.5 font-medium">{problem.title}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${DIFFICULTY_STYLES[problem.difficulty] || ""}`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-base-content/70">
                      {TAG_LABELS[problem.tags] || problem.tags}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => setPendingDelete(problem)}
                        disabled={deletingId === problem._id}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-500/10 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        {deletingId === problem._id ? "Deleting…" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <ConfirmDeleteModal
        problem={pendingDelete}
        isDeleting={deletingId === pendingDelete?._id}
        onCancel={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default AdminDelete;