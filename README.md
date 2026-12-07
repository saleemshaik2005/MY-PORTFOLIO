# Shaik Saleem — Portfolio

Personal portfolio built with Astro and Tailwind CSS. The public site is static, with a small Vercel serverless API used only by the private `/admin` content editor.

## Local development

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; preview it using `npm run preview`.

## Update portfolio content

Use the private editor at `/admin` after completing the one-time Vercel setup in [ADMIN_SETUP.md](./ADMIN_SETUP.md). It manages the profile, projects, achievements, internship, coursework, certificates, reading list, skills, quick facts, and social links. Saving commits only `src/data/portfolioContent.json` to `main`, which triggers the connected Vercel deployment.

The editor cannot upload image or resume files. Add those assets to `public/` through GitHub, then set their paths in the editor. A JSON backup download is available in the editor.

## Project structure

- `src/data/portfolioContent.json` — portfolio content
- `src/components/` — public page sections
- `src/pages/admin.astro` — private editor interface
- `api/admin/` — password and content API routes
- `server/admin-auth.js` — signed session and input validation
- `public/` — images, resume, and other static assets

## Deployment

The repository is connected to Vercel. Commits pushed to `main` trigger a production build. Configure the four environment variables described in [ADMIN_SETUP.md](./ADMIN_SETUP.md) before using `/admin`; without those values, editing stays unavailable.
