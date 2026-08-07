import { NavLink } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { ChevronDown, Search, Check, FileQuestion } from "lucide-react";
import { useEffect, useMemo, useState, useCallback } from "react";
import { logoutUser } from "../store/authSlice";
import axiosClient from "../utils/axiosClient";

const DIFFICULTY_TEXT = {
  easy: "text-emerald-600",
  medium: "text-amber-600",
  hard: "text-rose-600",
};

const DIFFICULTY_DOT = {
  easy: "bg-emerald-500",
  medium: "bg-amber-500",
  hard: "bg-rose-500",
};

const TAG_LABELS = {
  array: "Array",
  linkedList: "Linked List",
  graph: "Graph",
  dp: "Dynamic Programming",
};

const DIFFICULTIES = ["all", "easy", "medium", "hard"];

function ListSkeleton() {
  return (
    <div className="divide-y divide-base-200 rounded-xl border border-base-300 bg-base-100">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <div className="h-4 w-6 animate-pulse rounded bg-base-300/60" />
          <div className="h-4 w-64 animate-pulse rounded bg-base-300/60" />
          <div className="ml-auto h-4 w-16 animate-pulse rounded bg-base-300/60" />
        </div>
      ))}
    </div>
  );
}

const Home = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    difficulty: "all",
    tag: "all",
    status: "all",
  });

  useEffect(() => {
    const fetchProblems = async () => {
      setLoading(true);
      try {
        const { data } = await axiosClient.get("/problems/");
        setProblems(data);
      } catch (error) {
        console.error("Error fetching problems:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get("/problems/solved");
        setSolvedProblems(data);
      } catch (error) {
        console.error("Error fetching solved problems:", error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

const isSolved = useCallback(
  (id) => solvedProblems.includes(id),
  [solvedProblems]
);

  const filteredProblems = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return problems.filter((problem) => {
      const matchesSearch = problem.title?.toLowerCase().includes(searchTerm);

      const matchesDifficulty =
        filters.difficulty === "all" ||
        problem.difficulty === filters.difficulty;

      const matchesTag =
        filters.tag === "all" || problem.tags?.includes(filters.tag);

      const solved = isSolved(problem._id);

      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "solved" && solved) ||
        (filters.status === "unsolved" && !solved);

      return matchesSearch && matchesDifficulty && matchesTag && matchesStatus;
    });
  }, [problems, search, filters, isSolved]);

  const solvedPct = problems.length
    ? Math.round((solvedProblems.length / problems.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-base-200/40">
      <nav className="navbar border-b border-base-300 bg-base-100 px-6 py-3">
        <div className="navbar-start">
          <NavLink to="/" className="btn btn-ghost text-2xl font-bold">
            LeetCode
          </NavLink>
        </div>

        <div className="navbar-end">
          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost gap-2 rounded-btn text-base"
            >
              <span>{user?.firstName}</span>
              <ChevronDown size={18} className="opacity-60" />
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-10 mt-2 w-56 rounded-box border border-base-300 bg-base-100 p-2 text-base shadow-lg"
            >
              <li className="menu-title">
                <span>{user?.firstName}</span>
              </li>
              <li>
                <NavLink to="/profile">Profile</NavLink>
              </li>
              {user?.role === "admin" && (
                <li>
                  <NavLink to="/admin">Admin</NavLink>
                </li>
              )}
              <li>
                <button onClick={handleLogout}>Logout</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Header row: title + progress */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">Problems</h1>
          {user && problems.length > 0 && (
            <div className="flex items-center gap-3 text-base text-base-content/60">
              <span className="font-semibold text-base-content">
                {solvedProblems.length}/{problems.length} solved
              </span>
              <div className="h-2 w-36 overflow-hidden rounded-full bg-base-300">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${solvedPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative sm:w-80">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search problems…"
              className="w-full rounded-lg border border-base-300 bg-base-100 py-2.5 pl-10 pr-3 text-base outline-none focus:border-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-lg border border-base-300 bg-base-100 p-1">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilters({ ...filters, difficulty: d })}
                  className={`rounded-md px-3.5 py-1.5 text-sm font-semibold capitalize transition-colors ${
                    filters.difficulty === d
                      ? "bg-base-300/70 text-base-content"
                      : "text-base-content/50 hover:text-base-content"
                  }`}
                >
                  {d === "all" ? "All" : d}
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                setFilters({
                  ...filters,
                  status: filters.status === "solved" ? "all" : "solved",
                })
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition-colors ${
                filters.status === "solved"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600"
                  : "border-base-300 text-base-content/60 hover:text-base-content"
              }`}
            >
              <Check size={15} />
              Solved
            </button>

            <select
              value={filters.tag}
              onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
              className="rounded-lg border border-base-300 bg-base-100 px-3.5 py-2 text-sm font-medium outline-none focus:border-primary"
            >
              <option value="all">All tags</option>
              <option value="array">Array</option>
              <option value="linkedList">Linked List</option>
              <option value="graph">Graph</option>
              <option value="dp">DP</option>
            </select>
          </div>
        </div>

        {/* Problem list */}
        {loading ? (
          <ListSkeleton />
        ) : filteredProblems.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-base-300 px-6 py-20 text-center">
            <FileQuestion size={32} className="text-base-content/30" />
            <p className="text-base font-medium text-base-content/70">
              {problems.length === 0
                ? "No problems available yet"
                : "No problems match your filters"}
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100">
            {filteredProblems.map((problem, index) => {
              const solved = isSolved(problem._id);
              return (
                <NavLink
                  key={problem._id}
                  to={`/problems/${problem._id}`}
                  className="flex items-center gap-5 border-b border-base-200 px-6 py-4 text-base transition-colors last:border-b-0 hover:bg-base-200/40"
                >
                  <span className="w-6 shrink-0 text-sm tabular-nums text-base-content/30">
                    {index + 1}
                  </span>

                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${DIFFICULTY_DOT[problem.difficulty] || "bg-base-300"}`}
                    title={problem.difficulty}
                  />

                  <span className="min-w-0 flex-1 truncate font-medium">
                    {problem.title}
                  </span>

                  <span className="hidden shrink-0 text-sm text-base-content/45 sm:inline">
                    {TAG_LABELS[problem.tags] || problem.tags}
                  </span>

                  <span
                    className={`w-16 shrink-0 text-right text-sm font-semibold capitalize ${DIFFICULTY_TEXT[problem.difficulty] || "text-base-content/50"}`}
                  >
                    {problem.difficulty}
                  </span>

                  <span className="w-6 shrink-0 text-right">
                    {solved && (
                      <Check size={18} className="ml-auto text-emerald-600" />
                    )}
                  </span>
                </NavLink>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
