import React from 'react';
import Head from 'next/head';
import { useAssetPath } from '../../lib/asset-path';
import { SITE_URL, SITE_NAME } from '../../lib/site';
import { profile } from '../../data/resume';
import { serializeJsonLd } from './structured-data';

// Made by scripts/generate-og-image.mjs
const OG_IMAGE = `${SITE_URL}/images/og.png`;
const OG_IMAGE_ALT = `${profile.name} - ${profile.shortTitle}`;

/**
 * The head tags of every page: used directly by the plain pages, and through Meta.js by the
 * desktop home page. Without a `path` there is no canonical URL (the 404 page).
 */
export default function PageMeta({ title, description, socialDescription = description, path, type = "website", publishedTime, jsonLd, noindex = false, children }) {
    const asset = useAssetPath();
    const url = path ? `${SITE_URL}${path}` : null;

    return (
        <Head>
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="author" content={profile.name} />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="theme-color" content="#E95420" />
            {noindex && <meta name="robots" content="noindex" />}
            {url && <link rel="canonical" href={url} />}

            {/* Here rather than in _document so they follow `basePath` */}
            <link rel="icon" href={asset("images/logos/fevicon.svg")} />
            <link rel="apple-touch-icon" href={asset("images/logos/logo.png")} />
            <link rel="alternate" type="application/rss+xml" title={`${profile.name} - Blog`} href={asset("rss.xml")} />

            <meta property="og:type" content={type} />
            {url && <meta property="og:url" content={url} />}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={socialDescription} />
            <meta property="og:image" content={OG_IMAGE} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={OG_IMAGE_ALT} />
            <meta property="og:site_name" content={SITE_NAME} />
            <meta property="og:locale" content="en_US" />
            {publishedTime && <meta property="article:published_time" content={publishedTime} />}

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:site" content="@WinYanNaingHtut" />
            <meta name="twitter:creator" content="@WinYanNaingHtut" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={socialDescription} />
            <meta name="twitter:image" content={OG_IMAGE} />
            <meta name="twitter:image:alt" content={OG_IMAGE_ALT} />

            {children}

            {jsonLd && (
                <script
                    type="application/ld+json"
                    // Built from our own data and escaped by serializeJsonLd
                    dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
                />
            )}
        </Head>
    );
}
