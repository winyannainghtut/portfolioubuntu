import { describe, expect, it } from 'vitest';
import { linkify } from '../../lib/linkify';
import { SUGGESTIONS, offlineAnswer, toApiMessages } from '../../lib/tars';
import { certifications, links, profile, skillCategories } from '../../data/resume';

const category = (id) => skillCategories.find((c) => c.id === id);
const skillLine = (id) => `- ${category(id).title}: ${category(id).skills.join(', ')}`;

const KINDS = {
    availability: /^I don't have details on Win Yan's availability\./,
    contact: /^Best way to reach Win Yan:/,
    certifications: /^Win Yan holds:/,
    projects: /^Selected projects:/,
    education: /^- Master of Science/,
    years: /^Win Yan has 9\+ years of IT experience\./,
    location: /^Win Yan is based in Singapore\.$/,
    experience: /^Win Yan is currently a Cloud Engineer at NCS/,
    fallback: /Try asking about experience/,
};

const expectKind = (question, kind) => expect(offlineAnswer(question), question).toMatch(KINDS[kind]);

describe('offline answers', () => {
    it('answers every suggestion chip', () => {
        const kinds = ['experience', 'certifications', 'projects', 'contact'];
        expect(SUGGESTIONS).toHaveLength(kinds.length);
        SUGGESTIONS.forEach((suggestion, i) => expectKind(suggestion, kinds[i]));
    });

    it.each([
        ['Is Win Yan available?', 'availability'],
        ["What's their notice period?", 'availability'],
        ['Can we collaborate?', 'contact'],
        ['How do I email them?', 'contact'],
        ['What is their LinkedIn?', 'contact'],
        ['Where is their GitLab?', 'contact'],
        ['Any certs?', 'certifications'],
        ['Is Win Yan a Kubestronaut?', 'certifications'],
        ['Show me the labs', 'projects'],
        ['What have they built?', 'projects'],
        ['Where did Win Yan study?', 'education'],
        ['What degrees do they have?', 'education'],
        ['How many years of experience?', 'years'],
        ['How long have they been doing this?', 'years'],
        ['Where is Win Yan based?', 'location'],
        ['Where is Win Yan?', 'location'],
        ["What's their location?", 'location'],
        ['Where does Win Yan work?', 'experience'],
        ['What is their current role?', 'experience'],
        ['hello', 'fallback'],
        ['Tell me a joke', 'fallback'],
        ['', 'fallback'],
    ])('"%s" is about %s', expectKind);

    it('matches whole words only', () => {
        // "lab" is inside both of these
        expect(offlineAnswer('Is Win Yan available?')).not.toContain('Selected projects');
        expect(offlineAnswer('collaborative')).toMatch(KINDS.fallback);
        // "is" is not IS-IS, "do" is not "does"
        expect(offlineAnswer('is it')).toMatch(KINDS.fallback);
    });

    it('says nothing about job seeking', () => {
        expect(offlineAnswer('Is Win Yan available?')).not.toMatch(/looking|seeking|open to|opportunit/i);
        expect(offlineAnswer('Is Win Yan available?')).toContain(links.email);
    });

    it.each([
        ['Do they know Terraform?', ['iac-and-cicd']],
        ['Have they used CI/CD?', ['iac-and-cicd']],
        ['AWS experience?', ['aws-and-cloud']],
        ['Kubernetes?', ['platform-labs']],
        ['Fargate?', ['platform-labs']],
        ['BGP and Ansible?', ['iac-and-cicd', 'network-engineering']],
        ['networking skills', ['network-engineering']],
        ['security tools', ['security-and-governance']],
    ])('"%s" lists the matching skills', (question, ids) => {
        expect(offlineAnswer(question)).toBe(ids.map(skillLine).join('\n'));
    });

    it('lists every skill category when none is named', () => {
        expect(offlineAnswer('What is their tech stack?')).toBe(skillCategories.map((c) => skillLine(c.id)).join('\n'));
    });

    it('lists every certification', () => {
        certifications.forEach((cert) => expect(offlineAnswer('certifications')).toContain(cert.title));
    });

    it('never assumes a pronoun', () => {
        const answers = ['available', 'contact', 'certs', 'projects', 'education', 'years', 'location', 'experience', 'hello'];
        answers.forEach((question) => expect(offlineAnswer(question)).not.toMatch(/\b(he|she|his|her)\b/i));
        expect(offlineAnswer('hello')).toContain(profile.summary);
    });
});

describe('toApiMessages', () => {
    const turns = (count) => Array.from({ length: count }, (_, i) => ({ role: i % 2 ? 'user' : 'assistant', content: `m${i}` }));

    it('drops the greeting', () => {
        expect(toApiMessages(turns(2))).toEqual([{ role: 'user', content: 'm1' }]);
    });

    it('keeps at most 20 messages, still starting with a user turn', () => {
        const messages = toApiMessages(turns(42));
        expect(messages.length).toBeLessThanOrEqual(20);
        expect(messages[0].role).toBe('user');
        expect(messages.at(-1)).toEqual({ role: 'user', content: 'm41' });
    });

    it('cuts long replies to the size the Worker accepts', () => {
        const [, reply] = toApiMessages([
            { role: 'user', content: 'q' },
            { role: 'assistant', content: 'x'.repeat(3000) },
            { role: 'user', content: 'q' },
        ]);
        expect(reply.content).toHaveLength(2000);
    });
});

describe('linkify', () => {
    it('finds addresses without the surrounding punctuation', () => {
        expect(linkify(`Mail ${links.email}. See (${links.linkedin}), or ${links.gitlab}/tf-ecs.`)).toEqual([
            'Mail ',
            { text: links.email, href: `mailto:${links.email}` },
            '. See (',
            { text: links.linkedin, href: links.linkedin },
            '), or ',
            { text: `${links.gitlab}/tf-ecs`, href: `${links.gitlab}/tf-ecs` },
            '.',
        ]);
    });

    it('leaves other text, including other schemes, alone', () => {
        const text = 'javascript:alert(1) <a href=x> ./files/cv.pdf';
        expect(linkify(text)).toEqual([text]);
        expect(linkify('')).toEqual([]);
    });
});
