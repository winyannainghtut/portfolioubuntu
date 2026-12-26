// schema.org JSON-LD shared by the home page and /about/
import { profile, links, experiences, education } from '../../data/resume';
import { SITE_URL, SITE_NAME } from '../../lib/site';

const PERSON_ID = `${SITE_URL}/about/#person`;

export function personJsonLd() {
    const current = experiences.find((exp) => exp.current);
    return {
        "@type": "Person",
        "@id": PERSON_ID,
        name: profile.name,
        jobTitle: profile.shortTitle,
        url: `${SITE_URL}/about/`,
        email: `mailto:${links.email}`,
        address: { "@type": "PostalAddress", addressLocality: profile.location },
        worksFor: current ? { "@type": "Organization", name: current.company } : undefined,
        alumniOf: education.map((degree) => ({ "@type": "CollegeOrUniversity", name: degree.school })),
        sameAs: [links.linkedin, links.gitlab, links.github],
    };
}

export function homeJsonLd() {
    return {
        "@context": "https://schema.org",
        "@graph": [
            personJsonLd(),
            {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: `${SITE_URL}/`,
                name: SITE_NAME,
                author: { "@id": PERSON_ID },
            },
        ],
    };
}

// "<" is escaped so no value can close the surrounding <script> element
export const serializeJsonLd = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
