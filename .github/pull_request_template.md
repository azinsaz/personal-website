## What and why

<!-- One or two lines. -->

## Checklist

- [ ] `npm run build`, `npm run probe:local` and `npm run test:publish` green (CI runs all three)
- [ ] After merge and deploy: `node scripts/probe.ts https://alizinsaz.com`

## New post (delete if not a post)

Before merge:

- [ ] Frontmatter reviewed: `status: published`, `reviewed_by`, `reviewed_at`, `ai_assistance`; `date` is the publish day (not the day the draft began) and not in the future
- [ ] Employer cleared: `employer_cleared: true` if it mentions Rescale (and nothing confidential)
- [ ] Related links: at least 2 `related` + `sims` in total, slugs resolve
- [ ] Added the path to `scripts/published-urls.txt` (required): the one deliberate hand edit per post, the slug-immutability contract

Distribution, in order, after the deploy is live:

- [ ] Site live and RSS (`/feed.xml`) shows it; send the newsletter if one exists
- [ ] LinkedIn post with the link
- [ ] X thread with the link in the last post
- [ ] Hacker News: only sims or a real Show HN; sparingly, never for every post
- [ ] Reddit: only communities whose rules allow it; follow each one's self-promotion rules
- [ ] About 1 week later: syndicate to dev.to with `canonical_url` set to the alizinsaz.com post
