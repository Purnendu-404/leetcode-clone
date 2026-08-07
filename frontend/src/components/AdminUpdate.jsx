import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axiosClient from "../utils/axiosClient";
import { useNavigate, useParams } from "react-router";

// Zod schema matching the problem schema
const problemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  difficulty: z.enum(["easy", "medium", "hard"]),
  tags: z.enum(["array", "linkedList", "graph", "dp"]),
  visibleTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
        explanation: z.string().min(1, "Explanation is required"),
      }),
    )
    .min(1, "At least one visible test case required"),
  hiddenTestCases: z
    .array(
      z.object({
        input: z.string().min(1, "Input is required"),
        output: z.string().min(1, "Output is required"),
      }),
    )
    .min(1, "At least one hidden test case required"),
  startCode: z
    .array(
      z.object({
        language: z.enum(["C++", "Java", "JavaScript"]),
        initialCode: z.string().min(1, "Initial code is required"),
      }),
    )
    .length(3, "All three languages required"),
  referenceSolution: z
    .array(
      z.object({
        language: z.enum(["C++", "Java", "JavaScript"]),
        completeCode: z.string().min(1, "Complete code is required"),
      }),
    )
    .length(3, "All three languages required"),
});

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

const LANGUAGES = ["C++", "Java", "JavaScript"];

const SECTIONS = [
  { id: "basics", label: "Basic Info" },
  { id: "tests", label: "Test Cases" },
  { id: "code", label: "Code Templates" },
];

function SectionCard({ id, title, description, badge, children }) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-xl border border-base-300 bg-base-100 shadow-sm"
    >
      <div className="flex items-start justify-between gap-4 border-b border-base-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-base-content/60">{description}</p>
          )}
        </div>
        {badge}
      </div>
      <div className="p-6">{children}</div>
    </section>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600">
      <svg viewBox="0 0 16 16" fill="currentColor" className="h-3.5 w-3.5 shrink-0">
        <path
          fillRule="evenodd"
          d="M8 1a7 7 0 100 14A7 7 0 008 1zm.75 4a.75.75 0 00-1.5 0v3.5a.75.75 0 001.5 0V5zm-.75 6.5a.875.875 0 100 1.75.875.875 0 000-1.75z"
          clipRule="evenodd"
        />
      </svg>
      {message}
    </p>
  );
}

function CountPill({ count, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-200/60 px-2.5 py-1 text-xs font-medium text-base-content/70">
      <span className="tabular-nums">{count}</span>
      {label}
    </span>
  );
}

// Skeleton shown while the existing problem is being fetched
function LoadingSkeleton() {
  return (
    <div className="mx-auto max-w-6xl gap-8 px-6 py-8 lg:flex">
      <div className="mb-8 h-max lg:w-56 lg:shrink-0">
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-9 animate-pulse rounded-lg bg-base-300/60" />
          ))}
        </div>
      </div>
      <div className="flex-1 space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-xl border border-base-300 bg-base-100 p-6 shadow-sm">
            <div className="mb-4 h-5 w-40 animate-pulse rounded bg-base-300/60" />
            <div className="space-y-3">
              <div className="h-10 animate-pulse rounded-lg bg-base-300/40" />
              <div className="h-24 animate-pulse rounded-lg bg-base-300/40" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminUpdate() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [activeLang, setActiveLang] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      difficulty: "easy",
      tags: "array",
      startCode: LANGUAGES.map((language) => ({ language, initialCode: "" })),
      referenceSolution: LANGUAGES.map((language) => ({ language, completeCode: "" })),
    },
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible,
  } = useFieldArray({ control, name: "visibleTestCases" });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden,
  } = useFieldArray({ control, name: "hiddenTestCases" });

  // Fetch the existing problem and pre-fill the form
  useEffect(() => {
    let isMounted = true;

    const fetchProblem = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await axiosClient.get(`/problems/admin/${id}`);
        if (isMounted) {
          reset(response.data);
        }
      } catch (error) {
        if (isMounted) {
          setLoadError(error.response?.data?.message || error.message);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchProblem();
    return () => {
      isMounted = false;
    };
  }, [id, reset]);

  const difficulty = watch("difficulty");
  const tag = watch("tags");

  const sectionHasError = {
    basics: Boolean(errors.title || errors.description || errors.difficulty || errors.tags),
    tests: Boolean(errors.visibleTestCases || errors.hiddenTestCases),
    code: Boolean(errors.startCode || errors.referenceSolution),
  };

  const onSubmit = async (data) => {
    try {
      await axiosClient.patch(`/problems/update/${id}`, data);
      alert("Problem updated successfully!");
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update problem");
    }
  };

  return (
    <div className="min-h-screen bg-base-200/40">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-base-300 bg-base-100/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Update Problem</h1>
            <p className="text-sm text-base-content/60">
              Editing problem <span className="font-mono">#{id}</span>
            </p>
          </div>
          {!isLoading && !loadError && (
            <div className="hidden items-center gap-2 sm:flex">
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${DIFFICULTY_STYLES[difficulty] || ""}`}
              >
                {difficulty}
              </span>
              <span className="rounded-full border border-base-300 bg-base-200/60 px-3 py-1 text-xs font-medium text-base-content/70">
                {TAG_LABELS[tag]}
              </span>
            </div>
          )}
        </div>
      </div>

      {loadError ? (
        <div className="mx-auto max-w-6xl px-6 py-12">
          <div className="rounded-xl border border-rose-300 bg-rose-500/5 p-8 text-center">
            <p className="text-sm font-semibold text-rose-600">Couldn't load this problem</p>
            <p className="mt-1 text-sm text-base-content/60">{loadError}</p>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-4 rounded-lg border border-base-300 px-4 py-2 text-sm font-semibold hover:bg-base-200/60"
            >
              Back to problems
            </button>
          </div>
        </div>
      ) : isLoading ? (
        <LoadingSkeleton />
      ) : (
        <>
          <form
            id="update-problem-form"
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto max-w-6xl gap-8 px-6 py-8 lg:flex"
          >
            {/* Sidebar nav */}
            <aside className="mb-8 h-max lg:sticky lg:top-24 lg:mb-0 lg:w-56 lg:shrink-0">
              <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
                {SECTIONS.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className={`flex shrink-0 items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-base-300/50 ${
                      sectionHasError[s.id] ? "text-rose-600" : "text-base-content/70"
                    }`}
                  >
                    {s.label}
                    {sectionHasError[s.id] && (
                      <span className="ml-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
                    )}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Main content */}
            <div className="flex-1 space-y-6">
              {/* Basic Information */}
              <SectionCard id="basics" title="Basic Information" description="Title, statement, and classification.">
                <div className="space-y-5">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Title</label>
                    <input
                      {...register("title")}
                      placeholder="e.g. Two Sum"
                      className={`w-full rounded-lg border bg-base-100 px-3 py-2 text-sm outline-none transition-colors focus:border-primary ${
                        errors.title ? "border-rose-400" : "border-base-300"
                      }`}
                    />
                    <FieldError message={errors.title?.message} />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Description</label>
                    <textarea
                      {...register("description")}
                      placeholder="Explain the problem statement, constraints, and examples."
                      rows={6}
                      className={`w-full rounded-lg border bg-base-100 px-3 py-2 text-sm outline-none transition-colors focus:border-primary ${
                        errors.description ? "border-rose-400" : "border-base-300"
                      }`}
                    />
                    <FieldError message={errors.description?.message} />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Difficulty</label>
                      <div className="flex gap-2">
                        {["easy", "medium", "hard"].map((d) => (
                          <label
                            key={d}
                            className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-medium capitalize transition-colors ${
                              difficulty === d
                                ? DIFFICULTY_STYLES[d]
                                : "border-base-300 text-base-content/60 hover:bg-base-200/60"
                            }`}
                          >
                            <input type="radio" value={d} {...register("difficulty")} className="hidden" />
                            {d}
                          </label>
                        ))}
                      </div>
                      <FieldError message={errors.difficulty?.message} />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-sm font-medium">Tag</label>
                      <select
                        {...register("tags")}
                        className={`w-full rounded-lg border bg-base-100 px-3 py-2 text-sm outline-none transition-colors focus:border-primary ${
                          errors.tags ? "border-rose-400" : "border-base-300"
                        }`}
                      >
                        {Object.entries(TAG_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <FieldError message={errors.tags?.message} />
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* Test Cases */}
              <SectionCard
                id="tests"
                title="Test Cases"
                description="Visible cases show in the problem statement; hidden cases are used for grading."
              >
                <div className="space-y-8">
                  {/* Visible */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">Visible Test Cases</h3>
                        <CountPill count={visibleFields.length} label="cases" />
                      </div>
                      <button
                        type="button"
                        onClick={() => appendVisible({ input: "", output: "", explanation: "" })}
                        className="rounded-lg border border-base-300 px-3 py-1.5 text-xs font-semibold hover:bg-base-200/60"
                      >
                        + Add case
                      </button>
                    </div>

                    {errors.visibleTestCases?.root && (
                      <FieldError message={errors.visibleTestCases.root.message} />
                    )}
                    {errors.visibleTestCases?.message && (
                      <FieldError message={errors.visibleTestCases.message} />
                    )}

                    {visibleFields.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-base-300 px-4 py-6 text-center text-sm text-base-content/50">
                        No visible cases yet. Add at least one so solvers can see an example.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {visibleFields.map((field, index) => (
                          <div key={field.id} className="rounded-lg border border-base-300 bg-base-100 p-4">
                            <div className="mb-3 flex items-center justify-between">
                              <span className="text-xs font-semibold text-base-content/50">
                                Case {index + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeVisible(index)}
                                className="text-xs font-medium text-rose-600 hover:underline"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <input
                                  {...register(`visibleTestCases.${index}.input`)}
                                  placeholder="Input"
                                  className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                                />
                                <FieldError message={errors.visibleTestCases?.[index]?.input?.message} />
                              </div>
                              <div>
                                <input
                                  {...register(`visibleTestCases.${index}.output`)}
                                  placeholder="Output"
                                  className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                                />
                                <FieldError message={errors.visibleTestCases?.[index]?.output?.message} />
                              </div>
                            </div>
                            <div className="mt-3">
                              <textarea
                                {...register(`visibleTestCases.${index}.explanation`)}
                                placeholder="Explanation shown to solvers"
                                rows={2}
                                className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 text-sm outline-none focus:border-primary"
                              />
                              <FieldError message={errors.visibleTestCases?.[index]?.explanation?.message} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="h-px bg-base-200" />

                  {/* Hidden */}
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold">Hidden Test Cases</h3>
                        <CountPill count={hiddenFields.length} label="cases" />
                      </div>
                      <button
                        type="button"
                        onClick={() => appendHidden({ input: "", output: "" })}
                        className="rounded-lg border border-base-300 px-3 py-1.5 text-xs font-semibold hover:bg-base-200/60"
                      >
                        + Add case
                      </button>
                    </div>

                    {errors.hiddenTestCases?.message && (
                      <FieldError message={errors.hiddenTestCases.message} />
                    )}

                    {hiddenFields.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-base-300 px-4 py-6 text-center text-sm text-base-content/50">
                        No hidden cases yet. These power grading and stay out of the statement.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {hiddenFields.map((field, index) => (
                          <div
                            key={field.id}
                            className="flex flex-col gap-2 rounded-lg border border-base-300 bg-base-100 p-3 sm:flex-row sm:items-center"
                          >
                            <span className="text-xs font-semibold text-base-content/40 sm:w-14">
                              #{index + 1}
                            </span>
                            <div className="flex-1">
                              <input
                                {...register(`hiddenTestCases.${index}.input`)}
                                placeholder="Input"
                                className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                              />
                              <FieldError message={errors.hiddenTestCases?.[index]?.input?.message} />
                            </div>
                            <div className="flex-1">
                              <input
                                {...register(`hiddenTestCases.${index}.output`)}
                                placeholder="Output"
                                className="w-full rounded-md border border-base-300 bg-base-100 px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                              />
                              <FieldError message={errors.hiddenTestCases?.[index]?.output?.message} />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeHidden(index)}
                              className="text-xs font-medium text-rose-600 hover:underline sm:px-2"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </SectionCard>

              {/* Code Templates */}
              <SectionCard
                id="code"
                title="Code Templates"
                description="Starter code and the reference solution for each language."
              >
                <div>
                  <div className="mb-4 inline-flex rounded-lg border border-base-300 bg-base-200/40 p-1">
                    {LANGUAGES.map((lang, index) => {
                      const hasError = errors.startCode?.[index] || errors.referenceSolution?.[index];
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => setActiveLang(index)}
                          className={`relative rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                            activeLang === index
                              ? "bg-base-100 shadow-sm"
                              : "text-base-content/60 hover:text-base-content"
                          }`}
                        >
                          {lang}
                          {hasError && (
                            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {LANGUAGES.map((lang, index) => (
                    <div key={lang} className={activeLang === index ? "space-y-4" : "hidden"}>
                      <input type="hidden" value={lang} {...register(`startCode.${index}.language`)} />
                      <input type="hidden" value={lang} {...register(`referenceSolution.${index}.language`)} />

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">Initial Code</label>
                        <textarea
                          {...register(`startCode.${index}.initialCode`)}
                          spellCheck={false}
                          rows={8}
                          placeholder={`// ${lang} starter code shown to solvers`}
                          className={`w-full rounded-lg border bg-neutral-900 px-4 py-3 font-mono text-sm text-neutral-100 outline-none focus:border-primary ${
                            errors.startCode?.[index]?.initialCode ? "border-rose-400" : "border-base-300"
                          }`}
                        />
                        <FieldError message={errors.startCode?.[index]?.initialCode?.message} />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-sm font-medium">Reference Solution</label>
                        <textarea
                          {...register(`referenceSolution.${index}.completeCode`)}
                          spellCheck={false}
                          rows={10}
                          placeholder={`// Complete, correct ${lang} solution`}
                          className={`w-full rounded-lg border bg-neutral-900 px-4 py-3 font-mono text-sm text-neutral-100 outline-none focus:border-primary ${
                            errors.referenceSolution?.[index]?.completeCode ? "border-rose-400" : "border-base-300"
                          }`}
                        />
                        <FieldError message={errors.referenceSolution?.[index]?.completeCode?.message} />
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            </div>
          </form>

          {/* Sticky action bar */}
          <div className="sticky bottom-0 z-20 border-t border-base-300 bg-base-100/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <p className="text-xs text-base-content/50">
                {Object.keys(errors).length > 0
                  ? "Fix the highlighted fields before saving."
                  : "All set. Review, then save your changes."}
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="rounded-lg border border-base-300 px-4 py-2 text-sm font-semibold hover:bg-base-200/60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="update-problem-form"
                  disabled={isSubmitting}
                  className="rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-content transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {isSubmitting ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminUpdate;