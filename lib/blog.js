// Blog post loading, shared by scripts/generate-blog.js (posts.json, RSS, sitemap)
// and the static blog pages' getStaticProps. CommonJS so the build script can require it.
const fs = require('fs');
const path = require('path');

const POSTS_DIRECTORY = path.join(process.cwd(), 'public', 'blog', 'posts');
const WORDS_PER_MINUTE = 200;

// Front matter values may optionally be wrapped in quotes
function frontMatterValue(frontMatter, key) {
    const match = frontMatter.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return match ? match[1].trim().replace(/^(['"])(.*)\1$/, '$2') : undefined;
}

// A first heading written as "# Title", or as "Title" underlined with "="
const LEADING_H1 = /^(?:[ \t]*\n)* {0,3}(?:#[ \t]+([^\n]+?)(?:[ \t]+#+)?[ \t]*|([^\n]+)\n {0,3}=+[ \t]*)(?:\n|$)/;

// Heading text without inline markdown, for comparing with the front matter title
const comparable = (heading) => heading
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?:]+$/, '')
    .toLowerCase();

// The title is already shown as the page's <h1>, so a first heading that repeats it is dropped
function stripRepeatedTitle(content, title) {
    const match = content.match(LEADING_H1);
    if (!match || comparable(match[1] || match[2]) !== comparable(title)) return content;
    return content.slice(match[0].length);
}

// null when missing or unparseable: Date#toISOString throws on an invalid date, failing the build
function toIsoDate(date) {
    const time = Date.parse(date);
    return Number.isNaN(time) ? null : new Date(time).toISOString();
}

function parsePost(filename, fileContents) {
    // Normalize line endings for cross-platform compatibility
    const normalized = fileContents.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    let frontMatter = '';
    let content = normalized;
    const frontMatterMatch = normalized.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (frontMatterMatch) {
        frontMatter = frontMatterMatch[1];
        content = frontMatterMatch[2];
    }

    const slug = filename.replace(/\.md$/, '');
    const title = frontMatterValue(frontMatter, 'title') || slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    content = stripRepeatedTitle(content, title);
    const words = content.split(/\s+/).filter(Boolean).length;

    return {
        slug,
        title,
        date: frontMatterValue(frontMatter, 'date') || '',
        excerpt: frontMatterValue(frontMatter, 'excerpt') || content.substring(0, 150).replace(/[#*`]/g, '').trim() + '...',
        readingTime: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
        content,
    };
}

// Undated posts count as oldest: comparing NaN would leave the whole order undefined
const timeOf = (post) => Date.parse(post.date) || 0;

/**
 * All posts in public/blog/posts, newest first.
 */
function getAllPosts() {
    if (!fs.existsSync(POSTS_DIRECTORY)) return [];

    return fs.readdirSync(POSTS_DIRECTORY)
        .filter((file) => file.endsWith('.md') && file !== 'README.md')
        .map((filename) => parsePost(filename, fs.readFileSync(path.join(POSTS_DIRECTORY, filename), 'utf8')))
        .sort((a, b) => timeOf(b) - timeOf(a));
}

function getPostBySlug(slug) {
    return getAllPosts().find((post) => post.slug === slug) || null;
}

module.exports = { getAllPosts, getPostBySlug, parsePost, toIsoDate };
