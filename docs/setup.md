# Setup and reference

Everything for running, changing and publishing the site. The short version is in the [README](../README.md).

## Run it

```bash
npm install
npm run dev      # http://localhost:5178
npm test         # MODEL_GGUF=/path/to/SmolLM2-135M-Instruct-Q8_0.gguf adds the checks on a real model
npm run build
npm start        # http://127.0.0.1:5180, serves the build and the functions in api/
```

`npm run dev` and `npm start` both run the functions in `api/`, so nothing needs Vercel. `npm start` needs Node 22.18 or newer. To switch on the admin page, copy `.env.example` to `.env` and set `ADMIN_PASSWORD`. By default the server answers on this computer only. Set `HOST` and `PORT` to change that.

## Put it online

On your own server: [vps.md](vps.md) (in Indonesian). On Vercel:

1. `npx vercel login`, then `npx vercel link` in this folder.
2. `npx vercel` makes a preview at a private address. Look at it first.
3. `npx vercel --prod` puts it on the real address.

`.vercelignore` keeps `.env`, the art sources and the tests out of the upload. The picture in link previews follows the main domain of the Vercel project. On another host, set `SITE_URL` before `npm run build`.

## Server settings

No API key is needed. The one secret is the admin password. On your own machine it lives in `.env`, on Vercel in its settings, never in this repository. No private key or recovery phrase is used anywhere.

| Name | For | Set with |
| --- | --- | --- |
| `ADMIN_PASSWORD` | The admin page, 20 characters or more | `npx vercel env add ADMIN_PASSWORD production` |

## The contract address

Open `/admin`, sign in with `ADMIN_PASSWORD`, paste the address and check it. The site reads the token's name from X Layer before you publish. On your own machine the address is kept in `data/contract.json`. Vercel has no disk that lasts: connect an Upstash Redis database to the project under Storage first, which sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` by itself.

## Changing the name

The name is written once, in `brand.json`. Change it there and build again: the logo, titles, texts, file names and the installed app all follow. The pictures and the link preview carry no name. Only the heading of this file has to be changed by hand.

## Where things are

| Path | What is in it |
| --- | --- |
| `src/engine` | GGUF reader and writer, BPE tokenizer, Llama-style transformer with LoRA training on TensorFlow.js (WebGPU, WebGL) |
| `src/pages` | One file per page |
| `src/art` | Finished paintings. Made by the scripts in `art/paint` |
| `art/paint` | How the paintings are made, in ComfyUI. See below |
| `src/ascii` | three.js scenes drawn as characters |
| `src/game` | The 30-second game. `npm run embed` rebuilds its vectors |
| `src/learn` | Numbers for the course. `npm run course` reads them from the model (needs `MODEL_GGUF`) |
| `src/make` | Sentence reader, 3D objects and the laser-cutter box |
| `src/chain` | X Layer: its public nodes and explorer |
| `src/check` | Token reader: X Layer from the chain, GeckoTerminal and Sourcify, the other networks from Blockscout |
| `src/wallet` | Public address from a browser wallet (EIP-6963), WalletConnect, or typed in |
| `src/term` | The terminal's commands |
| `src/ui` | Header, charts, page transitions |
| `brand.json` | The name of the project. See below |
| `src/config.ts` | Links. Empty links are not shown |
| `api` | `site.ts`: the published contract address. `admin.ts`: sets it |
| `server.mjs` | `npm start`: the site and its functions on one port |
| `dev/bench.html` | Runs a lesson, then asks questions that were never trained on, to see whether it leaked |

## Making the art again

You need a running ComfyUI at `127.0.0.1:8188` and Python. The finished files are in the repository, so this is only for changing them.

```bash
python art/paint/scenery.py       # paints what is missing in art/textures/raw
node art/paint/paintings.mjs      # small files for the web
node art/paint/icons.mjs          # icons from art/paint/tile.svg
```
