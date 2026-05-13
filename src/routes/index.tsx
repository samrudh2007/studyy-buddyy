import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Brain, Sparkles, Copy, Trash2, Check, BookOpen, Sigma, ListChecks, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Smart Study Summarizer — AI Notes, Formulas & Quiz" },
      {
        name: "description",
        content:
          "Paste study notes and get instant AI-powered summaries, key formulas, and a 5-question quiz. Built for futuristic students.",
      },
    ],
  }),
});

type Formula = { name: string; formula: string };
type QuizItem = { question: string; answer: string };
type Result = { summary: string[]; formulas: Formula[]; quiz: QuizItem[] };

function Loader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 rounded-full border-2 border-primary/30" />
        <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin" />
        <div className="absolute inset-2 rounded-full bg-gradient-primary opacity-30 animate-pulse-ring" />
        <Brain className="absolute inset-0 m-auto h-7 w-7 text-primary" />
        <span className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent animate-orbit" />
      </div>
      <p className="text-sm text-muted-foreground tracking-wider uppercase">
        Neural cortex processing…
      </p>
    </div>
  );
}

function SectionCard({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: typeof Brain;
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="glass rounded-2xl p-6 shadow-glow">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-gradient-primary p-2 shadow-neon">
            <Icon className="h-4 w-4 text-primary-foreground" />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function Index() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const handleGenerate = async () => {
    if (notes.trim().length < 10) {
      toast.error("Please paste at least 10 characters of notes.");
      return;
    }
    setLoading(true);
    setResult(null);
    setRevealed({});
    try {
      const { data, error } = await supabase.functions.invoke("summarize-notes", {
        body: { notes },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResult(data as Result);
      toast.success("Study pack ready!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to generate");
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.summary.map((b) => `• ${b}`).join("\n"));
    setCopied(true);
    toast.success("Summary copied");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setNotes("");
    setResult(null);
    setRevealed({});
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-30" />
      <Toaster theme="dark" position="top-center" />

      <main className="relative mx-auto max-w-5xl px-4 py-10 sm:py-16">
        {/* Hero */}
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-1.5 text-xs uppercase tracking-widest text-muted-foreground">
            <Zap className="h-3 w-3 text-primary" />
            AI-powered study companion
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            <span className="text-gradient">Smart Study</span>
            <br />
            <span className="text-foreground">Summarizer</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            Paste your notes. Get a sharp summary, key formulas, and a quiz —
            instantly.
          </p>
        </header>

        {/* Input */}
        <section className="glass rounded-2xl p-5 shadow-glow sm:p-6">
          <label className="mb-2 block text-xs uppercase tracking-widest text-muted-foreground">
            Your notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste lecture notes, textbook excerpts, or revision material here…"
            rows={10}
            className="w-full resize-y rounded-xl border border-border bg-input/40 p-4 text-sm leading-relaxed text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/30"
          />
          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-muted-foreground">
              {notes.length.toLocaleString()} characters
            </div>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <Button
                variant="outline"
                onClick={handleClear}
                disabled={loading || (!notes && !result)}
                className="border-border bg-card/50 hover:bg-card"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
              <Button
                onClick={handleGenerate}
                disabled={loading}
                className="bg-gradient-primary text-primary-foreground shadow-neon hover:opacity-90"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Generating…" : "Generate Study Pack"}
              </Button>
            </div>
          </div>
        </section>

        {/* Loader */}
        {loading && (
          <div className="mt-8 glass rounded-2xl">
            <Loader />
          </div>
        )}

        {/* Results */}
        {result && !loading && (
          <section className="mt-8 grid gap-6">
            <SectionCard
              icon={BookOpen}
              title="Summary"
              action={
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCopySummary}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {copied ? (
                    <>
                      <Check className="mr-1.5 h-4 w-4" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1.5 h-4 w-4" /> Copy
                    </>
                  )}
                </Button>
              }
            >
              <ul className="space-y-2.5">
                {result.summary.map((b, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-primary" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <SectionCard icon={Sigma} title="Key Formulas">
              {result.formulas.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No formulas detected in these notes.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {result.formulas.map((f, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border bg-input/30 p-4"
                    >
                      <div className="mb-1.5 text-xs uppercase tracking-wider text-primary">
                        {f.name}
                      </div>
                      <div className="font-mono text-sm text-foreground">
                        {f.formula}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>

            <SectionCard icon={ListChecks} title="Quiz">
              <ol className="space-y-3">
                {result.quiz.map((q, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-border bg-input/30 p-4"
                  >
                    <div className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-xs font-semibold text-primary-foreground">
                        {i + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{q.question}</p>
                        {revealed[i] ? (
                          <p className="mt-2 text-sm text-primary">
                            <span className="font-semibold">Answer: </span>
                            {q.answer}
                          </p>
                        ) : (
                          <button
                            onClick={() =>
                              setRevealed((r) => ({ ...r, [i]: true }))
                            }
                            className="mt-2 text-xs uppercase tracking-wider text-muted-foreground transition hover:text-primary"
                          >
                            Reveal answer →
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </SectionCard>
          </section>
        )}

        <footer className="mt-16 text-center text-xs text-muted-foreground">
          Powered by AI • Designed for the next generation of learners
        </footer>
      </main>
    </div>
  );
}
