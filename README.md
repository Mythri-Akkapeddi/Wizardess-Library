# The Wizardess’s Library

An Astro-based personal portfolio presented as a moonlit library. It brings together education, research, experience, projects, skills and interests.

Visitors can explore through a conventional section index, an interactive book reader and search, with optional guidance from Archie, the library’s dinosaur scholar.

## Local development

Install a Node.js version supported by the installed Astro version and npm. From the project directory, run:


```sh
npm ci
npm run dev
```

Open the local address printed by Astro. To produce and inspect a static build:

```sh
npm run build
npm run preview
```

If `npm ci` reports a lockfile mismatch, run `npm install`, review and commit the updated `package-lock.json`, then retry `npm ci`. Static pages are emitted into `dist/`. The lightweight `check:project` command checks referenced local image/font assets and a few known placeholders; it does not replace a full content or accessibility review.

## Content

Markdown entries live in `src/content/projects`, `research`, `experience` and `sections`. Their frontmatter is validated by `src/content.config.ts`. Project, research and experience files generate both listings and detail routes. A project’s `volume` chooses its project book. An optional `tags` array powers search suggestions; tags are included in the public search index.

`src/data/profile.ts` contains the homepage identity and `src/data/contact.ts` controls contact links. Add a public PDF at `public/cv.pdf` to enable the CV link. The book-reader can use horizontal rules (`---` in the Markdown body) as deliberate page breaks. `src/data/book-settings.js` controls index page sizes. `src/data/archie-copy.js` holds Archie’s tour text.

## Accessibility

The site includes standard links and server-rendered pages, keyboard-operable controls, reduced-motion styling and mobile layouts. The enhanced reader and guide require JavaScript; direct pages remain available without it. Real-device, keyboard, screen-reader, zoom and contrast checks should be completed before publication.

## Attribution and rights

See `docs/asset_ledger.md` and `public/fonts/DejaVu-LICENSE.txt` for artwork and font notes. The project’s own rights notice is in `LICENSE`; third-party dependencies and assets retain their individual licenses.
