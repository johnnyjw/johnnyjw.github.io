# Johnny Wharton personal website

This is a static website hosted on GitHub Pages.

- Site: https://johnnyjw.github.io/
- Blog authoring tool: open `blog-editor.html`
- Blog data: `blog-posts.json`

## Publishing a blog post

In the blog editor, import the current `blog-posts.json`, add or remove posts, and download the updated file. Replace the repository's `blog-posts.json` with the download and push the change to `main`. GitHub Actions will publish the updated site.

## Deployment

Every push to `main` runs `.github/workflows/pages.yml` and deploys the repository root to GitHub Pages.
