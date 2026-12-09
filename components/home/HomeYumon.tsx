"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { wakeYumon } from "@/lib/yumon/session";
import { hydrateThreads, newThread, sendInThread, serverThreads, stopReply, threadsStore, type ThreadMessage } from "@/lib/yumon/threads";
import { getStationSlug } from "@/lib/studio-stations";
import { STATIONS } from "../studio/stations";

import "../studio/studio.css";
import { track } from "@/lib/analytics/client";

// The home page: most visitors arrive from our other domains for Yumon, not the blog, so the page is
// one big question and nothing else. Conversations are ordinary /free-ai threads (lib/yumon/threads.ts),
// so they stay in this browser's thread list; each visit starts a fresh one on the first message.

const PROMPTS = ["Hi Yumon!", "Tell me a story", "Who is the President?", "Write a poem"];

type Mood = "rest" | "typing" | "thinking" | "talking";

export function HomeYumon() {
  const s = useSyncExternalStore(threadsStore.subscribe, threadsStore.get, serverThreads);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => hydrateThreads(), []);
  useEffect(() => {
    void wakeYumon();
  }, []);
  useEffect(() => {
    // Focus right away where there's a mouse; on phones that would throw the keyboard over the page.
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Yumon's eyes follow the pointer a little.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        root.style.setProperty("--look-x", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        root.style.setProperty("--look-y", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const thread = threadId ? s.threads.find((t) => t.id === threadId) : undefined;
  const msgs = thread?.messages ?? [];
  const chatting = msgs.length > 0;
  const writing = !!s.generating;
  const last = msgs[msgs.length - 1];
  const mood: Mood = writing ? (last?.text ? "talking" : "thinking") : draft ? "typing" : "rest";

  // Keep the newest words in view while Yumon writes, unless the reader scrolled up to look back.
  const stick = useRef(true);
  useEffect(() => {
    const onScroll = () => {
      stick.current = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 120;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useLayoutEffect(() => {
    if (chatting && stick.current) window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [msgs, chatting]);

  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft, chatting]);

  function send(text: string, source: "input" | "suggestion") {
    if (!text.trim() || writing || !s.hydrated) return;
    if (!threadId) {
      newThread();
      setThreadId(threadsStore.get().activeId);
    }
    setDraft("");
    stick.current = true;
    void sendInThread(text, source);
    inputRef.current?.focus({ preventScroll: true });
  }

  function startOver() {
    if (writing) return;
    setThreadId(null);
    setDraft("");
    window.scrollTo({ top: 0 });
    inputRef.current?.focus({ preventScroll: true });
  }

  return (
    <div ref={rootRef} className="im-home" data-phase={chatting ? "chat" : "idle"} data-mood={mood} data-track-area="Home Yumon">
      <div className="im-home-halo" aria-hidden="true" />

      <header className="im-home-top">
        <span className="im-home-mark">
          <Creature mood={mood} small />
          <div>
            <h2>Yumon</h2>
          <span><strong>Free AI</strong> by <em>Indie Machine</em></span>
          </div>
          
        </span>
        {chatting ? (
          <button type="button" onClick={startOver} disabled={writing} className="im-home-ghost">
            Start over
          </button>
        ) : (
          <span className="im-home-free">free · private · no sign-up</span>
        )}
      </header>

      <main id="main" className="im-home-main">
        <h1 className="sr-only">Indie Machine - chat with Yumon, a tiny free AI</h1>

        {!chatting && (
          <div className="im-home-hero">
            <Creature mood={mood} />
            <label htmlFor="im-home-input" className="im-home-label">
              <span className="im-home-word" style={{ "--i": 0 } as React.CSSProperties}>
                Build freely,
              </span>{" "}
              <em className="im-home-word" style={{ "--i": 1 } as React.CSSProperties}>
                
              </em>{" "}
              <em className="im-home-word" style={{ "--i": 2 } as React.CSSProperties}>
                for free!
              </em>
            </label>
          </div>
        )}

        {chatting && (
          <ol className="im-home-log" aria-label="Conversation" aria-live="polite">
            {pairs(msgs).map(([you, answer], i, all) => (
              <li key={you.id} className="im-home-turn" data-latest={i === all.length - 1 || undefined}>
                <p className="im-home-you">
                  <span className="im-home-who">you</span>
                  {you.text}
                </p>
                {answer?.who === "error" ? (
                  <p className="im-home-error">Yumon couldn&apos;t answer just now. Try again in a moment.</p>
                ) : (
                  <p className="im-home-answer">
                    {answer?.text ? (
                      answer.text
                    ) : (
                      <span className="im-home-dots" aria-label="Yumon is thinking">
                        <i />
                        <i />
                        <i />
                      </span>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}

        <form
          className="im-home-form"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft, "input");
          }}
        >
          {chatting && (
            <label htmlFor="im-home-input" className="sr-only">
              Say something to Yumon
            </label>
          )}
          <div className="im-home-field">
            <textarea
              id="im-home-input"
              ref={inputRef}
              rows={1}
              value={draft}
              maxLength={2000}
              autoComplete="off"
              spellCheck
              enterKeyHint="send"
              placeholder={chatting ? "Say something back" : "Type here"}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(draft, "input");
                }
              }}
              className="im-home-input"
            />
            {writing ? (
              <button type="button" onClick={stopReply} aria-label="Stop Yumon" className="im-home-send" data-stop>
                <span aria-hidden="true" className="im-home-stop" />
              </button>
            ) : (
              <button type="submit" aria-label="Send" disabled={!draft.trim()} className="im-home-send">
                <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                  <path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>
          <span className="im-home-line" aria-hidden="true" />
        </form>

        {!chatting && (
          <ul className="im-home-prompts" aria-label="Try one of these">
            {PROMPTS.map((p, i) => (
              <li key={p} style={{ "--i": i } as React.CSSProperties}>
                <button type="button" onClick={() => send(p, "suggestion")} disabled={writing}>
                  {p}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      <div className="m-8 lg:m-24 stations">
          {STATIONS.map((s, i) => {
            return (
              <Link
                key={s.id}
                href={`/free-ai/${getStationSlug(s.id)}`}
                className="station"
                style={{ "--accent": s.accent } as React.CSSProperties}
                onClick={() => track("station_selected", { name: s.name })}
              >
                <span className="station-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="station-name">{s.name}</span>
                <span className="station-does">{s.does}</span>
                <span className="station-out">{s.output}</span>
              </Link>
            );
          })}
        </div>

      <footer className="im-home-foot">
        Yumon is a tiny AI, still learning, so it says strange things. Your messages are not stored on our server. <Link className="text-black!" href="/dev">Read Dev Log</Link>
      </footer>
    </div>
  );
}

/** Each message paired with the reply after it (a reply can still be on its way). */
function pairs(msgs: ThreadMessage[]): [ThreadMessage, ThreadMessage | undefined][] {
  const out: [ThreadMessage, ThreadMessage | undefined][] = [];
  for (let i = 0; i < msgs.length; i++) {
    if (msgs[i].who !== "you") continue;
    const next = msgs[i + 1];
    out.push([msgs[i], next && next.who !== "you" ? next : undefined]);
  }
  return out;
}

/** Yumon as a soft blob with two eyes: blinks at rest, looks at the input while you type, squints while thinking. */
function Creature({ mood, small }: { mood: Mood; small?: boolean }) {
  return (
    <span className={small ? "im-yu im-yu-sm" : "im-yu"} data-mood={mood} aria-hidden="true">
      <span className="im-yu-body" />
      <span className="im-yu-eyes">
        <i />
        <i />
      </span>
    </span>
  );
}
