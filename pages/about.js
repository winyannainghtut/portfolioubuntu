import React from 'react';
import SiteLayout from '../components/site/SiteLayout';
import PageMeta from '../components/SEO/PageMeta';
import { personJsonLd } from '../components/SEO/structured-data';
import { About, SECTIONS } from '../components/about';
import { profile } from '../data/resume';

// The "simple version": the same sections as the desktop About app on one scrollable,
// pre-rendered page - easy to read on a phone and fully visible to search engines.
// The intro goes on top; the PDF viewer is left to the header's Resume link.
const sections = SECTIONS.filter(({ id }) => id !== "about" && id !== "resume");

export default function AboutPage() {
    return (
        <SiteLayout>
            <PageMeta
                title={`${profile.name} - ${profile.shortTitle}`}
                description={profile.summary}
                path="/about/"
                type="profile"
                jsonLd={{ "@context": "https://schema.org", ...personJsonLd() }}
            />

            <About simpleViewLink={false} />

            <nav aria-label="Sections" className="sticky top-0 md:top-14 z-[5] bg-ub-grey/90 backdrop-blur-sm border-y border-white/5">
                <div className="max-w-4xl mx-auto px-4 py-2 flex gap-4 overflow-x-auto text-sm text-gray-400">
                    {sections.map((section) => (
                        <a key={section.id} href={`#${section.id}`} className="whitespace-nowrap hover:text-ub-orange">{section.label}</a>
                    ))}
                </div>
            </nav>

            {sections.map(({ id, Component }) => (
                <section key={id} id={id} className="scroll-mt-12 md:scroll-mt-28 border-b border-white/5 last:border-0">
                    <Component />
                </section>
            ))}
        </SiteLayout>
    );
}
