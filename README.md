<div align="center">

# 🎮 Tic-Tac-Toe

**A polished, modern Tic-Tac-Toe game with an unbeatable AI opponent.**

Built with React 19, TypeScript, Vite 7 and Tailwind CSS 4.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

<!-- Replace with your actual username/repo after publishing -->
**[Play it live](https://manavsolanki344-gif.github.io/tic-tac-toe-with-ai-opponent/)**

<!-- Add a screenshot: create a `docs/` folder, save `screenshot.png` there, then uncomment:
![Gameplay screenshot](docs/screenshot.png)
-->

</div>

---

## ✨ Features

| Feature | Description |
| --- | --- |
| ❌⭕ **X / O placement** | Click any empty cell to place your mark |
| 🏆 **Win detection** | Checks all 8 lines — 3 rows, 3 columns, 2 diagonals |
| 🤝 **Draw handling** | Correctly detects a full board with no winner |
| 🎚 **4 difficulty levels** | Easy · Medium · Hard · Expert (unbeatable) |
| 🤖 **AI opponent** | Minimax with a transposition table — **Expert cannot lose** |
| 👥 **Local multiplayer** | Pass-and-play for two humans on one device |
| 📊 **Score tracking** | Running tally of X wins, O wins and draws |
| 💡 **Live feedback** | Turn indicator, "AI is thinking" animation |
| 🟢 **Win highlighting** | The winning line glows green and pulses |
| 🎬 **Micro-animations** | Pop-in marks, hover lift, button press feedback |
| ♿ **Reduced motion** | Animations respect `prefers-reduced-motion` |
| 📱 **Responsive** | Works on mobile, tablet and desktop |

---

## 🎯 How to play

1. **Pick a mode** — `👥 Player vs Player` or `🤖 vs AI`.
2. **X always goes first.** In AI mode **you are X** and the computer is **O**.
3. **Take turns** clicking an empty square.
4. **Win** by getting three of your marks in a row — horizontally, vertically or diagonally.
5. If all nine squares fill up with no winner, it's a **draw**.
6. Hit **🔄 New Game** for a rematch, or **📊 Reset Stats** to clear the scoreboard.

> ⚠️ **Fair warning:** the AI plays perfect minimax strategy. Your best possible result is a draw — it has never lost a game.

---

## 🧠 How the AI works

Easy, Medium and Hard are heuristics (see the table below). **Expert** uses the
**[minimax algorithm](https://en.wikipedia.org/wiki/Minimax)**:

1. **Simulate every possible move** the AI could make.
2. **Recursively explore** all opponent responses, all the way to a terminal state.
3. **Score each outcome:**
   - AI (`O`) wins → `+10 - depth`
   - Human (`X`) wins → `-10 + depth`
   - Draw → `0`
4. **Pick the highest-scoring move.** Subtracting `depth` means the AI prefers a *faster* win and a *slower* loss.

**Transposition table:** the entire 3×3 game tree has only **5,478 reachable positions**, so every
evaluated position is cached. Once warm, a move resolves in **under a millisecond** — and because
the cache stores *exact* scores (not bounds), the search stays perfectly precise with no pruning
trade-offs. The ~380 ms delay is purely cosmetic so the turn feels natural.

Because minimax plays flawlessly, Tic-Tac-Toe is a *solved game*: **Expert cannot be beaten.**

### 🎚 Difficulty ladder

Pick your opponent — each tier plays a **genuinely different strategy**, not just a luck modifier:

| Tier | Emoji | Strategy |
| --- | --- | --- |
| **Easy** | 🌱 | Mostly random. Spots an obvious win 30% of the time, **never blocks**. |
| **Medium** | 🌿 | Always takes a win, blocks 60% of the time, likes the centre. |
| **Hard** | 🔥 | Full tactics: win → block (90%) → build forks (85%) → deny forks (85%) → centre → corners → sides. |
| **Expert** | 💀 | Minimax with a transposition table. **Plays a perfect game, every game.** |

The deliberate imperfection in Hard (the 90% / 85% checks) is what keeps it a step below
Expert while still punishing sloppy play.

### 📊 Measured win rates

These numbers come from `scripts/simulation.ts` — **50,000 games per cell**, running the
*exact same code* the app uses (`src/game.ts`), so they describe what really happens in the
browser. Reproduce them yourself:

```bash
npx tsx scripts/simulation.ts
```

**How often YOU (X) beat the AI:**

| Difficulty | vs Random player | vs Decent player\* | vs Perfect player |
| --- | ---: | ---: | ---: |
| 🌱 Easy | **51.9%** | **95.6%** | **99.5%** |
| 🌿 Medium | 14.7% | **68.6%** | **74.0%** |
| 🔥 Hard | 2.8% | 23.9% | 18.5% |
| 💀 Expert | 0.0% | 0.0% | 0.0% |

**How often the AI (O) beats you:**

| Difficulty | vs Random player | vs Decent player\* | vs Perfect player |
| --- | ---: | ---: | ---: |
| 🌱 Easy | 37.1% | 0.4% | 0.0% |
| 🌿 Medium | **71.8%** | 2.2% | 0.0% |
| 🔥 Hard | **84.3%** | 5.0% | 0.0% |
| 💀 Expert | **80.8%** | 5.8% | 0.0% |

\* *Decent player* = takes an immediate win, blocks an immediate loss, grabs the centre, otherwise random.

**What this means in practice**

- 🟢 **Easy and Medium are winnable.** A decent player beats Easy **96%** of the time and
  Medium **69%** of the time — start here if you just want to win.
- 🔥 **Hard is a real fight** — you'll win about 1 game in 4 against a decent opponent, and it
  still punishes every mistake you make.
- 🚫 **Expert cannot lose.** Across **150,000 games** against humans of every skill level it
  suffered **0 defeats** — your only options are a draw or a loss.
- ⚖️ **Perfect play always draws.** Even flawless play buys you nothing better than 100% draws,
  which proves Expert is truly solved-optimal.
- 🎲 **Notice Hard beats random players (84%) more often than Expert does (81%)** — Expert is
  *trying* to win against a perfect opponent and settles for a draw, while Hard just capitalises
  on blunders. Expert is still strictly stronger.

---

## 🚀 Getting started

### Prerequisites

| Tool | Minimum version | Check it |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20.x | `node -v` |
| [npm](https://www.npmjs.com) | 10.x | `npm -v` |
| [Git](https://git-scm.com) | 2.30+ | `git --version` |

### Install & run

```bash
# 1. Clone the repository
git clone https://github.com/YOUR-USERNAME/tic-tac-toe.git
cd tic-tac-toe

# 2. Install dependencies
npm install

# 3. Start the dev server (http://localhost:5173)
npm run dev
```

### Available scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npx tsx scripts/simulation.ts` | Run 50,000-game win-rate simulation per matchup |

> **Note:** the build uses `vite-plugin-singlefile`, which inlines all JS and CSS into a **single `dist/index.html`**. That makes hosting anywhere trivially easy — no base-path or asset-path fiddling required.

---

## 📁 Project structure

```
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── workflows/
│   │   ├── ci.yml        # Build check on push & PRs
│   │   └── deploy.yml    # Deploys to GitHub Pages
│   └── PULL_REQUEST_TEMPLATE.md
├── scripts/
│   └── simulation.ts     # 50,000-game win-rate simulation (npx tsx …)
├── src/
│   ├── App.tsx           # UI, session win-rate panel, AI turn orchestration
│   ├── game.ts           # Shared logic: win detection, minimax, casual AI
│   ├── index.css         # Tailwind + custom keyframes
│   ├── main.tsx          # React entry point
│   └── utils/cn.ts       # className merge helper
├── index.html
├── vite.config.ts
├── LICENSE
└── README.md
```

---

## 🌐 Publish to GitHub Pages — step by step

This repo ships with a ready-made GitHub Actions workflow (`.github/workflows/deploy.yml`) that builds and publishes automatically. Follow these steps exactly.

### Step 1 — Create the repository on GitHub

1. Sign in at [github.com](https://github.com) and click the **`+`** in the top-right corner → **New repository**.
2. **Repository name:** `tic-tac-toe`
3. **Visibility:** `Public` (required for free GitHub Pages on private-account plans).
4. Leave every *"Initialize this repository with..."* box **unchecked** — no README, no `.gitignore`, no license. You already have them locally.
5. Click **Create repository**.
6. **Don't** add any files yet. Just copy the repo URL shown on the next screen.

### Step 2 — Initialise git locally

Open a terminal in the project root (the folder containing `package.json`) and run:

```bash
# Start tracking the project
git init

# Tell git who you are (first time only, uses the email tied to your GitHub account)
git config user.name "Your Name"
git config user.email "your-email@example.com"

# Rename the default branch to main — the workflow watches this branch
git branch -M main
```

### Step 3 — Stage and commit your code

```bash
# Check that dist/ and node_modules/ are NOT listed (gitignore is working)
git status

# Stage everything
git add .

# Commit
git commit -m "feat: tic-tac-toe game with minimax AI"
```

> ✅ Verify `.gitignore` did its job: `node_modules/` and `dist/` must **not** appear in `git status`.

### Step 4 — Connect to GitHub and push

Replace `YOUR-USERNAME` with your actual GitHub username, then run:

```bash
git remote add origin https://github.com/YOUR-USERNAME/tic-tac-toe.git

git push -u origin main
```

**Authenticating:** GitHub no longer accepts account passwords over HTTPS.

- **Easiest (macOS / Windows):** Git Credential Manager pops up a browser window — just sign in.
- **Personal Access Token:** create one at *Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token*, tick the **`repo`** scope, and paste it as the password.
- **Or switch to SSH:**
  ```bash
  git remote set-url origin git@github.com:YOUR-USERNAME/tic-tac-toe.git
  ```

### Step 5 — Turn on GitHub Pages

1. In your repo, go to **Settings → Pages**.
2. Under **"Build and deployment" → Source**, select **GitHub Actions**.

> ⚠️ This step is essential. Choosing "Deploy from a branch" instead will conflict with the workflow and cause a failed deployment.

### Step 6 — Watch it deploy

1. Open the **Actions** tab in your repo.
2. You'll see the **"Deploy to GitHub Pages"** workflow running — it was triggered by your push.
3. Wait ~1 minute for it to turn into a green ✅.
4. If it looks stuck or failed, click **Actions → Deploy to GitHub Pages → Re-run all jobs**, or just push any new commit to re-trigger it.

### Step 7 — Your site is live 🎉

Your game is now published at:

```
https://YOUR-USERNAME.github.io/tic-tac-toe/
```

The exact URL is also printed at the top of the successful workflow run, and in **Settings → Pages**.

### Every future change

Because the workflow is wired to `main`, publishing is now a two-liner:

```bash
git add .
git commit -m "fix: describe your change"
git push
```

GitHub Pages rebuilds and updates automatically within a minute or two.

<details>
<summary><b>🛠 Troubleshooting</b></summary>

| Problem | Fix |
| --- | --- |
| **404 on the live URL** | Confirm **Settings → Pages → Source = GitHub Actions**, and that the workflow finished successfully. Also check the URL spelling and that you're on `main`. |
| **Workflow never ran** | The file must be exactly `.github/workflows/deploy.yml` and committed on `main`. Renaming the default branch requires updating `deploy.yml` and `ci.yml`. |
| **`npm ci` / install fails** | The workflow uses `npm install` because there's no lockfile. If you commit `package-lock.json`, you can switch to `npm ci` and add `cache: npm` to `setup-node` for faster builds. |
| **Deploy conflict error** | Make sure Pages source is **GitHub Actions**, not "Deploy from a branch". |
| **Assets 404 / blank page** | Unlikely here — `vite-plugin-singlefile` inlines everything. If you remove that plugin, you'll need `base: "/tic-tac-toe/"` in `vite.config.ts`. |
| **Stale page after deploy** | Hard refresh with `Ctrl+Shift+R` (or `Cmd+Shift+R`). |
| **`main` rejected on push** | Someone else pushed first — run `git pull --rebase origin main` then push again. |

</details>

---

## 🗺 Roadmap

- [x] AI difficulty levels (Easy / Medium / Hard / Expert)
- [ ] Choose to play as X or O, and who moves first
- [ ] Undo & full move history
- [ ] Bigger boards (4×4, 5×5) and Ultimate Tic-Tac-Toe
- [ ] Sound effects with a mute toggle
- [ ] Dark mode
- [ ] Unit tests with Vitest
- [ ] Save stats to `localStorage`

---

## 🤝 Contributing

Contributions are very welcome!

1. **Fork** the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/amazing-idea
   ```
3. Make your changes and test both **Player vs Player** and **vs AI** modes.
4. Commit with a clear message:
   ```bash
   git commit -m "feat: add amazing idea"
   ```
5. Push and open a **Pull Request**. The CI workflow will build your branch automatically.

Please read the templates in `.github/ISSUE_TEMPLATE/` when opening issues.

---

## 📜 License

Released under the [MIT License](./LICENSE) — free to use, modify and share.

---

<div align="center">

**⭐ If this project helped you, please consider giving it a star!**

Made with ❤️ using React, TypeScript, Vite & Tailwind CSS

</div>
