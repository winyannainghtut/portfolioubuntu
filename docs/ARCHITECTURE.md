# Architecture

A Next.js 16 Pages Router site in plain JavaScript, exported to static files (`output: 'export'` in `next.config.js`). There is no server: everything is either produced at build time or runs in the visitor's browser.

```mermaid
flowchart LR
    resume["data/resume.js"] --> sections["components/about"]
    resume --> fs["data/filesystem.js"]
    resume --> scripts["scripts/"]
    posts["public/blog/posts/*.md"] --> loader["lib/blog.js"]
    loader --> scripts
    loader --> blogpages["/blog/ pages"]
    sections --> aboutpage["/about/ page"]
    sections --> aboutapp["About app"]
    fs --> apps["Terminal and Files apps"]
    scripts --> generated["generated files in public/"]
    generated --> readers["Blog app, Projects section, TARS Worker"]
```

## Two front ends

| URL | Code | Rendering |
|-----|------|-----------|
| `/` | `pages/index.js`, `components/ubuntu.js`, `components/screen/desktop.js` | The shell is pre-rendered; windows and apps exist only in the browser |
| `/about/` | `pages/about.js` | Pre-rendered |
| `/blog/`, `/blog/<slug>/` | `pages/blog/` | Pre-rendered from Markdown |
| Any missing URL | `pages/404.js` | Pre-rendered |

- The plain pages are wrapped in `components/site/SiteLayout.js`.
- They share code with the desktop: the résumé sections in `components/about/` and the Markdown renderer `components/blog/PostContent.js`.
- `pages/_app.js` loads the global CSS, an error boundary and analytics.
- `components/ubuntu.js` owns the boot, lock and power-off screens, the top bar and the wallpaper choice.
- `components/screen/desktop.js` owns the windows, dock, desktop icons, context menus, keyboard shortcuts and deep links. For `/?post=<slug>`, `lib/deep-link.js` hands the slug to the Blog app. `pages/index.js` then removes the query from the URL.

## App registry

`apps.config.js` lists every app. The desktop icons, dock, app grid and windows are all built from it.

| Field | Meaning |
|-------|---------|
| `id` | Unique. Used as the window's element id and in `/?app=<id>` |
| `title` | Window title and icon label |
| `icon` | Path under `public/`, starting `./` |
| `screen` | The component shown in the window |
| `favourite` | Pinned to the dock (running apps appear there anyway) |
| `desktop_shortcut` | Has a desktop icon |
| `disabled` | Cannot be opened |
| `isExternalApp`, `url` | Opens `url` in a new tab instead of a window |
| `windowWidth`, `windowHeight` | Start size as a percentage of the viewport. Set both or neither; the minimum is 25 |

Each `screen` is a `next/dynamic` import with `ssr: false`, so an app's code is downloaded when its window first opens. The `import()` and the options have to be written out at every call.

## Window manager

`lib/window-manager.js` is a pure reducer over `{ stack, windows }`.

- `stack` lists the open windows from bottom to top. Focus and z-order both come from it and are never stored separately.
- Actions: `open`, `focus`, `minimise`, `restore`, `maximise`, `unmaximise`, `overlap`, `close`, `remove`.
- `close` only marks the window as closing. The window dispatches `remove` after the 300 ms animation.
- Position and size live in `components/base/window.js`, with the maths in `lib/window-geometry.js`: `x`/`y` in pixels, `width`/`height` in percent. Maximising does not change them, so restore is exact.
- Windows are rendered in registry order, not stack order, because moving an iframe's DOM node reloads it.
- Below 768 px wide, windows open maximised.

## What an app receives

| Prop | Use |
|------|-----|
| `openApp(id)` | Open another app |
| `addFolder(name)` | Create a desktop folder |
| `closeWindow()` | Close its own window |
| `changeBackgroundImage(name)` | Set the wallpaper |
| `currBgImgName` | Current wallpaper name |

Apps must also render with no props (the unit tests do that). Each one is wrapped in an error boundary.

To give a text field the keyboard when the app opens, mark it `data-autofocus` and call `useEffect(() => focusOnMount(ref.current), [])` with `focusOnMount` from `lib/focus.js`.

## Résumé data

`data/resume.js` is the source for résumé content. It is CommonJS so that the build scripts can `require` it.

| Consumer | What it shows |
|----------|---------------|
| `components/about/` (About app and `/about/`) | All sections and the PDF |
| `data/filesystem.js` (Terminal and Files) | The home folder: projects, experience, skills, certifications, education, `resume.txt`, `resume.pdf` |
| `components/apps/terminal-commands.js` | `neofetch`, `whoami`, `kubectl get pods`, `terraform plan` |
| `lib/tars.js` | TARS offline answers |
| `scripts/generate-tars-context.js` | Résumé text for the TARS Worker |
| `scripts/fetch-gitlab-projects.js` | Which repositories to fetch |
| `components/SEO/structured-data.js` | JSON-LD on `/` and `/about/` |
| `scripts/generate-og-image.mjs` | The share image |

Some text is written by hand elsewhere and does not follow the data:

| File | Hand-written text |
|------|-------------------|
| `components/SEO/Meta.js` | Home page title, descriptions and keywords |
| `components/about/Skills.js` | Intro line and certification highlight |
| `components/about/Contact.js` | Link labels shown to visitors |
| `lib/tars.js` | Suggested questions |
| `apps.config.js` | GitLab and LinkedIn icon links |
| `components/apps/vscode.js` | Repository shown in the VS Code app |
| `components/SEO/PageMeta.js` | Twitter handle |

The domain and site name are in `lib/site.js`.

## Generated files

`npm run generate` runs before `dev` and `build`. Its outputs are in `.gitignore`.

| Script | Writes to `public/` | Read by |
|--------|---------------------|---------|
| `scripts/generate-blog.js` | `blog/posts.json`, `rss.xml`, `sitemap.xml`, `robots.txt` | Blog app, feed readers, search engines |
| `scripts/fetch-gitlab-projects.js` | `projects.json` | Projects section |
| `scripts/generate-tars-context.js` | `tars-context.txt` | TARS Worker |

The GitLab fetch never fails a build. If GitLab is unreachable or rate-limits the request, it keeps the previous file or writes an empty one.

The static blog pages do not use `posts.json`; they read the Markdown through `lib/blog.js`. The share image, `public/images/og.png`, is drawn by hand with `npm run generate:og` and committed.

## Browser storage

All `localStorage` access goes through `lib/storage.js`, which never throws. `lib/hooks/useStoredValue.js` re-renders when a value changes.

| Key | Holds |
|-----|-------|
| `booting_screen` | Set on the first visit; later visits skip the boot animation |
| `screen-locked`, `shut-down` | Lock and power state |
| `bg-image` | Wallpaper name |
| `sound-level`, `brightness-level` | Status menu sliders |
| `new_folders` | Desktop folders |
| `frequentApps` | The app grid's Frequent tab |
| `about-section` | Last section opened in About |
| `chrome-url` | Page in the Chrome app |
| `trash-empty` | Whether the Trash was emptied |

"Reset Ubuntu" in the right-click menu (for example on the dock) clears them.

## How to add an app

1. Create `components/apps/hello.js` with a default export:

   ```js
   import React from 'react';

   export default function Hello({ closeWindow }) {
       return (
           <div className="h-full w-full bg-ub-grey text-white p-4">
               <p>Hello from a new app.</p>
               <button type="button" className="btn-primary" onClick={closeWindow}>Close me</button>
           </div>
       );
   }
   ```

2. Register it in `apps.config.js`: a `dynamic` line next to the others, and an entry in the `apps` array. Put an icon in `public/themes/Yaru/apps/`.

   ```js
   const Hello = dynamic(() => import('./components/apps/hello'), { ssr: false, loading: AppLoading });

   // inside the apps array
   {
       id: "hello",
       title: "Hello",
       icon: './themes/Yaru/apps/gedit.png',
       disabled: false,
       favourite: false,
       desktop_shortcut: true,
       screen: Hello,
   },
   ```

3. Optional: to start it from the Terminal, add `"hello": "hello"` to `APP_COMMANDS` in `components/apps/terminal-commands.js`.
4. Optional: add `Hello` to the "renders without props" list in `tests/unit/apps.test.js`.
5. Run `npm run dev` and open <http://localhost:3000/?app=hello>, then `npm run lint` and `npm test`.

Tailwind only generates classes it finds written out in `components/` and `pages/`.

## Tests

| Folder | Runs with | Notes |
|--------|-----------|-------|
| `tests/unit/` | `npm test` (Vitest, jsdom) | |
| `tests/e2e/` | `npm run test:e2e` (Playwright) | Serves `out/` with `tests/e2e/static-server.js` on port 4317 (`E2E_PORT` changes it). Tests block requests to other hosts and fail on console errors. Locally they use your Chrome, in CI Playwright's Chromium |
