# Author Studio

Independent Pocket FM portfolio project for evaluating and contacting fiction authors in France, Germany and Mexico. No affiliation, platform integration or rights ownership is implied.

## Run

Open preview.html for an offline walkthrough. For development, open this directory in VS Code and run the following in its terminal with Node 22+ installed. No dependency installation is required.

    node --test
    node server.js

Visit http://127.0.0.1:49371/ in a browser. The development server serves only the client files and the research endpoint. To regenerate the standalone preview after editing the client, run `node scripts/preview.js`.

## Discovery

The landing page starts blank. Search sends the brief to Gemini once. For example, try “Find ten romantic authors from France”. The default is 10 authors, with a maximum of 25 per search. Fewer results may match public records. Do not include confidential information. This feature needs the local Node server or a deployed Cloudflare Worker with GEMINI_API_KEY set. Running tests and building the project do not generate model calls.

Gemini suggests authors, books and audio ideas from model knowledge. There is no paid Google Search grounding. Open Library and Wikidata provide matching public records, author sites and social handles when available. Records with no matching directory entry are omitted. Name matches are not identity verification. Directory information may be inaccurate or stale. Open the public sources, check the title, genre, market and author, and confirm any contact route accepts professional inquiries. Links are not endorsements. If a route is missing, expand Verify profile to look up the publisher.

Add to pipeline saves the profile and source links in this browser. In Edit research record a verified work URL, audience evidence and source, and an appropriate business channel and URL. Check sources to unlock editable introductions. Research and drafting each require a separate Gemini request. Send manually, record the outcome and schedule the next follow-up. Mark Do not contact to suppress outreach.

## Optional GitHub Desktop

Direct Worker deployment works without Git. To use GitHub Desktop, first ensure this folder is the actual checkout of the correct repository. Do not initialize a second unrelated history for an existing remote. Run npm.cmd run check-git from the repository root before committing. It checks ignored paths and reports already tracked private files. Never upload the project directory through the GitHub web uploader. Git ignore rules only apply to untracked files in Git, and can be bypassed by forced staging. Keep wrangler.jsonc, the Worker configuration, in source control. Keep .env, .dev.vars, node_modules, .wrangler, dist and local backups out. Commit and push to the configured production branch if Cloudflare Workers Builds is linked. Otherwise run npm.cmd run deploy directly. A local commit alone does not update the website.

## Gemini on localhost

Create a new project without billing at https://aistudio.google.com/api-keys and verify Free Tier status. Never use a billing-enabled project. The app cannot verify billing. Save GEMINI_API_KEY=your_key in a private .env next to server.js. Restart with node server.js. Keep .env out of Git and backups. No SDK installation is required.

Use Research with Gemini on an author profile. Review the temporary memo before saving to history. The model receives selected public facts. Older imported leads may include Wikipedia biography text. It does not browse other sites. Check sources, update fields manually, then choose Draft with Gemini. Review and apply the proposed message. The free tier may use submitted data to improve Google products. Keep all profile fields public. No messages, activity notes or credentials are included in the prompt.

The app uses Gemini 3.5 Flash-Lite, one request per action. No paid fallback, search grounding or automatic retry. Standalone previews and GitHub Pages cannot perform Gemini discovery. Quotas and eligibility depend on Google. See https://ai.google.dev/gemini-api/docs/pricing.


## Implementation

- src/core.js contains filtering, ranking, normalization, stage rules and draft templates.
- src/app.js renders the UI and manages local state. src/seed.js holds the sourced sample records.
- server.js accepts same-origin requests on loopback. scripts/research.js owns the provider integration.
- The test suite exercises the domain logic and a simulated provider response. Tests incur no charges.

This is a single-user prototype. Each browser origin has separate unencrypted local storage. GitHub Pages projects under one hostname share an origin. Use the hosted demo with public sample data only. Back up private work securely. No social account access, automatic messaging, background jobs or shared database. Do not expose the development server publicly.

## Share a Gemini-enabled Cloudflare demo

Use a dedicated Cloudflare Workers Free project and a free-tier Gemini key with billing off. Confirm author-studio is an unused Worker name on your account before deploying. Change name in wrangler.jsonc if needed. The Node server is only for local use.

From the project folder run these commands in PowerShell. Run npm.cmd ci first on a fresh clone.

    npx.cmd wrangler login
    npm.cmd run deploy
    npm.cmd run secret

Login opens Cloudflare in your browser. Complete the workers.dev subdomain setup if prompted. Deploy publishes the client and Worker under the same URL. Skip the secret command if your existing Worker already has its key configured. The secret command reads GEMINI_API_KEY from the local .env and pipes only its value to Cloudflare as a secret. Run it again after key rotation. Avoid committing .env or sharing it. The browser receives no key. Share the workers.dev link after testing an author in a private window. Your PC can be off.

Only the five allowlisted client files go into dist. The Worker has no database. Each visitor has separate local browser state. Public access can consume your Gemini quota. Cloudflare's approximate limits are 4 requests per minute per IP and 12 per minute across visitors at each Cloudflare location. This is not a global cap or authentication. To disable AI, remove GEMINI_API_KEY under Worker settings. Keep both accounts on free plans.
