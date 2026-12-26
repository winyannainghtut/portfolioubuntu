import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { APP_COMMANDS, COMMANDS, runCommand } from '../../components/apps/terminal-commands';
import { HOME_PATH } from '../../data/filesystem';
import { certifications, experiences, links, profile, skillCategories } from '../../data/resume';

const makeContext = (overrides) => ({
    cwd: [],
    history: [],
    setCwd: vi.fn(),
    openApp: vi.fn(),
    addFolder: vi.fn(),
    clear: vi.fn(),
    exit: vi.fn(),
    openUrl: vi.fn(),
    ...overrides,
});

const run = (line, overrides) => {
    const context = makeContext(overrides);
    const output = runCommand(line, context);
    const { container } = render(<div>{output}</div>);
    return { context, output, container, text: container.textContent };
};

describe('runCommand', () => {
    it('prints nothing for a blank line', () => {
        expect(run('').output).toBeNull();
        expect(run('   ').output).toBeNull();
    });

    it.each(['nope', 'constructor', 'toString', '__proto__', 'hasOwnProperty'])('reports %s as not found', (name) => {
        expect(run(name).text).toBe(`Command '${name}' not found. Type help to see available commands.`);
    });

    it('never turns typed text into markup', () => {
        const typed = '<img/src=x/onerror=alert(1)>'; // one word, so it reaches every error message
        for (const line of [`echo ${typed}`, typed, `cat ${typed}`, `cd ${typed}`, `ls ${typed}`, `open ${typed}`, `kubectl ${typed}`, `blog ${typed}`]) {
            const { container, text } = run(line);
            expect(container.querySelector('img'), line).toBeNull();
            expect(text, line).toContain('<img');
        }
    });
});

describe('commands', () => {
    it('help lists every command and app', () => {
        const { text } = run('help');
        expect(text).toContain('Commands:');
        Object.entries(COMMANDS).forEach(([name, { help }]) => {
            expect(text).toContain(`  ${name.padEnd(10)} ${help}\n`);
        });
        expect(text).toContain(`Open an app:\n  ${Object.keys(APP_COMMANDS).join(', ')}`);
        expect(text).toContain('Tips: Tab completes commands and paths');
        expect(text).toContain('Ctrl+Alt+T terminal');
    });

    it('cd changes directory', () => {
        expect(run('cd projects').context.setCwd).toHaveBeenCalledWith(['projects']);
        expect(run('cd ..', { cwd: ['projects'] }).context.setCwd).toHaveBeenCalledWith([]);
        expect(run('cd', { cwd: ['projects'] }).context.setCwd).toHaveBeenCalledWith([]);
    });

    it.each([
        ['cd nope', 'bash: cd: nope: No such file or directory'],
        ['cd resume.txt', 'bash: cd: resume.txt: Not a directory'],
        ['cd personal-documents', 'bash: cd: personal-documents: Permission denied 😏'],
        ['cd a b', 'bash: cd: too many arguments'],
        ['ls a b', 'ls: too many arguments'],
        ['ls nope', "ls: cannot access 'nope': No such file or directory"],
        ['ls personal-documents', 'Nope! 🙃'],
        ['ls resume.txt', 'resume.txt'],
        ['cat', 'cat: missing file operand. Try: cat resume'],
        ['cat nope', 'cat: nope: No such file or directory'],
        ['cat projects', 'cat: projects: Is a directory'],
        ['cat resume.pdf', 'cat: resume.pdf: not a text file. Try: open resume.pdf'],
        ['open', 'open: usage: open <file>'],
        ['open nope', 'open: nope: No such file or directory'],
        ['open resume.txt', 'open: resume.txt: nothing to open. Try: cat resume.txt'],
        ['mkdir', 'mkdir: missing operand'],
        ['terraform', 'Usage: terraform plan'],
        ['kubectl get nodes', 'error: unknown command "get nodes"Try: kubectl get pods'],
        ['blog now', "blog: unexpected argument 'now'"],
    ])('%s', (line, expected) => {
        const { text, context } = run(line);
        expect(text).toBe(expected);
        expect(context.setCwd).not.toHaveBeenCalled();
        expect(context.openApp).not.toHaveBeenCalled();
    });

    it('ls lists the working directory', () => {
        const { container } = run('ls');
        const names = [...container.querySelectorAll('span')].map((span) => span.textContent);
        expect(names).toEqual(expect.arrayContaining(['projects', 'resume.txt', 'resume.pdf']));
    });

    it('cat prints files and reports each failure on its own line', () => {
        expect(run('cat resume').text).toContain(profile.name.toUpperCase());
        const { container } = run('cat nope gone');
        expect([...container.firstChild.children].map((child) => child.textContent)).toEqual([
            'cat: nope: No such file or directory',
            'cat: gone: No such file or directory',
        ]);
    });

    it('open opens links', () => {
        const { context, text } = run('open resume.pdf');
        expect(context.openUrl).toHaveBeenCalledWith(links.resume);
        expect(text).toBe('Opening resume.pdf…');
    });

    it('pwd, whoami and echo', () => {
        expect(run('pwd').text).toBe(HOME_PATH);
        expect(run('pwd', { cwd: ['projects'] }).text).toBe(`${HOME_PATH}/projects`);
        expect(run('whoami').text).toBe(`${profile.username}${profile.name} — ${profile.title}`);
        expect(run('echo  hello   world').text).toBe('hello world');
    });

    it('neofetch shows the details and hides the logo from screen readers', () => {
        const { container, text } = run('neofetch');
        expect(container.querySelector('pre[aria-hidden="true"]')).not.toBeNull();
        expect(text).toContain('OS: Ubuntu 20.04 LTS (Next.js edition)');
        expect(text).toContain(`Host: ${new URL(links.portfolio).host}`);
        expect(text).toContain(`Certs: ${certifications.length} (ls ~/certifications)`);
    });

    it.each(['kubectl get pods', 'k get po'])('%s shows roles as pods', (line) => {
        const { container, text } = run(line);
        expect(text).toMatch(/^NAME +READY +STATUS +RESTARTS +AGE\n/);
        expect(text.split('\n')).toHaveLength(experiences.length + 1);
        expect(container.querySelector('.text-ubt-green').textContent).toBe('Running');
    });

    it('terraform plan lists every skill category', () => {
        const { text } = run('terraform plan');
        expect(text).toContain('Terraform will perform the following actions:\n\n');
        skillCategories.forEach(({ id }) => {
            const resource = id.replace(/-/g, '_');
            expect(text).toContain(`  # skill_set.${resource} will be created\n  + resource "skill_set" "${resource}" {\n`);
        });
        expect(text).toContain(`Plan: ${skillCategories.length} to add, 0 to change, 0 to destroy.`);
    });

    it('terraform apply asks for approval', () => {
        const { container, text } = run('terraform apply');
        expect(text).toContain('requires approval from a hiring manager');
        expect(container.querySelector('a').getAttribute('href')).toBe(`mailto:${links.email}`);
    });

    it('history numbers the commands', () => {
        expect(run('history', { history: ['ls', 'history'] }).text).toBe('   1  ls\n   2  history');
    });

    it('mkdir creates each folder once', () => {
        const { context, output } = run('mkdir  a   b a');
        expect(context.addFolder.mock.calls.map(([name]) => name)).toEqual(['a', 'b']);
        expect(output).toBeNull();
    });

    it('sudo shows the meme', () => {
        const image = run('sudo rm -rf /').container.querySelector('img');
        expect(image.getAttribute('src')).toBe('./images/memes/used-sudo-command.webp');
        expect(image.alt).toContain('sudo');
    });

    it('clear and exit', () => {
        expect(run('clear').context.clear).toHaveBeenCalled();
        expect(run('exit').context.exit).toHaveBeenCalled();
    });

    it.each(Object.entries(APP_COMMANDS).filter(([name]) => !COMMANDS[name]))('%s opens %s', (name, id) => {
        expect(run(name).context.openApp).toHaveBeenCalledWith(id);
        expect(run(`${name} .`).context.openApp).toHaveBeenCalledWith(id);
    });
});
