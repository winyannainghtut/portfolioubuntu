// Renders public/images/og.png, the 1200x630 card shown when a link to the site is shared.
// Run by hand (`npm run generate:og`) after changing the name, title or avatar, and commit
// the result; it isn't part of the build. No domain is printed, so it survives a move.
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import resume from '../data/resume.js';

const { profile, certifications } = resume;
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputFile = path.join(root, 'public', 'images', 'og.png');
const MAX_BYTES = 300 * 1024;

const dataUrl = (file, type) => `data:${type};base64,${readFileSync(path.join(root, file)).toString('base64')}`;

const fonts = [400, 500, 700].map((weight) => `
    @font-face {
        font-family: 'Ubuntu';
        font-weight: ${weight};
        src: url(${dataUrl(`node_modules/@fontsource/ubuntu/files/ubuntu-latin-${weight}-normal.woff2`, 'font/woff2')}) format('woff2');
    }`).join('');

// A JPEG despite its .png extension
const avatar = dataUrl('public/images/logos/bitmoji.png', 'image/jpeg');
const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// "Cloud & DevOps Engineer | Platform Automation" reads better as two lines
const [role, speciality] = profile.title.split('|').map((part) => escapeHtml(part.trim()));
const kubestronaut = certifications.find((cert) => cert.id === 'kubestronaut');

const html = `<!doctype html>
<meta charset="utf-8">
<style>
    ${fonts}
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
        width: 1200px; height: 630px; overflow: hidden; position: relative;
        font-family: 'Ubuntu', sans-serif; color: #fff;
        background:
            radial-gradient(720px 520px at 100% 0%, rgba(233, 84, 32, 0.95), rgba(233, 84, 32, 0) 70%),
            radial-gradient(800px 600px at 0% 100%, rgba(119, 33, 111, 0.95), rgba(119, 33, 111, 0) 70%),
            linear-gradient(135deg, #2c001e 0%, #5e2750 55%, #77216f 100%);
    }
    svg.lines { position: absolute; inset: 0; }
    .window {
        position: absolute; left: 90px; top: 74px; width: 1020px; height: 482px;
        border-radius: 18px; overflow: hidden; background: #161616;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 34px 80px rgba(0, 0, 0, 0.55), 0 6px 18px rgba(0, 0, 0, 0.35);
    }
    .titlebar {
        height: 54px; background: #2b2a2a; display: flex; align-items: center; justify-content: center;
        position: relative; font-size: 20px; font-weight: 700; color: #f6f6f5;
        border-bottom: 1px solid rgba(0, 0, 0, 0.6);
    }
    .buttons { position: absolute; right: 16px; display: flex; gap: 12px; }
    .buttons i {
        width: 28px; height: 28px; border-radius: 50%; background: #454444;
        display: flex; align-items: center; justify-content: center;
    }
    .buttons i:last-child { background: #e95420; }
    .body { height: 428px; display: flex; align-items: center; justify-content: center; gap: 60px; }
    .avatar {
        flex: none; width: 268px; height: 268px; border-radius: 50%; padding: 7px;
        background: linear-gradient(135deg, #e95420, #ff7f50);
        box-shadow: 0 0 0 12px rgba(233, 84, 32, 0.14);
    }
    .avatar img { width: 100%; height: 100%; border-radius: 50%; background: #fff; object-fit: cover; display: block; }
    h1 { font-size: 54px; line-height: 1.1; white-space: nowrap; }
    .role { margin-top: 18px; font-size: 34px; font-weight: 500; color: #ff7f50; }
    .speciality { margin-top: 4px; font-size: 28px; color: #c9c5c0; }
    .badge {
        display: inline-flex; align-items: center; gap: 14px; margin-top: 34px; padding: 13px 26px 13px 20px;
        border-radius: 40px; background: rgba(233, 84, 32, 0.16); border: 2px solid rgba(233, 84, 32, 0.65);
        font-size: 29px; font-weight: 700;
    }
    .meta { margin-top: 22px; font-size: 22px; color: #aea79f; }
</style>
<body>
    <svg class="lines" width="1200" height="630" fill="none" stroke="#fff" stroke-opacity="0.09" stroke-width="2">
        <path d="M-20 90 L150 20 L330 150 L250 330 L20 290 Z M150 20 L250 330 M330 150 L-20 90" />
        <path d="M890 640 L1010 450 L1220 400 M1010 450 L1150 640 M890 640 L760 560 L1010 450" />
    </svg>
    <div class="window">
        <div class="titlebar">
            About Me
            <div class="buttons">
                <i><svg width="12" height="12" stroke="#fff" stroke-width="2"><path d="M1 9h10"/></svg></i>
                <i><svg width="12" height="12" stroke="#fff" stroke-width="2" fill="none"><rect x="1.5" y="1.5" width="9" height="9"/></svg></i>
                <i><svg width="12" height="12" stroke="#fff" stroke-width="2"><path d="M1.5 1.5l9 9M10.5 1.5l-9 9"/></svg></i>
            </div>
        </div>
        <div class="body">
            <div class="avatar"><img src="${avatar}" alt=""></div>
            <div>
                <h1>${escapeHtml(profile.name)}</h1>
                <p class="role">${role}</p>
                ${speciality ? `<p class="speciality">${speciality}</p>` : ''}
                ${kubestronaut ? `<div class="badge">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#ff7f50" stroke-width="2" stroke-linejoin="round">
                        <path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/><path d="M8 12.2l2.8 2.8L16.4 9.4" stroke-linecap="round"/>
                    </svg>
                    ${escapeHtml(kubestronaut.title)}
                </div>` : ''}
                <p class="meta">${escapeHtml(profile.location)} · ${escapeHtml(profile.yearsOfExperience)} years in IT</p>
            </div>
        </div>
    </div>
</body>`;

// Installed Chrome if there is one, otherwise Playwright's own Chromium
const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: outputFile });
} finally {
    await browser.close();
}

const { size } = statSync(outputFile);
console.log(`Wrote ${path.relative(root, outputFile)} (${Math.round(size / 1024)} KB)`);
if (size > MAX_BYTES) {
    console.error(`Larger than ${MAX_BYTES / 1024} KB: simplify the background`);
    process.exit(1);
}
