// The Terminal's commands. Each is `run(args, context)` returning React nodes (or null), so
// visitor input is only ever rendered as text. Lives next to the component rather than in
// lib/ because Tailwind only scans components/ and pages/ for class names.
//
// context: { cwd, history, setCwd, openApp, addFolder, clear, exit, openUrl }
import React, { Fragment } from 'react';
import { profile, links, experiences, certifications, skillCategories } from '../../data/resume';
import { resolvePath, HOME_PATH } from '../../data/filesystem';
import { trackEvent } from '../../lib/analytics';
import { experienceAge } from '../../lib/shell';

// `<command>` or `<command> .` opens the app with that id
export const APP_COMMANDS = {
    "about": "about-winyan",
    "about-winyan": "about-winyan",
    "blog": "blog",
    "calc": "calc",
    "chrome": "chrome",
    "code": "vscode",
    "files": "files",
    "settings": "settings",
    "spotify": "spotify",
    "tars": "tars",
    "terminal": "terminal",
    "trash": "trash",
};

// neofetch's Ubuntu logo
const UBUNTU_LOGO = [
    "            .-/+oossssoo+/-.",
    "        `:+ssssssssssssssssss+:`",
    "      -+ssssssssssssssssssyyssss+-",
    "    .ossssssssssssssssssdMMMNysssso.",
    "   /ssssssssssshdmmNNmmyNMMMMhssssss/",
    "  +ssssssssshmydMMMMMMMNddddyssssssss+",
    " /sssssssshNMMMyhhyyyyhmNMMMNhssssssss/",
    ".ssssssssdMMMNhsssssssssshNMMMdssssssss.",
    "+sssshhhyNMMNyssssssssssssyNMMMysssssss+",
    "ossyNMMMNyMMhsssssssssssssshmmmhssssssso",
    "ossyNMMMNyMMhsssssssssssssshmmmhssssssso",
    "+sssshhhyNMMNyssssssssssssyNMMMysssssss+",
    ".ssssssssdMMMNhsssssssssshNMMMdssssssss.",
    " /sssssssshNMMMyhhyyyyhdNMMMNhssssssss/",
    "  +sssssssssdmydMMMMMMMMddddyssssssss+",
    "   /ssssssssssshdmNNNNmyNMMMMhssssss/",
    "    .ossssssssssssssssssdMMMNysssso.",
    "      -+sssssssssssssssssyyyssss+-",
    "        `:+ssssssssssssssssss+:`",
    "            .-/+oossssoo+/-.",
].join("\n");

const LS_CLASSES = {
    dir: "font-bold text-ubt-blue",
    file: "text-white",
    link: "font-bold text-ubt-gedit-blue",
};

function Pre({ className = "", children, ...props }) {
    return <pre className={`font-normal whitespace-pre-wrap ${className}`} {...props}>{children}</pre>;
}

// Puts `separator` between nodes, like Array.join for JSX
function join(nodes, separator) {
    return nodes.map((node, i) => <Fragment key={i}>{i > 0 && separator}{node}</Fragment>);
}

const green = (text) => <span className="text-ubt-green">{text}</span>;

function help() {
    return (
        <Pre>
            {"Commands:\n"}
            {Object.entries(COMMANDS).map(([name, command]) => (
                <Fragment key={name}>{"  "}{green(name.padEnd(10))}{` ${command.help}\n`}</Fragment>
            ))}
            {[
                "",
                "Open an app:",
                `  ${Object.keys(APP_COMMANDS).join(", ")}`,
                "",
                "Tips: Tab completes commands and paths; ↑/↓ browse history.",
                "Shortcuts: Ctrl+Alt+T terminal · Alt+F1 or Super app grid · Ctrl+Alt+W close window",
            ].join("\n")}
        </Pre>
    );
}

function cd(args, { cwd, setCwd }) {
    if (args.length > 1) return "bash: cd: too many arguments";
    const target = args[0] || "~";
    const resolved = resolvePath(cwd, target);

    if (!resolved) return `bash: cd: ${target}: No such file or directory`;
    if (resolved.node.type !== "dir") return `bash: cd: ${target}: Not a directory`;
    if (resolved.node.locked) return `bash: cd: ${target}: Permission denied 😏`;

    setCwd(resolved.parts);
    return null;
}

function ls(args, { cwd }) {
    if (args.length > 1) return "ls: too many arguments";
    const target = args[0] || ".";
    const resolved = resolvePath(cwd, target);

    if (!resolved) return `ls: cannot access '${target}': No such file or directory`;
    const { node } = resolved;
    if (node.locked) return "Nope! 🙃";
    if (node.type !== "dir") return node.name;

    return (
        <div className="flex justify-start flex-wrap">
            {node.children.map((child) => (
                <span key={child.name} className={`mr-4 ${LS_CLASSES[child.type]}`}>{child.name}</span>
            ))}
        </div>
    );
}

// `cat resume` finds resume.txt
function findFile(cwd, target) {
    return resolvePath(cwd, target) || (!target.includes(".") && resolvePath(cwd, `${target}.txt`));
}

function catOne(target, cwd) {
    const resolved = findFile(cwd, target);
    if (!resolved) return `cat: ${target}: No such file or directory`;
    const { node } = resolved;
    if (node.type === "dir") return `cat: ${target}: Is a directory`;
    if (node.type === "link") return `cat: ${target}: not a text file. Try: open ${target}`;
    return <Pre>{node.content}</Pre>;
}

function cat(args, { cwd }) {
    if (args.length === 0) return "cat: missing file operand. Try: cat resume";
    return args.map((target, i) => <div key={i}>{catOne(target, cwd)}</div>);
}

function open(args, { cwd, openUrl }) {
    if (args.length !== 1) return "open: usage: open <file>";
    const resolved = findFile(cwd, args[0]);
    if (!resolved) return `open: ${args[0]}: No such file or directory`;
    const { node } = resolved;
    if (!node.url) return `open: ${args[0]}: nothing to open. Try: cat ${args[0]}`;

    openUrl(node.url);
    return `Opening ${node.name}…`;
}

function whoami() {
    return (
        <>
            {profile.username}<br />
            <span className="text-gray-400">{`${profile.name} — ${profile.title}`}</span>
        </>
    );
}

function neofetch() {
    const current = experiences.find((exp) => exp.current);
    const info = [
        ["OS", "Ubuntu 20.04 LTS (Next.js edition)"],
        ["Host", links.portfolio.replace(/^https?:\/\//, "")],
        ["Role", profile.shortTitle],
        ["Employer", current ? current.company : "-"],
        ["Location", profile.location],
        ["Experience", `${profile.yearsOfExperience} years`],
        ["Certs", `${certifications.length} (ls ~/certifications)`],
        ["Shell", "bash (portfolio)"],
        ["Contact", links.email],
    ];
    const title = `${profile.username}@portfolio`;
    const label = (text) => <span className="text-ub-orange font-bold">{text}</span>;

    return (
        <div className="flex flex-wrap gap-6 font-normal">
            <Pre className="text-ub-orange leading-tight text-xs" aria-hidden="true">{UBUNTU_LOGO}</Pre>
            <Pre className="leading-relaxed">
                {join([
                    label(title),
                    "-".repeat(title.length),
                    ...info.map(([key, value]) => <>{label(key)}: {value}</>),
                ], "\n")}
            </Pre>
        </div>
    );
}

// My career as pods: current role Running, past roles Completed
function kubectl(args) {
    const [verb, resource] = args;
    if (verb !== "get" || !["pods", "pod", "po"].includes(resource)) {
        return <>error: unknown command "{args.join(" ")}"<br />Try: kubectl get pods</>;
    }

    const rows = [["NAME", "READY", "STATUS", "RESTARTS", "AGE"]].concat(
        experiences.map((exp) => [
            exp.id,
            exp.current ? "1/1" : "0/1",
            exp.current ? "Running" : "Completed",
            "0",
            experienceAge(exp.start, exp.end),
        ])
    );
    const widths = rows[0].map((_, col) => Math.max(...rows.map((row) => row[col].length)));
    const lines = rows.map((row) => {
        const line = row.map((cell, col) => cell.padEnd(widths[col] + 3)).join("").trimEnd();
        const [before, after] = line.split("Running");
        return after === undefined ? line : <>{before}{green("Running")}{after}</>;
    });
    return <Pre>{join(lines, "\n")}</Pre>;
}

// My skills as a Terraform plan
function terraform(args) {
    if (args[0] === "apply") {
        return (
            <>
                Error: this plan requires approval from a hiring manager 😉<br />
                Reach out: <a className="underline" href={`mailto:${links.email}`}>{links.email}</a>
            </>
        );
    }
    if (args[0] !== "plan") return "Usage: terraform plan";

    const plus = green("+");
    const blocks = skillCategories.map((category) => {
        const name = category.id.replace(/-/g, "_");
        return (
            <>
                {"  "}<span className="font-bold"># skill_set.{name}</span>{" will be created\n"}
                {"  "}{plus}{` resource "skill_set" "${name}" {\n`}
                {"      "}{plus}{` title  = "${category.title}"\n`}
                {"      "}{plus}{` skills = [${category.skills.map((skill) => `"${skill}"`).join(", ")}]\n`}
                {"    }"}
            </>
        );
    });

    return (
        <Pre>
            {"Terraform will perform the following actions:\n\n"}
            {join(blocks, "\n\n")}
            {"\n\n"}
            <span className="font-bold">Plan:</span>{` ${skillCategories.length} to add, 0 to change, 0 to destroy.`}
        </Pre>
    );
}

function history(_args, context) {
    return <Pre>{context.history.map((command, i) => `${String(i + 1).padStart(4)}  ${command}`).join("\n")}</Pre>;
}

function mkdir(args, { addFolder }) {
    const names = new Set(args.map((name) => name.trim()).filter(Boolean));
    if (names.size === 0) return "mkdir: missing operand";
    names.forEach(addFolder);
    return null;
}

function sudo() {
    trackEvent("Sudo Access", "lol");
    return <img className="w-2/5" src="./images/memes/used-sudo-command.webp" alt="Meme: used sudo command. Hackerman." />;
}

export const COMMANDS = {
    help: { help: "show this help", run: help },
    cd: { help: "change directory (cd, cd .., cd ~/projects)", run: cd },
    ls: { help: "list directory contents", run: ls },
    cat: { help: "print a file, e.g. cat resume", run: cat },
    open: { help: "open a link or file, e.g. open resume.pdf", run: open },
    pwd: { help: "print working directory", run: (_args, { cwd }) => [HOME_PATH, ...cwd].join("/") },
    whoami: { help: "who is this?", run: whoami },
    neofetch: { help: "system information", run: neofetch },
    kubectl: { help: "try: kubectl get pods", run: kubectl },
    k: { help: "alias for kubectl", run: kubectl },
    terraform: { help: "try: terraform plan", run: terraform },
    history: { help: "command history", run: history },
    echo: { help: "print text", run: (args) => args.join(" ") },
    mkdir: { help: "create a folder on the desktop", run: mkdir },
    sudo: { help: "don't.", run: sudo },
    clear: { help: "clear the terminal", run: (_args, { clear }) => { clear(); return null; } },
    exit: { help: "close the terminal", run: (_args, { exit }) => { exit(); return null; } },
};

/** Every name the first word of a line can be */
export const COMMAND_NAMES = [...new Set([...Object.keys(COMMANDS), ...Object.keys(APP_COMMANDS)])];

function launchApp(name, args, { openApp }) {
    if (args.length === 0 || (args.length === 1 && args[0] === ".")) {
        openApp(APP_COMMANDS[name]);
        return null;
    }
    return `${name}: unexpected argument '${args.join(" ")}'`;
}

/** Runs one command line and returns what to print (null for nothing). */
export function runCommand(line, context) {
    const [name, ...args] = line.split(/\s+/).filter(Boolean);
    if (!name) return null;

    // hasOwn: `constructor` and friends are not commands
    if (Object.hasOwn(COMMANDS, name)) return COMMANDS[name].run(args, context);
    if (Object.hasOwn(APP_COMMANDS, name)) return launchApp(name, args, context);
    return <>Command '{name}' not found. Type {green("help")} to see available commands.</>;
}
