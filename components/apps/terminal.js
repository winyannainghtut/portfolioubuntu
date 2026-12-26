import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { profile } from '../../data/resume';
import { displayPath } from '../../data/filesystem';
import { NEW_LINE, browseHistory, completeLine } from '../../lib/shell';
import { COMMAND_NAMES, runCommand } from './terminal-commands';

// Shared by echoed and live lines so the hidden input's text lines up with what is shown
const TYPED_TEXT = "font-normal tracking-wider";
const MIRROR = `whitespace-pre-wrap break-all ${TYPED_TEXT}`;

function Prompt({ cwd }) {
    return (
        <div className="flex shrink-0 self-start">
            <div className=" text-ubt-green">{profile.username}@Dell</div>
            <div className="text-white mx-px font-medium">:</div>
            <div className=" text-ubt-blue">{displayPath(cwd)}</div>
            <div className="text-white mx-px font-medium mr-1">$</div>
        </div>
    );
}

// Block cursor: covers the character under the caret, or sits after the text
function Cursor({ char, blinking }) {
    const [on, setOn] = useState(true);

    useEffect(() => {
        if (!blinking) return undefined;
        const timer = setInterval(() => setOn((value) => !value), 500);
        return () => {
            clearInterval(timer);
            setOn(true);
        };
    }, [blinking]);

    if (char) {
        return <span data-cursor className={on ? "bg-white text-ub-drk-abrgn" : undefined}>{char}</span>;
    }
    return <span data-cursor className="inline-block align-top mt-1 w-1.5 h-3.5 bg-white" style={{ visibility: on ? "visible" : "hidden" }} />;
}

export function Terminal({ openApp, addFolder, closeWindow }) {
    const [entries, setEntries] = useState([]); // printed lines: { id, cwd, line, output }
    const [cwd, setCwd] = useState([]); // path segments below ~
    const [typed, setTyped] = useState({ value: "", caret: 0 }); // mirrors the input
    const [focused, setFocused] = useState(false);
    const bodyRef = useRef(null);
    const inputRef = useRef(null);
    const history = useRef([]);
    const browsing = useRef(NEW_LINE);
    const nextId = useRef(0);
    const selectionAtPress = useRef("");

    const scrollToBottom = () => {
        bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    };

    useEffect(() => {
        inputRef.current.focus({ preventScroll: true });
    }, []);

    useLayoutEffect(scrollToBottom, [entries]);

    const sync = () => {
        const { value, selectionStart, selectionEnd, selectionDirection } = inputRef.current;
        setTyped({ value, caret: selectionDirection === "backward" ? selectionStart : selectionEnd });
    };

    const replaceLine = (value, caret = value.length) => {
        inputRef.current.value = value;
        inputRef.current.setSelectionRange(caret, caret);
        sync();
        scrollToBottom();
    };

    const print = (line, output = null) => {
        const entry = { id: nextId.current++, cwd, line, output };
        setEntries((previous) => [...previous, entry]);
    };

    const submit = (line) => {
        const command = line.trim();
        let cleared = false;
        let output = null;

        if (command) {
            // Before running, so `history` lists itself like bash
            history.current = [...history.current, command];
            output = runCommand(command, {
                cwd,
                history: history.current,
                setCwd,
                openApp: (id) => openApp?.(id),
                addFolder: (name) => addFolder?.(name),
                clear: () => { cleared = true; },
                exit: () => (closeWindow ? closeWindow() : document.getElementById("close-terminal")?.click()),
                openUrl: (url) => window.open(url, "_blank", "noopener,noreferrer"),
            });
        }

        browsing.current = NEW_LINE;
        replaceLine("");
        if (cleared) setEntries([]);
        else print(line, output);
    };

    const complete = () => {
        const { value, selectionStart } = inputRef.current;
        const before = value.slice(0, selectionStart);
        const { line, matches } = completeLine(before, cwd, COMMAND_NAMES);

        if (line !== before) {
            replaceLine(line + value.slice(selectionStart), line.length);
        } else if (matches.length > 1) {
            print(value, (
                <div className="flex flex-wrap">
                    {matches.map((match) => <span key={match} className="mr-4">{match}</span>)}
                </div>
            ));
        }
    };

    const handleControlKey = (event) => {
        const key = event.key.toLowerCase();
        const input = inputRef.current;

        if (key === "c") {
            // With a selection, Ctrl+C means copy
            if (input.selectionStart !== input.selectionEnd || window.getSelection()?.toString()) return;
            event.preventDefault();
            print(`${input.value}^C`);
            browsing.current = NEW_LINE;
            replaceLine("");
        } else if (key === "l") {
            event.preventDefault();
            setEntries([]);
        }
    };

    const handleKeyDown = (event) => {
        const { key, ctrlKey, altKey, metaKey, shiftKey } = event;
        if (event.nativeEvent.isComposing || altKey || metaKey) return;
        if (ctrlKey) {
            if (!shiftKey) handleControlKey(event);
            return;
        }

        if (key === "Enter") {
            event.preventDefault();
            submit(inputRef.current.value);
        } else if (key === "Tab" && !shiftKey) {
            // Shift+Tab still moves focus out of the terminal
            event.preventDefault();
            complete();
        } else if ((key === "ArrowUp" || key === "ArrowDown") && !shiftKey) {
            event.preventDefault();
            const move = browseHistory(history.current, browsing.current, inputRef.current.value, key === "ArrowUp" ? -1 : 1);
            if (move) {
                browsing.current = move.state;
                replaceLine(move.line);
            }
        }
    };

    const selectedText = () => window.getSelection()?.toString() ?? "";

    const handleClick = (event) => {
        // Don't steal focus from links, or drop text the visitor has just selected. A plain
        // click inside an older selection still reports it here, hence the comparison.
        const selected = selectedText();
        if (event.target.closest("a, button") || (selected && selected !== selectionAtPress.current)) return;
        inputRef.current.focus({ preventScroll: true });
    };

    const { value, caret } = typed;
    const underCursor = caret < value.length ? String.fromCodePoint(value.codePointAt(caret)) : "";

    return (
        <div ref={bodyRef} onMouseDown={() => { selectionAtPress.current = selectedText(); }} onClick={handleClick} onLoadCapture={scrollToBottom} className="h-full w-full overflow-y-auto windowMainScreen px-1.5 bg-ub-drk-abrgn text-white text-sm font-bold" id="terminal-body">
            <div role="log" aria-label="Terminal output">
                {entries.map((entry) => (
                    <React.Fragment key={entry.id}>
                        <div className="flex w-full min-h-5">
                            <Prompt cwd={entry.cwd} />
                            <div className="flex-1 min-w-0"><span className={MIRROR}>{entry.line}</span></div>
                        </div>
                        <div className="my-2 font-normal">{entry.output}</div>
                    </React.Fragment>
                ))}
            </div>
            <div className="flex w-full min-h-5 mb-2">
                <Prompt cwd={cwd} />
                <div className="relative flex-1 min-w-0">
                    <span aria-hidden="true" className={MIRROR}>
                        {value.slice(0, caret)}
                        <Cursor char={underCursor} blinking={focused} />
                        {value.slice(caret + underCursor.length)}
                    </span>
                    <input
                        ref={inputRef}
                        type="text"
                        aria-label="Terminal input"
                        onChange={() => { sync(); scrollToBottom(); }}
                        onSelect={sync}
                        onKeyUp={sync}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setFocused(true)}
                        onBlur={() => setFocused(false)}
                        className={`absolute top-0 left-0 w-full h-full p-0 opacity-0 outline-none bg-transparent ${TYPED_TEXT}`}
                        spellCheck={false}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                    />
                </div>
            </div>
        </div>
    );
}

export default Terminal;

export const displayTerminal = (addFolder, openApp) => {
    return <Terminal addFolder={addFolder} openApp={openApp} />;
};
