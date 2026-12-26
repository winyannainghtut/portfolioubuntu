import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAssetPath } from '../../lib/asset-path';
import { profile, links } from '../../data/resume';

// A header link, marked when it is the current page or the section the page is in
function NavLink({ href, children }) {
    const { pathname } = useRouter();
    const route = href.replace(/\/$/, '');
    const current = pathname === route ? "page" : pathname.startsWith(`${route}/`) ? "true" : undefined;

    return (
        <Link
            href={href}
            aria-current={current}
            className={current ? "text-white underline decoration-ub-orange decoration-2 underline-offset-8" : "hover:text-white"}
        >
            {children}
        </Link>
    );
}

/**
 * Plain, scrollable layout for the non-desktop pages (/about/, /blog/..., 404):
 * readable on phones and crawlable by search engines.
 */
export default function SiteLayout({ children }) {
    const asset = useAssetPath();

    return (
        <div className="min-h-screen bg-ub-grey text-white flex flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-ub-orange focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:outline-white"
            >
                Skip to content
            </a>

            <header className="border-b border-white/10 bg-ub-cool-grey/60 backdrop-blur-sm md:sticky md:top-0 z-10">
                <nav aria-label="Main" className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <Link href="/about/" className="flex items-center gap-2 font-semibold hover:text-ub-orange transition-colors">
                        <img src={asset("images/logos/bitmoji.png")} alt="" width={32} height={32} className="w-8 h-8 rounded-full bg-white" />
                        {profile.name}
                    </Link>
                    <div className="flex items-center gap-4 text-sm text-gray-300">
                        <NavLink href="/about/">About</NavLink>
                        <NavLink href="/blog/">Blog</NavLink>
                        <a href={asset(links.resume)} target="_blank" rel="noopener noreferrer" className="hover:text-white">Resume</a>
                        <Link href="/" className="btn-primary !py-1 !px-3 text-xs">Open desktop</Link>
                    </div>
                </nav>
            </header>

            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>

            <footer className="border-t border-white/10 py-6 text-center text-xs text-gray-400">
                <p>
                    © {profile.name} ·{" "}
                    <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-ub-orange">LinkedIn</a> ·{" "}
                    <a href={links.gitlab} target="_blank" rel="noopener noreferrer" className="hover:text-ub-orange">GitLab</a> ·{" "}
                    <a href={asset("rss.xml")} className="hover:text-ub-orange">RSS</a>
                </p>
            </footer>
        </div>
    );
}
