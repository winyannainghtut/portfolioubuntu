import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { linkify } from '../../lib/linkify';
import { SUGGESTIONS, offlineAnswer, toApiMessages } from '../../lib/tars';
import { certifications, education, experiences, links, profile, projects } from '../../data/resume';

// Expectations come from the résumé, so editing it doesn't fail these
const name = profile.name.split(' ').slice(0, 2).join(' ');
const current = experiences.find((exp) => exp.current);
const startingWith = (text) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

const KINDS = {
    availability: startingWith(`I don't have details on ${name}'s availability.`),
    contact: startingWith(`Best way to reach ${name}:`),
    certifications: startingWith(`${name} holds:\n- ${certifications[0].title}`),
    projects: startingWith(`Selected projects:\n- ${projects[0].title}: ${projects[0].description}`),
    education: startingWith(`- ${education[0].title}, ${education[0].school}`),
    years: startingWith(`${name} has ${profile.yearsOfExperience} years of IT experience.`),
    location: new RegExp(`${startingWith(`${name} is based in ${profile.location}.`).source}$`),
    experience: startingWith(`${name} is currently a ${current.title} at ${current.company}`),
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
        [`Is ${name} available?`, 'availability'],
        ["What's their notice period?", 'availability'],
        ['Can we collaborate?', 'contact'],
        ['How do I email them?', 'contact'],
        ['What is their LinkedIn?', 'contact'],
        ['Where is their GitLab?', 'contact'],
        ['Any certs?', 'certifications'],
        [`Is ${name} a Kubestronaut?`, 'certifications'],
        ['Show me the labs', 'projects'],
        ['What have they built?', 'projects'],
        [`Where did ${name} study?`, 'education'],
        ['What degrees do they have?', 'education'],
        ['How many years of experience?', 'years'],
        ['How long have they been doing this?', 'years'],
        [`Where is ${name} based?`, 'location'],
        [`Where is ${name}?`, 'location'],
        ["What's their location?", 'location'],
        [`Where does ${name} work?`, 'experience'],
        ['What is their current role?', 'experience'],
        ['hello', 'fallback'],
        ['Tell me a joke', 'fallback'],
        ['', 'fallback'],
    ])('"%s" is about %s', expectKind);

    it('matches whole words only', () => {
        // "lab" is inside both of these
        expect(offlineAnswer(`Is ${name} available?`)).not.toContain('Selected projects');
        expect(offlineAnswer('collaborative')).toMatch(KINDS.fallback);
        // "is" is not IS-IS, "do" is not "does"
        expect(offlineAnswer('is it')).toMatch(KINDS.fallback);
    });

    it('says nothing about job seeking', () => {
        expect(offlineAnswer(`Is ${name} available?`)).not.toMatch(/looking|seeking|open to|opportunit/i);
        expect(offlineAnswer(`Is ${name} available?`)).toContain(links.email);
    });

    it('lists every certification', () => {
        certifications.forEach((cert) => expect(offlineAnswer('certifications')).toContain(cert.title));
    });
});

// Which words name which skill category is the code's job, so it is tested on a résumé that stays put
const RESUME = {
    profile: { name: 'Ada Lovelace', yearsOfExperience: '4+', location: 'London', summary: 'An engineer.' },
    links: { email: 'ada@example.com', linkedin: 'https://example.com/in/ada', gitlab: 'https://example.com/ada' },
    experiences: [
        { title: 'Engineer', company: 'Now Ltd', period: '2025 – Present', current: true, highlights: ['Built things'] },
        { title: 'Technician', company: 'Then Ltd', period: '2022 – 2025', highlights: ['Fixed things'] },
    ],
    projects: [{ title: 'Autoscaler', description: 'Scales pods' }],
    certifications: [{ title: 'Certified Engineer' }],
    education: [{ title: 'BSc', school: 'A University', period: '2018 – 2022' }],
    skillCategories: [
        { id: 'aws-and-cloud', title: 'Cloud', skills: ['EC2', 'S3'] },
        { id: 'iac-and-cicd', title: 'Delivery', skills: ['Terraform', 'Ansible', 'GitLab CI/CD'] },
        { id: 'platform-labs', title: 'Platforms', skills: ['Kubernetes', 'ECS/Fargate'] },
        { id: 'security-and-governance', title: 'Security', skills: ['IAM', 'Vault'] },
        { id: 'network-engineering', title: 'Networks', skills: ['BGP', 'OSPF'] },
    ],
};

const skillLine = (id) => {
    const { title, skills } = RESUME.skillCategories.find((category) => category.id === id);
    return `- ${title}: ${skills.join(', ')}`;
};

describe('offline answers on a fixed résumé', () => {
    let answer;

    beforeAll(async () => {
        vi.resetModules();
        vi.doMock('../../data/resume', () => RESUME);
        ({ offlineAnswer: answer } = await import('../../lib/tars'));
    });

    afterAll(() => {
        vi.doUnmock('../../data/resume');
        vi.resetModules();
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
        expect(answer(question)).toBe(ids.map(skillLine).join('\n'));
    });

    it('lists every skill category when none is named', () => {
        expect(answer('What is their tech stack?')).toBe(RESUME.skillCategories.map((c) => skillLine(c.id)).join('\n'));
    });

    // The résumé's own text may use any pronoun; the sentences TARS writes must not
    it('never assumes a pronoun', () => {
        const questions = ['available', 'contact', 'certs', 'projects', 'education', 'years', 'location', 'experience', 'hello'];
        questions.forEach((question) => expect(answer(question)).not.toMatch(/\b(he|she|his|her)\b/i));
        expect(answer('hello')).toContain(RESUME.profile.summary);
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
