"use client";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, User, X } from "lucide-react";
import { fetchAll } from "@/lib/data";
import { replyFor, welcomeMessage } from "@/lib/studyAssistant";
import type { StudyTask, Subject } from "@/lib/types";
import { cx } from "@/lib/utils";

interface Message { role: "bot" | "user"; text: string }

const QUICK_PROMPTS = [
  "What should I study today?",
  "Show my progress",
  "How many tasks are pending?",
  "Give me a study tip",
];

export default function AiAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [data, setData] = useState<{ subjects: Subject[]; tasks: StudyTask[] } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load planner data + greet once, when first opened.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      try {
        const fresh = await fetchAll();
        if (cancelled) return;
        setData(fresh);
        setMessages((prev) =>
          prev.length ? prev : [{ role: "bot", text: welcomeMessage(fresh.subjects, fresh.tasks) }]
        );
      } catch {
        if (!cancelled) {
          setMessages((prev) =>
            prev.length ? prev : [{ role: "bot", text: "Hi! I couldn't load your study data right now, but I can still give study tips — ask me for one!" }]
          );
        }
      }
    })();
    inputRef.current?.focus();
    return () => { cancelled = true; };
  }, [open]);

  // Keep the latest tasks while chatting (e.g. after adding a task elsewhere).
  useEffect(() => {
    if (!open) return;
    fetchAll().then(setData).catch(() => undefined);
  }, [open, messages.length]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setTyping(true);
    const current = data ?? (await fetchAll().catch(() => ({ subjects: [] as Subject[], tasks: [] as StudyTask[] })));
    const reply = replyFor(trimmed, current.subjects, current.tasks);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
      setTyping(false);
    }, 650);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <>
      {/* Floating AI button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open study assistant"
          className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-xl shadow-indigo-600/30 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:bottom-6 sm:right-6"
        >
          <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-indigo-500/40 [animation-duration:2s]" />
          <Bot className="relative h-7 w-7" />
          <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950">
            <Sparkles className="h-2.5 w-2.5 text-white" />
          </span>
          <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 dark:bg-white dark:text-slate-900 sm:block">
            Study Assistant
          </span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <section
          role="dialog"
          aria-label="Study assistant chat"
          className="fixed bottom-4 right-4 z-[60] flex h-[min(72vh,540px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:bottom-6 sm:right-6"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500 px-4 py-3.5 text-white">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Bot className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-tight">Study Assistant</p>
              <p className="text-xs text-indigo-100">Ask me about your study plan</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1.5 text-white/90 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-4 py-4 dark:bg-slate-950/60" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={cx("flex items-start gap-2", m.role === "user" && "flex-row-reverse")}>
                <span className={cx(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white",
                  m.role === "bot" ? "bg-gradient-to-tr from-indigo-600 to-fuchsia-500" : "bg-slate-500 dark:bg-slate-600"
                )}>
                  {m.role === "bot" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </span>
                <p className={cx(
                  "max-w-[78%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
                  m.role === "bot"
                    ? "rounded-tl-md bg-white text-slate-800 dark:bg-slate-800 dark:text-slate-100"
                    : "rounded-tr-md bg-indigo-600 text-white"
                )}>
                  {m.text}
                </p>
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-2" aria-label="Assistant is typing">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-fuchsia-500 text-white"><Bot className="h-4 w-4" /></span>
                <span className="flex gap-1 rounded-2xl rounded-tl-md bg-white px-3.5 py-3 shadow-sm dark:bg-slate-800">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" style={{ animationDelay: `${d * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
          </div>

          {messages.length <= 1 && !typing && (
            <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300 dark:hover:bg-indigo-900"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-3 dark:border-slate-800 dark:bg-slate-900">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your study…"
              aria-label="Message the study assistant"
              className="min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-fuchsia-500 text-white shadow-md transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
