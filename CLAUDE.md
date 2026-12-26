# CLAUDE.md

Portfolio site styled as an Ubuntu desktop. Next.js 16 Pages Router, React 19, Tailwind 3.4, plain JavaScript, static export to GitHub Pages. Details: docs/ARCHITECTURE.md, docs/CONTENT.md, docs/DEPLOYMENT.md.

## Commands

```bash
npm ci
npm run dev           # generate data files, then http://localhost:3000
npm run lint
npm test              # Vitest, tests/unit
npm run build         # generate, then static export to out/
npm run test:e2e      # Playwright against out/
npm run generate:og   # redraw public/images/og.png, then commit it
npx vitest run tests/unit/window.test.js
npx playwright test tests/e2e/shell.spec.js
```

## Where things are

- `apps.config.js`: app registry. `components/apps/`: one file per app
- `components/ubuntu.js`: boot, lock, power. `components/screen/desktop.js`: windows, dock, shortcuts, deep links
- `components/base/window.js`, `lib/window-manager.js`, `lib/window-geometry.js`: windows
- `components/about/`: sections shared by the About app and `/about/`
- `data/resume.js`: résumé content. `data/filesystem.js`: the Terminal and Files tree
- `lib/site.js`: domain and site name. `scripts/`: build-time generators
- `workers/tars/`: Cloudflare Worker, deployed by hand, not linted or tested by CI

## Conventions

- JSX lives in `.js` files. Match the indentation of the file you edit.
- Put pure logic in `lib/` with a unit test.
- Use `localStorage` only through `lib/storage.js`.
- App components must render with no props.
- Generated files in `public/` are gitignored; `public/images/og.png` is committed.

## Gotchas

- Pushing to `main` deploys the live site. Other branches only run checks.
- Run `npm run build` before `npm run test:e2e`: the browser tests use the last export.
- Tests must not pin content the owner edits (résumé, posts, wallpapers, app list): derive expected values from the source or use local fixtures.
- Static export: no API routes, server rendering, middleware, redirects, headers or image optimisation.
- Write the domain only in `lib/site.js`; `workers/tars/wrangler.toml` keeps its own copy.
- Tailwind scans only `components/` and `pages/`. Class names in `lib/` or `data/`, or built from strings, are not generated.
- In CSS put `-webkit-` properties before the standard one, or the build drops the standard one.
- `./images/...` paths work only on `/`. Components also used on `/about/` or `/blog/` need `useAssetPath()` from `lib/asset-path.js`.
- `next/dynamic` needs `import()` and its options written out at each call.
- Do not reorder window DOM nodes; it reloads their iframes. Stacking is z-index.
