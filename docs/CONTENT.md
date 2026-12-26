# Editing content

Preview with `npm run dev`, then check and push:

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

Pushing to `main` deploys. To try something first, push a branch: CI runs the same checks and deploys nothing. See [DEPLOYMENT.md](DEPLOYMENT.md).

## Tests that expect the current content

A failing test stops the deployment. If you make one of these changes, update the test in the same commit.

| Change | Test that fails |
|--------|-----------------|
| Current employer or job title | `tests/unit/tars.test.js` (expects "Cloud Engineer at NCS") |
| `yearsOfExperience` or `location` | `tests/unit/tars.test.js` |
| A different first entry in `education` | `tests/unit/tars.test.js` |
| Removing the NCS job | `tests/e2e/smoke.spec.js` |
| Renaming the id `cloud-engineer-ncs` | `tests/unit/shell.test.js` |
| Removing the `tf-ecs` project | `tests/unit/apps.test.js`, `tests/e2e/apps.spec.js` |
| Deleting or renaming `sample-post.md` | `tests/e2e/shell.spec.js` |
| `DEFAULT_WALLPAPER` | `tests/unit/wallpapers.test.js` |

## Résumé data

Everything is in `data/resume.js`: `profile`, `links`, `aboutCards`, `experiences`, `projects`, `moreLabs`, `certifications`, `education`, `skillCategories`. Lists are shown in the order written.

`tests/unit/resume.test.js` checks that:

- ids and repository names are unique;
- exactly one job has `current: true`, and its `end` is `null`;
- every other job has an `end` in `YYYY-MM` form;
- every certification has `id`, `title`, `org`, and `https` URLs in `link` and `badge`.

### Changing jobs

1. On the old job, remove `current: true` and set `end` and `period`.
2. Add the new one at the top of `experiences`:

   ```js
   {
       id: "platform-engineer-example",
       title: "Platform Engineer",
       company: "Example Pte Ltd",
       location: "Singapore",
       start: "2027-01",
       end: null,
       period: "Jan 2027 – Present",
       current: true,
       highlights: ["What you did"]
   },
   ```

3. Update the text that names the old job: `profile` and `aboutCards` in the same file, the suggested questions in `lib/tars.js`, and `components/SEO/Meta.js`. The full list of hand-written text is in [ARCHITECTURE.md](ARCHITECTURE.md#résumé-data).
4. Replace the résumé PDF. If your title changed, redraw the [share image](#share-image).

The deployed TARS Worker, if you use one, caches the résumé, so its answers can lag a deployment by an hour or two.

### Résumé PDF

The simplest way is to overwrite `public/files/WinYanNaingHtut_2026.pdf`: no code changes, and saved links keep working.

To use a new file name, add the file to `public/files/`, set `links.resume` in `data/resume.js` to `./files/<name>.pdf` (keep that form), and delete the old file.

### Projects

Add to `projects` (a card with a description) or `moreLabs` (a small link). `repo` is the repository name under [gitlab.com/winyannainghtut](https://gitlab.com/winyannainghtut). A card also shows the last-updated date and languages, fetched from GitLab at build time.

### Certifications

Add to `certifications`:

```js
{
    id: "example-certification",
    title: "Example Certification",
    subtitle: "Optional second line",
    org: "Issuer",
    link: "https://www.credly.com/badges/<badge-id>",
    badge: "https://images.credly.com/images/<image-id>/image.png"
},
```

`featured: true` highlights the card and `tag` adds a small label.

To find a badge image URL that works:

1. Take the badge id from the end of its public URL, `https://www.credly.com/badges/<badge-id>`.
2. Open `https://www.credly.com/api/v1/obi/v2/badge_assertions/<badge-id>` and copy the URL in `badge`.
3. Open that URL and copy `image.id`. That is the value for `badge` in `data/resume.js`.

Keep the certification with `id: "kubestronaut"`, or change `scripts/generate-og-image.mjs`, which looks it up.

## Blog posts

Add `public/blog/posts/<slug>.md`. The file name becomes the URL, `/blog/<slug>/`, so use lowercase letters, digits and hyphens.

```markdown
---
title: Rotating certificates with EventBridge
date: 2026-12-26
excerpt: One sentence shown in the post list and link previews.
---

The post starts here.
```

- The front matter starts on the first line, one line per value.
- Without a `title` the file name is used, without an `excerpt` the first 150 characters. A post without a `date` sorts last.
- A first `# Heading` that repeats the title is dropped, because the title is already shown. Other `#` headings are shown as second-level headings.
- Highlighted code languages: `bash` (`sh`, `zsh`), `diff`, `dockerfile`, `go`, `ini` (`toml`, `conf`), `javascript` (`js`), `json`, `nginx`, `powershell`, `python`, `shell`, `sql`, `typescript` (`ts`), `xml` (`html`), `yaml` (`yml`). Other blocks, including `hcl` and `terraform`, show without colours.
- Not supported: tables, strikethrough, task lists and raw HTML (it shows as text). A bare URL does not become a link; write `[text](https://...)`.
- Put images under `public/images/` and reference them from the root, for example `/images/blog/diagram.png`. Relative paths break on `/blog/<slug>/`.

Previewing: the `/blog/` pages pick up changes as you reload. For the desktop Blog app, run `npm run generate` and reload.

## Wallpapers

1. Add the image to `public/images/wallpapers/`, for example `wall-9.webp`.
2. Add one entry to `WALLPAPERS` in `lib/wallpapers.js`. `label` describes the picture; screen readers read it in Settings.

   ```js
   'wall-9': { url: './images/wallpapers/wall-9.webp', label: 'what the picture shows' },
   ```

`DEFAULT_WALLPAPER` in the same file is what first-time visitors see. Visitors' choices are stored by name, so a renamed or removed wallpaper falls back to the default.

## Share image

`public/images/og.png` is the 1200x630 picture shown when a link to the site is shared. It is drawn from your name, title, location, years of experience, the Kubestronaut certification and `public/images/logos/bitmoji.png`.

```bash
npm run generate:og
```

It needs Chrome, or Playwright's Chromium (`npx playwright install chromium`), and fails if the image is over 300 KB. Commit the new PNG. Social sites cache previews; [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/) refreshes LinkedIn's.
