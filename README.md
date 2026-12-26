# Win Yan Naing Htut - Portfolio

A personal portfolio that looks and works like an Ubuntu 20.04 desktop: résumé, projects, certifications and a blog, with plain pages for phones and search engines.

Live: [portfolio.winyan.dev](https://portfolio.winyan.dev) ([plain version](https://portfolio.winyan.dev/about/))

![The desktop with the About window open](docs/images/desktop.png)

## Quick start

Needs Node.js 22.12 or later (CI uses 24) and npm.

```bash
git clone https://github.com/winyannainghtut/portfolioubuntu.git
cd portfolioubuntu
npm ci
npm run dev        # http://localhost:3000
```

## Features

- Desktop with draggable, resizable windows, dock, app grid, lock screen and wallpapers. One tap opens an icon on touch screens.
- Apps: About, Blog, Terminal, Files, Ask TARS (résumé chatbot), Calc, Chrome, VS Code, Spotify, Settings and Trash.
- Pre-rendered pages at `/about/`, `/blog/` and `/blog/<slug>/`, plus an RSS feed (`/rss.xml`) and a sitemap (`/sitemap.xml`).
- Deep links: `/?app=<id>` opens an app (for example `/?app=terminal`), `/?post=<slug>` opens a blog post.
- Keyboard: `Ctrl+Alt+T` terminal, `Alt+F1` or `Super` app grid, `Ctrl+Alt+W` close window, `Enter` opens a focused icon.
- Phones open the About app full-screen.

Built with Next.js 16 (Pages Router, static export), React 19 and Tailwind CSS 3, in plain JavaScript. Hosted on GitHub Pages.

## Editing content

| To change | Edit |
|-----------|------|
| Résumé: experience, projects, certifications, education, skills | `data/resume.js` |
| Résumé PDF | `public/files/` (file name set in `data/resume.js`) |
| Blog post | `public/blog/posts/<slug>.md` |
| Wallpaper | `public/images/wallpapers/` and `lib/wallpapers.js` |

A push to `main` deploys after the checks pass. A push to any other branch only runs the checks. Some tests expect the current content, so read [docs/CONTENT.md](docs/CONTENT.md) before a larger edit.

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Generates the data files, then starts the development server |
| `npm run build` | Generates the data files, then exports the static site to `out/` |
| `npm run generate` | Writes the generated files in `public/` only |
| `npm run generate:og` | Redraws the share image, `public/images/og.png` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against `out/`. Run `npm run build` first. Uses your installed Chrome |

To look at a build, run `node tests/e2e/static-server.js` and open <http://localhost:4317>.

## Documentation

- [Architecture](docs/ARCHITECTURE.md): how the pieces fit, and how to add an app
- [Editing content](docs/CONTENT.md): recipes for the résumé, certifications, blog, wallpapers and share image
- [Deployment](docs/DEPLOYMENT.md): CI, settings, rollback and the planned domain move
- [TARS chat Worker](workers/tars/README.md): the optional AI backend

## Credits

This portfolio website is based on the Ubuntu desktop simulation template originally created by **Vivek Patel**:

- Original repository: [vivek9patel/vivek9patel.github.io](https://github.com/vivek9patel/vivek9patel.github.io)
- Original portfolio: [vivek9patel.github.io](https://vivek9patel.github.io)

Special thanks to Vivek Patel for creating this Ubuntu desktop simulation concept and making it open source for the community to use and adapt.

## License

This project is open source and available under the [MIT License](LICENSE).

## Contact

**Win Yan Naing Htut**

- LinkedIn: [linkedin.com/in/wynh](https://linkedin.com/in/wynh)
- GitLab: [gitlab.com/winyannainghtut](https://gitlab.com/winyannainghtut)
- GitHub: [github.com/winyannainghtut](https://github.com/winyannainghtut)
- Email: winyannainghtut98@gmail.com
