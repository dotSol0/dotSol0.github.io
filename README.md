# Personal website

Shashank Madhu's portfolio, built from the "MHacks 2026 prototypes design board" Figma file (Page 2), with a built-in editor for changing content and theme without touching code.

## Running it

```sh
npm install
npm run dev
```

- The site is at http://localhost:3000.
- The editor is at http://localhost:3000/admin.

## How it fits together

| Path | What it is |
| --- | --- |
| `data/content.json` | All content: site settings, theme, sections and their cards. The editor writes this file. |
| `data/uploads/` | Photos uploaded in the editor, served at `/uploads/…`. Commit them so they get published. |
| `public/design/` | Images and drawings exported from the Figma design. |
| `src/lib/schema.ts` | The content model, validated on every save. |
| `src/lib/store.ts` | The only code that reads or writes content; swap it out to move to a database. |
| `src/lib/auth.ts` | The only place that decides who can edit. |
| `src/components/site/` | The public site's components. The editor's live preview reuses them. |
| `src/components/admin/` | The editor. |

### Content model

- **Sections** are the categories on the page: Experience, Projects, Play, Inquiries, and any you add. Each has a **layout**:
  - Experience timeline
  - Project grid
  - Contact links
  - Play surface
- **Cards** live in sections. A card has a name, a role or tag line, a photo, years, a summary and description, features, a timeline, an **updates** log, links and tags.
- Experience, project and play cards each get a page at `/<section>/<card>`.

### The editor

- **New card** opens the component creator: pick a category, give the card a name, and start blank or from a copy of an existing card.
- **+ Section** adds a new category with any of the four layouts.
- **Theme** has three presets plus every color (with opacity), the three typefaces (any Google Fonts family), corner radius, tile tilt, tint angle, display size and background photos.
- **Foreground layers** turns the aurora, snowfall and curved line on or off, and sets their opacity, speed, colors and more. Visitors who prefer reduced motion see them as stills.
- The live preview renders the real site components at desktop (1440) or mobile (390) width.
- Changes are drafts until you press **Save** (or ⌘S / Ctrl+S).

### Editing access

The editor and its save and upload APIs need a password. Set or change it with:

```sh
npm run set-password
```

This saves a salted hash (not the password) as `ADMIN_PASSWORD_HASH` in `.env.local`, which git ignores. Until it's set, the editor is locked everywhere. On a server, run the same command there or set that variable in the host's settings, and restart the site.

Sign-ins last 7 days; changing the password signs everyone out. In production, sign-in needs HTTPS. The checks live in `src/lib/auth.ts`.

### Publishing to GitHub Pages

GitHub Pages can't run a server, so only the public site is published. `npm run export` writes it to `out/`, without the editor or its APIs. `.github/workflows/pages.yml` does this on every push to `main` or `master`.

One-time setup: in the GitHub repo, go to Settings → Pages and set Source to **GitHub Actions**.

To update the site: run it locally, edit at `/admin`, save, then commit and push `data/`.

Route files named `*.local.ts(x)` are left out of the export, and `*.static.tsx` files are used only by it. Name any new server-only route `page.local.tsx` or `route.local.ts`.

In a public repo, everything in `data/` is public, including cards marked hidden.

### Hosting with the editor online

Content and uploads are files on disk, which suits a server or VPS (`npm run build && npm start`). Serverless hosts such as Vercel don't keep files written at runtime, so deploying there means pointing `src/lib/store.ts` and the upload route at a database and a blob store first.
