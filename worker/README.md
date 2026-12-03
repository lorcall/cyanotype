# cyanotype-sync

A ~60-line Cloudflare Worker that lets the feed carry your weights, saved
items and seen list between devices. It stores one JSON blob per sync key in
Workers KV and does nothing else — the merge logic lives in the page.

## Deploy

```sh
cd worker
npx wrangler kv namespace create FEED     # older wrangler: kv:namespace create
```

Paste the `id` it prints into `wrangler.toml`, then:

```sh
npx wrangler deploy
```

It prints a URL like `https://cyanotype-sync.<you>.workers.dev`. Open the feed,
go to **Tune → Sync across devices**, paste that URL and press **Connect**. It
generates a sync key and shows it. On your second device, paste the same URL
*and* that key.

## API

| | |
|---|---|
| `GET /s/<key>` | `{ rev, data }` — `rev: 0, data: null` when empty |
| `PUT /s/<key>` | body `{ rev, data }` → `{ rev }`, or `409` with the current blob if your `rev` is behind |

The key is the only credential, so it must be long and random — the page
generates 32 hex characters from `crypto.getRandomValues`. Anyone with the key
can read and write that blob, so treat it like a password.

## Cost

Free tier covers 100,000 Worker requests and 100,000 KV reads a day, against
roughly a dozen requests per device per session.
