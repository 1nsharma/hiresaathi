# HireSaathi — Apna Job & Resume Saathi

**A private, offline-first job companion for everyday Indian job seekers.**  
Update your resume once, see clearly why each job fits (or what skill is missing), tailor your application in one click, track every stage from *Saved* to *Offer*, and practice interview questions — **in English or Hinglish, with zero logins, zero subscriptions, and zero API keys.**

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22.5%2B%20%7C%2024%20LTS-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Works Offline](https://img.shields.io/badge/Offline-100%25%20Private%20%26%20Local-amber)](./backend/src/services/intelligence.service.ts)
[![Languages](https://img.shields.io/badge/Language-English%20%2B%20Hinglish-blue)](./src/lib/i18n.ts)
[![CI](https://img.shields.io/github/actions/workflow/status/1nsharma/hiresaathi/ci.yml?branch=main&label=CI)](./.github/workflows/ci.yml)

---

## How HireSaathi Works (Your Daily Flow)

```mermaid
flowchart LR
  A["1. My Resume (Paste old CV or fill once)"] --> B["2. Jobs & Tracker (Instant Match Score + Skill Gaps)"]
  B --> C["3. Tailor Resume (Custom Summary, Bullets & Intro Note)"]
  C --> D["4. Application Pipeline (Saved -> Applied -> Interview -> Offer)"]
  D --> E["5. Interview Prep (5 Role-Specific Q&As + Practice Notes)"]
  E --> F["6. Local SQLite Backup (Export JSON Anytime)"]
```

---

## 30-Second Quickstart (1-Click Launch)

### Option A: Portable Download (Recommended for Job Seekers)
1. **Install Node.js** (v22.5+ or v24 LTS) once from [nodejs.org](https://nodejs.org/).
2. Download **`hiresaathi-v1.0.0-portable.zip`** from the [Latest Release](https://github.com/1nsharma/hiresaathi/releases/latest) and extract the folder.
3. **Launch with 1 click:**
   - **Windows:** Double-click **`start-hiresaathi.bat`**
   - **Mac / Linux:** Run `./start-hiresaathi.sh`
4. Your browser opens automatically at **`http://localhost:4000`**. Everything runs privately on your own computer!

### Option B: Run from Source
```bash
git clone https://github.com/1nsharma/hiresaathi.git
cd hiresaathi

# Windows
start-hiresaathi.bat

# Mac / Linux
./start-hiresaathi.sh
```

> **Optional On-Device Helper (Ollama):** HireSaathi works 100% offline out of the box. If you also want local generative phrasing using [Ollama](https://ollama.com/), install Ollama, run `ollama pull llama3.2:3b`, and enable the **On-Device Helper** toggle inside **Backup & Helper Settings** in the app.

---

## Built on the 3-Layer People-First Architecture

| Layer | What It Does for You | Where It Lives |
| :--- | :--- | :--- |
| **1. Polished Everyday UI** | Warm, uncluttered 4-tab workspace (**Home**, **My Resume**, **Jobs & Tracker**, **Interview Prep**) with instant **English / Hinglish** toggle and printable ATS-friendly resume view. | [`src/`](./src) |
| **2. Real Local-First Storage** | Zero-setup local **SQLite** database (`node:sqlite` built directly into Node — no Docker or Postgres needed). Comes pre-loaded with 8 realistic Indian starter jobs (Tech, Ops, Sales, Tally/GST Accounts, Support, Data, Marketing) plus full backup export. | [`backend/`](./backend) |
| **3. On-Device SLM + Offline Engine** | Fast deterministic Indian career engine that parses pasted resumes, scores job matches transparently (skills, experience, role keywords, city/remote), tailors resume bullets, and generates 5 interview Q&As offline — with optional local **Ollama** enhancement. | [`intelligence.service.ts`](./backend/src/services/intelligence.service.ts) |

---

## What You Can Do Inside HireSaathi

1. **Home Dashboard**
   - See your **Profile Readiness** score, current job pipeline counts (*Saved*, *Applied*, *Interviews*, *Offers*), and your top 3 best-matching roles at a glance.
2. **My Resume (Auto-Fill + Print to PDF)**
   - Paste text from an old CV or upload a `.txt` / `.md` file to automatically pull out your name, contact details, experience, and skills.
   - Edit once, preview a clean ATS-friendly resume live, and click **Print / Save PDF**.
3. **Jobs & Tracker**
   - Browse starter roles or add any job posting yourself.
   - See an honest **Match Score** with **Matched Skills** and **Missing Skills** explained in plain English or Hinglish.
   - Open the **Tailor Resume** drawer to copy a role-specific summary, tailored bullet points, and a ready-to-send recruiter intro note.
   - Move jobs smoothly across **Saved -> Applied -> Interview -> Offer**.
4. **Interview Prep**
   - Pick any job or enter a custom role to generate **5 tailored technical & HR questions** with practical STAR hints and Hinglish tips.
   - Save your personal practice notes and confidence rating directly to your local database.
5. **Backup & Helper Settings**
   - Switch between **English** and **Hinglish** anytime.
   - Test or configure your optional local **Ollama** URL/model.
   - Export all your profile data, saved jobs, applications, and interview notes as a portable JSON backup.

---

## Developer Commands & Verification

Requires **Node.js >= 22.5.0** (tested on **Node 24**).

```bash
# Install dependencies
npm ci
npm --prefix backend ci

# Frontend checks (typecheck, lint, tests, production bundle)
npm run typecheck
npm run lint
npm test
npm run build

# Backend checks (TypeScript build, lint, unit + API integration tests)
npm --prefix backend run build
npm --prefix backend run lint
npm --prefix backend test

# Start unified local server (serves API + built frontend on http://localhost:4000)
node backend/dist/server.js
```

---

## License & Support

- **License:** [MIT License](./LICENSE) — Copyright (c) 2026 1nsharma
- **Support the project:** [polar.sh/1nsharma-labs](https://polar.sh/1nsharma-labs)
