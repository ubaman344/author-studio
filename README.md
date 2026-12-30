# Author Studio

Independent Pocket FM portfolio project for evaluating and contacting fiction authors in France, Germany and Mexico. No affiliation, platform integration or rights ownership is implied.

## Run

Open preview.html for an offline walkthrough. For development, open this directory in VS Code and run the following in its terminal with Node 22+ installed. No dependency installation is required.

    node --test
    node server.js

Visit http://127.0.0.1:49371/ in a browser. The development server serves only the client files and the research endpoint. To regenerate the standalone preview after editing the client, run `node scripts/preview.js`.

## Walkthrough

1. In Discover, choose **Try France brief**. The example asks for up to 100 writers. Only the French sample has dated publication evidence. Clear the query to see all three samples. The saved search uses English keywords, inclusive genres, a market and an optional count. Review the displayed filters because it ignores unsupported words and negation.
2. Open a profile. Compare the work, publication and readership links with the summary. The featured work and latest known release can be different books.
3. Check that the person is active in the target market, that the cited accomplishment applies to them and that the selected language is appropriate. Correct errors in Edit research.
4. Inspect the contact page for its purpose. Use public business routes. A publisher or agency can provide a referral without holding audio rights.
5. Compare the fit evidence scores. Readership with source earns 30, a dated release within 730 days earns 20, a sourced work with audio rationale and hook earns 30 and a primary contact earns 20. The score measures completeness of evidence. It does not predict response rates or measure sales volume.
6. The profile prefers an explicit collaboration channel, then a literary agent, publisher, professional social account or referral. Override by editing the available routes.
7. Confirm the sources to unlock a localized introduction. The template uses a researched observation in French, German or Spanish. Check tone, recipient and signature before copying. No messages are sent.
8. Record manual invitations, connections, replies and meetings. Add notes and a follow-up date. Follow-ups lists scheduled work in date order. Reminders are in-app only.
9. Mark onboarding after it happens externally. Onboarding clears scheduled follow-up. Do not contact suppresses drafts and future activity on the record.

## Free discovery

Click Free Wikipedia search. No key, account or billing is needed. English Wikipedia returns living novelist candidates by market category and supported genre keywords. A broader novelist fallback may appear when genre results are empty. These are candidates only. Check their articles and professional pages manually. Add candidates to Pipeline, then edit research. Source links are kept in activity history. Localized drafts use templates and your own observations. 

## Gemini on localhost

Create a new project without billing at https://aistudio.google.com/api-keys and verify Free Tier status. Never use a billing-enabled project. The app cannot verify billing. Save GEMINI_API_KEY=your_key in a private .env next to server.js. Restart with node server.js. Keep .env out of Git and backups. No SDK installation is required.

Use Research with Gemini on an author profile. Review the temporary memo before saving to history. The model receives selected public facts and up to 7,000 characters of a linked Wikipedia article for discovered authors. It does not browse other sites. Check sources, update fields manually, then choose Draft with Gemini. Review and apply the proposed message. The free tier may use submitted data to improve Google products. Keep all profile fields public. No messages, activity notes or credentials are included in the prompt.

The app uses Gemini 3.5 Flash-Lite, one request per action. No paid fallback, search grounding or automatic retry. The standalone and GitHub Pages versions use Wikipedia and templates only. Quotas and eligibility depend on Google. See https://ai.google.dev/gemini-api/docs/pricing.


## Publish with GitHub Pages

Create an empty GitHub repository. Open the extracted author-studio folder itself in VS Code. Initialize Git, review staged files, commit, and publish the repository using Source Control. Keep index.html at repository root. Never include backups or credentials.

In Settings → Pages select Deploy from a branch, main and /(root), then save. After deployment use the URL GitHub displays. [Publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

Pages serves the client only. It supports saved search, manual research links, review, drafting and pipeline management. Free Wikipedia search also works on Pages with an internet connection. Remove untouched samples before a fresh restore. Duplicate names are skipped except that a suppression wins. Use trusted backups only.

## Implementation

- src/core.js contains filtering, ranking, normalization, stage rules and draft templates.
- src/app.js renders the UI and manages local state. src/seed.js holds the sourced sample records.
- server.js accepts same-origin requests on loopback. scripts/research.js owns the provider integration.
- test/studio.test.js exercises the domain logic and a simulated provider response. Tests incur no charges.

This is a single-user prototype. Each browser origin has separate unencrypted local storage. GitHub Pages projects under one hostname share an origin. Use the hosted demo with public sample data only. Back up private work securely. No social account access, automatic messaging, background jobs or shared database. Do not expose the development server publicly.

## Share a Gemini-enabled Cloudflare demo

Use a dedicated Cloudflare Workers Free project and a free-tier Gemini key with billing off. Confirm author-studio is an unused Worker name on your account before deploying. Change name in wrangler.jsonc if needed. The Node server is only for local use.

From the project folder run these commands in PowerShell. Run npm.cmd ci first on a fresh clone.

    npx.cmd wrangler login
    npm.cmd run deploy
    npm.cmd run secret

Login opens Cloudflare in your browser. Complete the workers.dev subdomain setup if prompted. Deploy publishes the client and Worker under the same URL. The secret command reads GEMINI_API_KEY from the local .env and pipes only its value to Cloudflare as a secret. Run it again after key rotation. Avoid committing .env or sharing it. The browser receives no key. Share the workers.dev link after testing an author in a private window. Your PC can be off.

Only the five allowlisted client files go into dist. The Worker has no database. Each visitor has separate local browser state. Public access can consume your Gemini quota. Cloudflare's approximate limits are 4 requests per minute per IP and 12 per minute across visitors at each Cloudflare location. This is not a global cap or authentication. To disable AI, remove GEMINI_API_KEY under Worker settings. Keep both accounts on free plans.
