# Johnny Wharton personal website

This is a static website hosted on GitHub Pages.

- Site: https://www.wharton.nz/
- GitHub Pages fallback: https://johnnyjw.github.io/
- Blog authoring tool: local-only `blog-editor.html` (not tracked or deployed)
- Blog data: `blog-posts.json`

The `www` DNS record should be a CNAME pointing to `johnnyjw.github.io`. The apex domain is not required for this setup.

## Publishing a blog post

On this machine, open `blog-editor.html`, import the current `blog-posts.json`, add or remove posts, and download the updated file. Replace the repository's `blog-posts.json` with the download and push the change to `main`. The editor itself is ignored by Git and is not included in the deployed site.

## Deployment

Every push to `main` runs `.github/workflows/pages.yml` and deploys the repository root to GitHub Pages.
