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
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
      <div className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-primary/30 blur-3xl animate-blob" />
      <div className="pointer-events-none absolute top-40 -right-32 h-[460px] w-[460px] rounded-full bg-accent/30 blur-3xl animate-blob" style={{ animationDelay: "-6s" }} />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full bg-primary/20 blur-3xl animate-blob" style={{ animationDelay: "-3s" }} />

      <Toaster theme="dark" position="top-center" />

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:py-16">
        {/* Hero */}
        <header className="mb-12 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/60 px-4 py-1.5 text-[10px] uppercase tracking-[0.25em] text-primary backdrop-blur animate-flicker">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            <Zap className="h-3 w-3" />
            Neural study engine · v2.0
          </div>
          <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl">
            <span className="text-gradient animate-gradient text-glow">SMART STUDY</span>
            <br />
            <span className="text-foreground/90">SUMMARIZER</span>
          </h1>
          <div className="mx-auto mt-5 flex max-w-md items-center justify-center gap-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-border" />
            <span>Paste · Process · Master</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-border" />
          </div>
          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            Drop your notes into the cortex. Get a sharp summary, key formulas, and a quiz —
            engineered in seconds.
          </p>
        </header>

        {/* Input */}
        <section className="corner-frame neon-border relative glass rounded-2xl p-5 shadow-glow sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <label className="block text-[10px] uppercase tracking-[0.25em] text-primary">
              ▮ Input · Raw Knowledge Stream
            </label>
            <span className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">
              SYS://NOTES.IN
            </span>
          </div>
          <div className="relative overflow-hidden rounded-xl">
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="// Paste lecture notes, textbook excerpts, or revision material here…"
              rows={10}
              className="w-full resize-y rounded-xl border border-border bg-input/40 p-4 font-mono text-sm leading-relaxed text-foreground outline-none transition placeholder:text-muted-foreground/50 focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
            {loading && (
              <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-primary/40 to-transparent blur-md animate-scan" />
            )}
          </div>
          <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-display text-[10px] uppercase tracking-widest text-muted-foreground">
              ◉ {notes.length.toLocaleString()} chars · {notes.trim() ? notes.trim().split(/\s+/).length : 0} tokens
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
                className="relative bg-gradient-primary text-primary-foreground shadow-neon transition hover:opacity-90 hover:shadow-[0_0_40px_oklch(0.78_0.18_200/60%)]"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {loading ? "Processing…" : "Generate Study Pack"}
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
