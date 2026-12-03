# Cyanotype

A scrolling feed that teaches you something. Same ergonomics as a social feed —
full-screen cards, snap scrolling, infinite refill — but the content is open
reference material and the ranking is yours to steer.

**Live:** https://lorcall.github.io/cyanotype/

## How it works

One self-contained `index.html`. No build step, no backend, no account.
Everything you like, save or skip lives in `localStorage` in your own browser.

### Sources

| Card | Source | Notes |
|---|---|---|
| Article | Wikipedia Action API (`generator=search`) | Steered by a curated keyword bank per topic |
| On this day | Wikipedia REST `feed/onthisday` | Today's date |
| Question | Open Trivia DB | Batched — the API allows 1 request per IP per 5s |
| Oddity | uselessfacts.jsph.pl | Short palate cleanser |
| Note to self | Written locally, bundled in the file | So the encouragement can't go down with an API |

All of these send CORS headers, which is why this can stay a pure static page
with no proxy.

### Ranking

Each card carries tags. **More like this** / **Less like this** move a weight per
tag and per card type. Selection is weighted-random with a deliberate ~20%
uniform slot, so a disliked topic drops to roughly 8% of the mix but never
reaches zero — the feed can still surprise you. **Why this** on any card shows
what pulled it in.

## Running it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

## Deploying

Any static host works.

- **GitHub Pages** — Settings → Pages → deploy from `main` / root.
- **Cloudflare Pages** — connect this repo, no build command, output directory `/`.
- **Netlify** — drag the folder onto netlify.com/drop.

On iOS, open the hosted URL and use **Add to Home Screen**; the meta tags are set
so it launches full-screen.

## Adding RSS later

Most blogs don't send CORS headers, so arbitrary feeds need a small proxy.
A Cloudflare Worker that fetches the feed and re-serves it with
`Access-Control-Allow-Origin: *` is enough, and stays inside the free tier.

## Attribution

Article text and quiz questions come from
[Wikipedia](https://en.wikipedia.org) and the
[Open Trivia Database](https://opentdb.com), both licensed
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Every card
names its source and links back to it.
