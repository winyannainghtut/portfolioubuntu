// Site-wide constants shared by pages, components and build scripts (CommonJS for scripts/).
// The domain is written only here: change SITE_URL to move the site.
// (workers/tars/wrangler.toml can't import this and has its own copy.)
const SITE_URL = 'https://portfolio.winyan.dev';
const SITE_HOST = new URL(SITE_URL).host;
const SITE_NAME = 'Win Yan Naing Htut Portfolio';

module.exports = { SITE_URL, SITE_HOST, SITE_NAME };
