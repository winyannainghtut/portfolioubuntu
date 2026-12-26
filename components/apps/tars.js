import React, { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../../lib/analytics';
import { focusOnMount } from '../../lib/focus';
import { linkify } from '../../lib/linkify';
import { SUGGESTIONS, firstName, offlineAnswer, toApiMessages } from '../../lib/tars';

// Chat backend (workers/tars), inlined at build time from the repo variable.
// When unset, TARS answers from a small offline index of the résumé instead.
const TARS_API_URL = process.env.NEXT_PUBLIC_TARS_API_URL;

const GREETING = `Hi, I'm TARS. Ask me about ${firstName}'s experience, projects, certifications or skills. Humor setting: 75%.`;

// Answers are plain text; only the addresses in them become links
function Answer({ text }) {
    return linkify(text).map((part, i) => (typeof part === "string"
        ? part
        : <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className="underline">{part.text}</a>));
}

export function Tars() {
    const [messages, setMessages] = useState([{ role: "assistant", content: GREETING }]);
    const [input, setInput] = useState("");
    const [sending, setSending] = useState(false);
    const listRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => focusOnMount(inputRef.current), []);

    useEffect(() => {
        listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }, [messages, sending]);

    const send = async (text) => {
        const question = text.trim();
        if (!question || sending) return;

        const history = [...messages, { role: "user", content: question }];
        setMessages(history);
        setInput("");
        trackEvent("TARS", "Asked a question");

        if (!TARS_API_URL) {
            setMessages([...history, { role: "assistant", content: offlineAnswer(question) }]);
            return;
        }

        setSending(true);
        try {
            const response = await fetch(TARS_API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: toApiMessages(history) }),
            });
            const data = await response.json().catch(() => ({}));
            const reply = response.ok && data.reply
                ? data.reply
                : `${data.error || "TARS lost the signal."} Here's what I know offline:\n\n${offlineAnswer(question)}`;
            setMessages([...history, { role: "assistant", content: reply }]);
        } catch {
            setMessages([...history, { role: "assistant", content: `Lost the signal. Here's what I know offline:\n\n${offlineAnswer(question)}` }]);
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="w-full h-full flex flex-col bg-ub-grey text-white text-sm">
            <div className="flex items-center gap-3 px-4 py-2 border-b border-white/10 bg-ub-cool-grey">
                <img src="./themes/Yaru/apps/tars.svg" alt="" className="w-7 h-7" />
                <div>
                    <p className="font-semibold">TARS</p>
                    <p className="text-xs text-gray-400">
                        {TARS_API_URL ? "AI assistant · answers come from the résumé on this site" : "Offline mode · answers from a built-in résumé index"}
                    </p>
                </div>
            </div>

            <div ref={listRef} role="log" aria-live="polite" aria-label="Conversation with TARS" className="flex-1 overflow-y-auto windowMainScreen px-4 py-3 space-y-3">
                {messages.map((message, index) => (
                    <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] rounded-lg px-3 py-2 whitespace-pre-wrap break-words leading-relaxed select-text ${message.role === "user" ? "bg-ub-orange text-white" : "glass-card text-gray-200"}`}>
                            {message.role === "user" ? message.content : <Answer text={message.content} />}
                        </div>
                    </div>
                ))}
                {sending && <div className="text-xs text-gray-400 animate-pulse">TARS is thinking…</div>}
            </div>

            {messages.length === 1 && (
                <div className="px-4 pb-2 flex flex-wrap gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                        <button key={suggestion} onClick={() => send(suggestion)} className="skill-badge">
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}

            <form
                onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="flex gap-2 p-3 border-t border-white/10"
            >
                <input
                    ref={inputRef}
                    data-autofocus
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={2000}
                    placeholder="Ask TARS about Win Yan…"
                    aria-label="Message TARS"
                    className="flex-1 bg-black/30 rounded px-3 py-2 outline-none focus:ring-1 focus:ring-ub-orange"
                />
                <button type="submit" disabled={sending || !input.trim()} className="btn-primary !py-2 disabled:opacity-50">
                    Send
                </button>
            </form>
        </div>
    );
}

export default Tars;
