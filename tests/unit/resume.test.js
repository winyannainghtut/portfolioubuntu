import { describe, expect, it } from 'vitest';
import {
    certifications,
    education,
    experiences,
    links,
    moreLabs,
    projects,
    skillCategories,
} from '../../data/resume';
import { SITE_HOST, SITE_URL } from '../../lib/site';

const duplicates = (values) => values.filter((value, i) => values.indexOf(value) !== i);

const expectText = (item, fields) => {
    fields.forEach((field) => {
        expect(item[field], `${item.id || item.repo}.${field}`).toEqual(expect.any(String));
        expect(item[field].trim(), `${item.id || item.repo}.${field}`).not.toBe('');
    });
};

describe('unique ids', () => {
    it.each([
        ['experiences', experiences],
        ['certifications', certifications],
        ['education', education],
        ['skillCategories', skillCategories],
    ])('%s', (_, items) => {
        expect(duplicates(items.map((item) => item.id))).toEqual([]);
    });

    it('project and lab repos', () => {
        expect(duplicates([...projects, ...moreLabs].map((project) => project.repo))).toEqual([]);
    });
});

describe('required fields', () => {
    it.each(certifications)('certification $id', (cert) => {
        expectText(cert, ['id', 'title', 'org', 'link', 'badge']);
        expect(cert.link).toMatch(/^https:\/\//);
        expect(cert.badge).toMatch(/^https:\/\//);
    });

    it.each(projects)('project $repo', (project) => {
        expectText(project, ['title', 'description', 'repo']);
    });

    it.each(moreLabs)('lab $repo', (lab) => {
        expectText(lab, ['title', 'repo']);
    });

    it.each(experiences)('experience $id', (exp) => {
        expectText(exp, ['id', 'title', 'company', 'location', 'start', 'period']);
        expect(exp.start).toMatch(/^\d{4}-\d{2}$/);
        if (exp.current) expect(exp.end).toBeNull();
        else expect(exp.end).toMatch(/^\d{4}-\d{2}$/);
        expect(exp.highlights.length).toBeGreaterThan(0);
    });

    it('has exactly one current role', () => {
        expect(experiences.filter((exp) => exp.current)).toHaveLength(1);
    });
});

describe('portfolio link', () => {
    it('comes from lib/site', () => {
        expect(links.portfolio).toBe(SITE_URL);
        expect(SITE_HOST).toBe(new URL(SITE_URL).host);
    });
});
