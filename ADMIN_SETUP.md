# Private portfolio editor setup

The editor is available at `/admin`. It is not linked from public navigation and is marked `noindex`, but those measures are not the security boundary: the API requires a private password session before reading or saving any content.

## One-time Vercel setup

In the Vercel project connected to `saleemshaik2005/MY-PORTFOLIO`, open **Settings → Environment Variables** and add the following for **Production**:

| Variable | Value |
| --- | --- |
| `ADMIN_PASSWORD` | A private password with at least 16 characters. Keep it in a password manager. |
| `ADMIN_SESSION_SECRET` | A random secret with at least 32 characters. Generate a new value; do not reuse the password. |
| `GITHUB_CONTENT_TOKEN` | A fine-grained GitHub token restricted to this repository with **Contents: Read and write** permission. |
| `SITE_ORIGIN` | `https://shaiksaleem.vercel.app` |

Save the variables and redeploy the production project. The editor uses the GitHub token only inside serverless functions, and its code targets only `src/data/portfolioContent.json` on the `main` branch. The token itself has repository-level Contents access, so keep it private and never add these values to source files, chat messages, or Git. Preview deployments are not configured for editor use.

After redeployment, open `https://shaiksaleem.vercel.app/admin`, sign in with `ADMIN_PASSWORD`, make an edit, and choose **Save and publish**. This creates a content-only commit on `main`; the existing GitHub-to-Vercel connection starts the deployment. The editor reports the commit hash; check Vercel’s deployment list for the build result.

## What the editor manages

Profile, projects, experience, achievements, education, coursework, certificates, reading list, skills, quick facts, and social links. It also provides a JSON backup download before edits. Resume PDF files and project images are still assets in `public/`; upload those through the repository when needed, then use the editor to set their paths.

## If you need to disable access

Remove `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, or `GITHUB_CONTENT_TOKEN` from Vercel and redeploy. Existing sessions expire after eight hours. Changing `ADMIN_SESSION_SECRET` invalidates all existing sessions.
