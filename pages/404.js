import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import SiteLayout from '../components/site/SiteLayout';
import PageMeta from '../components/SEO/PageMeta';
import { profile } from '../data/resume';

// GitHub Pages serves this one file for every missing URL, so the requested path is only
// known in the browser; the pre-rendered HTML shows a placeholder
const subscribe = () => () => {};
const requestedPath = () => window.location.pathname;
const placeholderPath = () => "that-page";

function Prompt() {
    return (
        <>
            <span className="text-ubt-green">{profile.username}@Dell</span>:<span className="text-ubt-gedit-blue">~</span>${" "}
        </>
    );
}

export default function NotFound() {
    const path = useSyncExternalStore(subscribe, requestedPath, placeholderPath);

    return (
        <SiteLayout>
            <PageMeta
                title={`Page not found - ${profile.name}`}
                description="There is no page at this address."
                noindex
            />
            <div className="max-w-2xl mx-auto px-4 py-12 text-center">
                <div className="rounded-lg overflow-hidden window-shadow border border-black/40 text-left">
                    <div className="bg-ub-window-title py-2 text-center text-sm font-bold">{profile.username}@Dell: ~</div>
                    <div className="bg-ub-drk-abrgn p-4 md:p-6 font-mono text-sm leading-6 break-words">
                        <p><Prompt />cd {path}</p>
                        <p>bash: cd: {path}: No such file or directory</p>
                        <p aria-hidden="true">
                            <Prompt /><span className="inline-block w-2 h-4 align-text-bottom bg-white animate-pulse"></span>
                        </p>
                    </div>
                </div>

                <h1 className="mt-8 text-2xl md:text-3xl font-bold">404: Page not found</h1>
                <p className="mt-2 text-gray-300">There is nothing at this address. Try one of these instead.</p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link href="/" className="btn-primary">Open desktop</Link>
                    <Link href="/about/" className="btn-secondary">About</Link>
                    <Link href="/blog/" className="btn-secondary">Blog</Link>
                </div>
            </div>
        </SiteLayout>
    );
}
