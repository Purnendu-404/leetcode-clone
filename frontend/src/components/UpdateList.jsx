import { useEffect, useMemo, useState } from "react";
import { NavLink } from "react-router";
import { Edit, Search, AlertCircle, FileQuestion } from "lucide-react";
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

function UpdateProblemList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      setError(null);
      try {
        // Adjust this endpoint to match your actual "get all problems" route
        const response = await axiosClient.get("/problems/");
        setProblems(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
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

  return (
    <div className="min-h-screen bg-base-200/40">
      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Select a problem to update</h1>
          <p className="text-sm text-base-content/60">
            {loading ? "Loading problems…" : `${problems.length} problem${problems.length === 1 ? "" : "s"} on the platform`}
          </p>
        </div>

        {/* Filters */}
        {!error && (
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
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-500/5 p-5">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-600" />
            <div>
              <p className="text-sm font-semibold text-rose-600">Couldn't load problems</p>
              <p className="mt-0.5 text-sm text-base-content/60">{error}</p>
            </div>
          </div>
        )}

        {/* Table */}
        {!error && (
          <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
            {loading ? (
              <TableSkeleton />
            ) : filteredProblems.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
                <FileQuestion size={28} className="text-base-content/30" />
                <p className="text-sm font-medium text-base-content/70">
                  {problems.length === 0 ? "No problems yet" : "No problems match your filters"}
                </p>
                <p className="text-xs text-base-content/50">
                  {problems.length === 0
                    ? "Create your first problem to see it here."
                    : "Try a different search term or difficulty."}
                </p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-base-200 text-left text-xs font-semibold uppercase tracking-wide text-base-content/50">
                    <th className="px-6 py-3 font-semibold">Title</th>
                    <th className="px-6 py-3 font-semibold">Difficulty</th>
                    <th className="px-6 py-3 font-semibold">Tag</th>
                    <th className="px-6 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-base-200">
                  {filteredProblems.map((problem) => (
                    <tr key={problem._id} className="group transition-colors hover:bg-base-200/40">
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
                        <NavLink
                          to={`/admin/update/${problem._id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-base-300 px-3 py-1.5 text-xs font-semibold opacity-0 transition-opacity hover:bg-base-200/60 group-hover:opacity-100 sm:opacity-100"
                        >
                          <Edit size={14} />
                          Edit
                        </NavLink>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default UpdateProblemList;