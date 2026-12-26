# Deployment

The site is static files on GitHub Pages, published by GitHub Actions.

## How a deploy works

`.github/workflows/nextjs.yml` runs on every push to any branch. You can also start it under **Actions → Build, test and deploy → Run workflow**.

| Job | Does | Runs for |
|-----|------|----------|
| `check` | Lint and unit tests | Every branch |
| `build` | Static export to `out/` | Every branch |
| `e2e` | Browser tests against that `out/` | Every branch |
| `deploy` | Publishes to GitHub Pages | `main` only, after the other three pass |

- A branch push cannot deploy: the `deploy` job runs only for `main`, and the `github-pages` environment only accepts `main`.
- A newer push cancels the older run of the same branch. On `main` a run is never cancelled mid-way, though a queued run can be replaced by a newer one.
- When browser tests fail, the run has a `playwright-report` artifact for 7 days. Download it and run `npx playwright show-report <folder>/playwright-report`.
- The custom domain is set under **Settings → Pages**. There is no `CNAME` file; GitHub ignores one for Actions deployments.
- The browser tests expect the site at the root of a domain. If the custom domain is cleared, `main` builds for `/portfolioubuntu/`, the tests fail and nothing deploys.

## Repository variables (optional)

**Settings → Secrets and variables → Actions → Variables**:

| Variable | Effect |
|----------|--------|
| `NEXT_PUBLIC_GA_TRACKING_ID` | Google Analytics 4 measurement ID. No analytics when unset |
| `NEXT_PUBLIC_TARS_API_URL` | URL of the TARS Worker. TARS answers offline when unset |

Both are compiled into the public JavaScript, so never put a secret in them. A change takes effect at the next build of `main`. Locally, put the same names in `.env.local`.

## TARS Worker

The optional AI backend is deployed by hand and separately from the site. See [workers/tars/README.md](../workers/tars/README.md).

## Rolling back

**Revert and push** (keeps `main` matching the live site):

```bash
git revert <commit>        # for a merge commit: git revert -m 1 <commit>
git push origin main
```

**Or re-run an older deployment:** under **Actions**, open an earlier successful run of `main` and choose **Re-run all jobs**. This rebuilds that commit, and is possible for 30 days after the run. `main` still has the newer code, so the next push deploys it again.

## Moving to ubuntu.winyan.dev

**Status: planned. None of this has been done.**

What was true on 2026-12-26:

- The Pages custom domain is `portfolio.winyan.dev`. **Enforce HTTPS** is off, and GitHub holds no certificate for the domain.
- DNS is at Cloudflare and the `portfolio` record is proxied. Visitors get Cloudflare's certificate, and Cloudflare redirects HTTP to HTTPS.
- `winyan.dev` is verified for the GitHub account, which also protects `ubuntu.winyan.dev` from being claimed by someone else.
- `.dev` domains are HSTS preloaded: browsers only use HTTPS and do not let anyone click past a certificate error.

A Pages site has **one** custom domain. After the change GitHub no longer serves `portfolio.winyan.dev`; the redirect in step 6 keeps old links working.

Expect both addresses to be unavailable between steps 4 and 6, while GitHub issues the certificate. That is usually minutes but can be up to an hour, so pick a quiet time.

### 1. Prepare a branch (no effect on the live site)

- In `lib/site.js`, set `SITE_URL` to `https://ubuntu.winyan.dev`. This is the only code edit. It updates canonical URLs, social tags, JSON-LD, the RSS feed (including item ids), the sitemap, `robots.txt`, the TARS context, the Contact section and the Terminal's `neofetch` and `resume.txt`.
- Update the links in `README.md`.
- Leave `workers/tars/wrangler.toml` for steps 2 and 8.
- Replace the [résumé PDF](CONTENT.md#résumé-pdf), which prints the old address.

Check: push the branch and CI passes without deploying. After `npm run build`, `grep -rl "portfolio.winyan.dev" out` prints nothing. Open the new PDF to confirm its address, because `grep` can miss text inside a PDF.

### 2. Let the Worker accept both addresses (only if TARS uses it)

Skip this if `NEXT_PUBLIC_TARS_API_URL` is not set (it was not on 2026-12-26). In `workers/tars/wrangler.toml`, leave `SITE_URL` as it is and set:

```toml
ALLOWED_ORIGINS = "https://ubuntu.winyan.dev,https://portfolio.winyan.dev,http://localhost:3000"
```

Then run `npx wrangler deploy` in `workers/tars`.

Check: TARS still answers on the current site.

### 3. Add the DNS record

In Cloudflare, add to `winyan.dev`: type `CNAME`, name `ubuntu`, target `winyannainghtut.github.io`, proxy status **DNS only**. GitHub generally advises setting the domain in GitHub first; the verified domain makes this order safe, so confirm it still shows as verified under your account's **Settings → Pages**.

Also create the redirect rule from step 6 now and choose **Save as Draft**.

Check: `nslookup -type=CNAME ubuntu.winyan.dev` shows `winyannainghtut.github.io`. The live site is unaffected.

### 4. Change the custom domain

In the repository, **Settings → Pages → Custom domain**: replace the value with `ubuntu.winyan.dev` and **Save**. Do not clear it and leave it empty.

Check: the settings page reports a successful DNS check.

### 5. Wait for the certificate, then enforce HTTPS

Check: `curl -sI https://ubuntu.winyan.dev/` returns `200`. Until the certificate is issued it fails with a certificate error.

- Still failing after a while: click **Remove**, type the domain again and **Save**. That restarts certificate issuance.
- A `404` rather than a certificate error: run the workflow on `main` to publish again.
- `winyan.dev` has no CAA records today. If you add any, one must allow `letsencrypt.org`.

Then tick **Enforce HTTPS**. The option can take up to 24 hours to appear; carry on with the next steps meanwhile.

Check: `curl -sI http://ubuntu.winyan.dev/` returns `301` to `https://`.

### 6. Redirect the old address

Keep the `portfolio` DNS record, still proxied: redirect rules only act on proxied traffic. In Cloudflare, **Rules → Overview → Create rule → Redirect Rule** (or deploy your draft):

| Setting | Value |
|---------|-------|
| Wildcard pattern, request URL | `http*://portfolio.winyan.dev/*` |
| Target URL | `https://ubuntu.winyan.dev/${2}` |
| Status code | `302` while testing, then `301` |
| Preserve query string | On |

Check: `curl -sI "https://portfolio.winyan.dev/blog/sample-post/?x=1"` shows `location: https://ubuntu.winyan.dev/blog/sample-post/?x=1`. Then change the status to `301`, which browsers cache.

### 7. Merge the branch into `main`

Check: the run passes and deploys, and `curl -s https://ubuntu.winyan.dev/sitemap.xml` lists only new addresses.

### 8. Point the Worker at the new address (only if in use)

Set `SITE_URL` to `https://ubuntu.winyan.dev`, remove the old address from `ALLOWED_ORIGINS`, and run `npx wrangler deploy`.

Check: TARS answers on the new site without saying it is falling back to offline answers.

If the site does not use the Worker, still change those two values in the file so a later deployment is right; there is nothing to deploy.

### 9. Outside the repository

- [Google Search Console](https://search.google.com/search-console): add `https://ubuntu.winyan.dev/` as a property and submit `https://ubuntu.winyan.dev/sitemap.xml`. Then use **Change of Address** on the property for the old address (add `https://portfolio.winyan.dev/` if you have none). It needs both verified in one account and the `301` in place.
- LinkedIn: update the website link on your profile, and run [Post Inspector](https://www.linkedin.com/post-inspector/) on the new address to refresh link previews.
- Update anywhere else that prints the old address, such as CV copies and profile pages.

Check: Search Console reads the sitemap, and Post Inspector shows the new address.

Keep the redirect for at least 180 days. Returning visitors lose their saved wallpaper and desktop folders, because browser storage belongs to one domain. Feed readers may show old posts as new.

### Undoing the move

Disable the redirect rule, set the custom domain back to `portfolio.winyan.dev`, and revert the merge. Browsers that already cached a `301` keep redirecting for a while, which is why step 6 starts with `302`.

### Variation: keep the Cloudflare proxy

Making the `ubuntu` record **Proxied**, like `portfolio` today, avoids the certificate wait: Cloudflare's certificate serves visitors at once, so you can deploy the redirect straight after step 4. The cost is that GitHub cannot issue its own certificate, so **Enforce HTTPS** stays unavailable, as it is now.

## Enforce HTTPS on the current address

This is separate from the move. Visitors are already redirected to HTTPS by Cloudflare. GitHub's own setting is off, and it holds no certificate for the domain, which is expected while the record is proxied. To turn it on:

1. Set the `portfolio` record to **DNS only**.
2. Under **Settings → Pages**, remove the custom domain and add `portfolio.winyan.dev` again straight away.
3. Wait for the certificate, then tick **Enforce HTTPS**.

Browsers show a certificate error from step 1 until the certificate arrives, so if you are about to move, do it on the new address (steps 3 to 5 above) and skip this. If you switch the proxy on again later, GitHub may be unable to renew the certificate.
