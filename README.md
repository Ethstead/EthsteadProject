<p align="center"><img src="brand/x-banner.png" alt="Ethstead: Correct it, it learns. A painted country house among green hills"></p>

<h1 align="center">Ethstead</h1>

<p align="center"><b>A small AI that lives in your browser. It gets things wrong, you correct it, it learns.</b></p>

<p align="center">
  <a href="https://x.com/Ethstead"><img src="https://img.shields.io/badge/X-@Ethstead-253326?style=flat-square&logo=x&logoColor=white" alt="Ethstead on X"></a>
  <img src="https://img.shields.io/badge/runs_on-WebGPU_and_WebGL-5c5f49?style=flat-square" alt="Runs on WebGPU and WebGL">
  <img src="https://img.shields.io/badge/account-not_needed-5c5f49?style=flat-square" alt="No account needed">
  <img src="https://img.shields.io/badge/React_19-TypeScript-5c5f49?style=flat-square&logo=react&logoColor=white" alt="React 19 and TypeScript">
</p>

<p align="center">
  <a href="#how-it-works">How it works</a> &nbsp;|&nbsp;
  <a href="#what-is-inside">What is inside</a> &nbsp;|&nbsp;
  <a href="#run-it">Run it</a> &nbsp;|&nbsp;
  <a href="#privacy-and-safety">Privacy</a> &nbsp;|&nbsp;
  <a href="docs/setup.md">Setup and reference</a>
</p>

<img src="docs/img/home.jpg" alt="The home page, with a lesson playing in a window on a painted sky">

A real language model runs **and trains** inside a browser tab. Ask it something, fix the answer when it is wrong, and a short training run puts your correction into the model itself. It is not a saved prompt: ask again in an empty chat and it still knows.

## How it works

```mermaid
flowchart LR
  A[Ask] --> B[It answers wrong]
  B --> C[Write the right answer]
  C --> D[Train in the tab]
  D --> E[Ask again: it knows]
  E --> F[Save it as a GGUF file]
```

1. **Ask.** The browser downloads a small open model once (SmolLM2 135M, 145 MB) and runs it on your graphics card.
2. **Correct.** Type the answer you wanted.
3. **Teach.** LoRA training runs in a worker, so the page stays usable.
4. **Keep.** Save the taught model as a GGUF file with your lessons inside, and open it in other local AI apps.

## What is inside

<table>
  <tr>
    <td width="33%"><img src="docs/img/chat.jpg" alt="The chat page"><br><b>Chat</b><br>Ask, correct, teach, and go back to an earlier version.</td>
    <td width="33%"><img src="docs/img/learn.jpg" alt="The course page"><br><b>Course</b><br>Seven short chapters on how a model works, with real numbers.</td>
    <td width="33%"><img src="docs/img/make.jpg" alt="An orange cat with sunglasses in the 3D maker"><br><b>Make in 3D</b><br>One sentence becomes a 3D scene you can save.</td>
  </tr>
</table>

| Also here | What it does |
| --- | --- |
| Teach Me | Teach a tiny AI in 30 seconds by sorting messages |
| Two in a room | The downloaded model and your taught one talk to each other |
| Token check | Reads a token contract from public explorers |
| Pons | New tokens on the Pons launchpad on Robinhood Chain |
| Dashboard | What your model has learned, and what a public address holds |
| Terminal | The same tools as typed commands |

## Run it

You need Node 22.18 or newer.

```bash
git clone https://github.com/Ethstead/EthsteadProject.git
cd EthsteadProject
npm install
npm run dev
```

Then open http://localhost:5178. No key is needed for the AI.

| Command | What it does |
| --- | --- |
| `npm test` | Runs the tests |
| `npm run build` | Builds the site into `dist` |
| `npm start` | Serves the build and the functions in `api/` on http://127.0.0.1:5180 |

Keys, hosting and a map of the code are in [Setup and reference](docs/setup.md). There is a [VPS guide in Indonesian](docs/vps.md).

## Built with

| Part | Made with |
| --- | --- |
| Engine | Our own GGUF reader and writer, tokenizer, transformer and LoRA training, on TensorFlow.js |
| Site | React, TypeScript, Vite, GSAP, three.js |
| Chain data | viem, public Blockscout explorers, the Pons contracts |
| Paintings | ComfyUI, with the scripts in `art/paint` |

## Privacy and safety

- Chats, corrections and training stay on your computer.
- The wallet button reads a public address. The code in `src/wallet` cannot sign or pay, and it turns away anything that looks like a private key or a recovery phrase.
- If you press Ask Claude on a token's page, that token's public facts are sent to Anthropic's API.

## What it is not

It is small. It states wrong things with confidence, and one lesson can spill into similar questions: teach it your cat's name and it may give your dog the same one. That is why you can correct it, and why you should not trust it with anything important. Nothing here is financial advice.

## Credits

[SmolLM2](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) by Hugging Face (Apache 2.0) is the default model, downloaded by the visitor's browser. `public/words.json` is its word list. The game uses `Xenova/e5-small-v2` for new messages.
