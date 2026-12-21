# 1st Cohort Hackathon Billboard

> Member of the 1st cohort (MSc Space Systems, ETH Zurich)? Won a Hackathon? Let's track our stack.

**Live billboard:** [k3rn3l.me/1st-cohort-hackathon-billboard](http://k3rn3l.me/1st-cohort-hackathon-billboard/)

A lovingly satirical, zero-build static web app that auto-sums our cohort's hackathon prize money from a single JSON ledger (`data/wins.json`) and deploys automatically via GitHub Pages.

## Three Modes

1. **Pixel Shrine** (default) — Cozy 16-bit orbital lab where every win spawns a clickable trophy prop (including the StarWash orbital washing machine), an ETH "What Could We Buy?" converter (Mensa menus, El Tony Mates, bQm rounds, space-grade M4 bolts), and **Flappy Astronaut** in a retro CRT monitor.
2. **Zero-G Module** — Interactive 2D rigid-body physics sandbox of our real CHF stack (flick, drag, toggle `Earth 1G` / `Moon 0.16G` / `ZERO-G`), plus **Stack the Bag → Launch the Rocket!** where you build an unstable cash tower and ignite it toward the Moon.
3. **Full Y2K** — Slide from **Humble Student** → **3rd El Tony Mate** → **Full Space Billi** with rainbow WordArt, marquee tickers, closable Win98 tabloid popups, a retro soundboard, and **Whack-a-Novelty-Check**.

## How to Add a Win (30 seconds, no cloning needed)

1. Open [`data/wins.json` in GitHub's editor](https://github.com/d33pk3rn3l/1st-cohort-hackathon-billboard/edit/main/data/wins.json).
2. Add a new object to the end of the array (don't forget the comma after the previous entry!):

```json
{
  "id": "unique-short-slug",
  "event": "Cool Space Hackathon",
  "project": "Your Project Name",
  "amount": 1000,
  "currency": "CHF",
  "date": "21.12.",
  "icon": "rocket",
  "team": ["1st Cohort"],
  "note": "Optional cheeky one-liner",
  "link": null
}
```

Available pixel icons: `rocket`, `beacon`, `satellite`, `trophy`, `washer`, `coin`, `bolt`, `planet`. (Any unknown/missing icon falls back nicely.)
Required fields: `event`, `project`, `amount` (positive number). Everything else is optional.

3. Click **Commit changes... → Create a new branch → Propose changes** and open a PR!
   - GitHub Actions automatically runs `node scripts/validate-wins.mjs` to catch typos or missing commas.
   - Merging to `main` automatically deploys to GitHub Pages.

## Local Development

No build step or `node_modules` required:

```bash
node scripts/validate-wins.mjs
python3 -m http.server 8765
```

Then open `http://localhost:8765`.
