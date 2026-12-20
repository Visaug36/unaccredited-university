<p align="center">
  <img src="public/brand/seal-256.webp" width="140" alt="Unaccredited University seal">
</p>

<h1 align="center">Unaccredited University</h1>
<p align="center"><b>Fake degree. Real skills.</b><br>
A gamified, Moodle-style learning platform that parodies a university, where every joke course secretly teaches a real skill.</p>

<p align="center">
  <a href="DEMO_URL"><b>👀 Try the live demo</b></a> (no sign-up, read-only demo student)
</p>

> A private version of this platform is used by about 20 real users.
>
> **About the look:** this is a portfolio demo. The cartoons (drawn in code, see `scripts/draw-art.mjs`) and the visual style are kept simple on purpose. The point of the project is the functionality.

---

## The idea

The wrapper is a parody: a university that is proudly not accredited, a Dean who is always fundraising for a Building A that does not exist, an academic advisor bot that leaves you on read, and a professor of time management who is always five minutes away.

The inside is real. Every course is a full semester of modules, quizzes, labs, a midterm and a final that teach something useful:

| Course | Parody title | What you actually learn |
|---|---|---|
| TIME 101 | Time Management, Taught by a Man Who Is Five Minutes Away | Semester planning, time blocking, Eisenhower matrix, spaced repetition, sleep |
| FIN 101 | Your Wallet's Journey: Personal Finance & Scam Awareness | Budgeting, compound interest, debt, phishing texts, fake jobs, protecting your wallet |
| CPP 210 | Segmentation Fault (Core Dumped): Intro to C++ | C++17 from types to classes, pointers, smart pointers, STL (code runs in the browser via Compiler Explorer) |
| ASM 220 | Assembly Language, as Remembered by a Retired Robot | RISC-V RV32I with a built-in simulator: registers, branches, the stack, syscalls |
| CS 105 | Terminal Commands for the Overconfident | Navigating, pipes, permissions, sudo, recognising dangerous commands, in a simulated shell |
| IT 999 | Have You Tried Turning It Off and On Again? | A troubleshooting method, ipconfig and ping, DNS vs Wi-Fi, 2FA, 3-2-1 backups |
| LOG 250 | Logistics: CEO, Driver and Somehow Also the Customer | Unit economics, break-even, pricing, route batching, reorder points |
| PHIL 210 | Socratic Staring: Understanding Answers You Didn't Write | Critical thinking, fallacies, checking AI answers, the Feynman technique |

When an instructor gets something wrong on purpose, **TA Fixwell** posts a correction that explains it properly.

## Features

- **Invite-only signup:** an invite code creates your account and you pick a username and password on first login (no email needed).
- **One admin**, enforced in the database: invite codes, users, password resets.
- **Courses with weekly modules** that unlock in order: lectures, slides, animations, readings, assignments and interactive labs.
- **Timed quizzes**, pop quizzes, a **midterm** and a **final**, with **weighted grading** (quizzes 20%, assignments 30%, midterm 20%, final 30%).
- **Labs:** C++ runner, RISC-V simulator, terminal simulator, budget planner, schedule builder, route planner, choose-your-own-adventure scam scenarios and more.
- **Badges** and a **downloadable certificate** for every finished course.
- **Realtime campus chat**, direct messages with read receipts, and an **Online now** list (Supabase Realtime + Presence).
- **Parody SIS:** registration, the worst possible schedule, a transcript and GPA from your real scores, and a tuition bill that rises every time you look at it.
- Leaderboard, notifications, events, a custom error page and full **mobile support**.
- **Read-only demo mode:** the "Try the demo" button logs visitors into a shared demo student. Row-level security refuses every write from that account.

## Screenshots

| Login | Dashboard | Course page |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Course](docs/screenshots/course.png) |

| Quiz | SIS | Certificate |
|---|---|---|
| ![Quiz](docs/screenshots/quiz.png) | ![SIS](docs/screenshots/sis.png) | ![Certificate](docs/screenshots/certificate.png) |

| Admin panel | Mobile |
|---|---|
| ![Admin](docs/screenshots/admin.png) | ![Mobile](docs/screenshots/mobile.png) |

## Tech stack

- **Frontend:** Vite + vanilla JavaScript (ES modules), hand-written CSS, no framework
- **Backend:** Supabase (Auth, Postgres with row-level security, Realtime, Storage, Edge Functions in Deno)
- **Hosting:** Vercel (static build)
- **Code execution:** Compiler Explorer API for C++; in-browser simulators for RISC-V and the shell

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>Vite SPA] -->|Auth, REST, Realtime| S[(Supabase<br/>Postgres + RLS)]
  B -->|invite signup| F1[Edge Function<br/>redeem-invite]
  B -->|Try the demo| F2[Edge Function<br/>demo-login]
  B -->|admin password reset| F3[Edge Function<br/>admin-tools]
  F1 & F2 & F3 -->|service role| S
  B -->|C++ exercises| G[Compiler Explorer API]
  V[Vercel] -->|serves static build| B
```

- **Course content** lives in `src/data/courses/<slug>.js`, written with small helpers from `src/data/kit.js`. A build step generates a light outline; each full course is loaded only when you open it.
- **Progress** (enrollments, completed items, quiz attempts, submissions, grades, badges) is stored in Postgres. Every table has RLS: you can only write your own rows, and the demo account cannot write at all (`public.is_demo()`).
- **Accounts** use a username mapped to an internal email, so nobody needs a real email address.

```
src/
  main.js            entry: login, first-login setup
  app.js             portal shell, router, realtime
  data/              courses, kit helpers, world and characters
  engine/            unlocking, grading, quizzes, labs, animations
  views/             dashboard, course, people, SIS, messages, account
  lib/               Supabase client, store, certificate, C++ runner
supabase/
  migrations/        schema, RLS, realtime
  functions/         redeem-invite, demo-login, admin-tools
  seed_courses.sql   course catalogue
  seed_demo.sql      fictional demo students and progress
scripts/             outline builder, SQL generators
```

## Run it locally

You need Node 20+ and a free Supabase project.

```bash
git clone https://github.com/<you>/unaccredited-university.git
cd unaccredited-university
npm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm run dev
```

Set up the database once:

1. In the Supabase SQL editor, run `supabase/migrations/20261220000000_schema.sql`, then `supabase/seed_courses.sql`.
2. Optional: run `supabase/seed_demo.sql` for the demo students and progress.
3. Deploy the Edge Functions with the Supabase CLI:
   ```bash
   supabase link --project-ref <your-ref>
   supabase functions deploy redeem-invite --no-verify-jwt
   supabase functions deploy demo-login --no-verify-jwt
   supabase functions deploy admin-tools
   ```
4. Create your admin invite code in the SQL editor:
   ```sql
   insert into public.invite_codes (code, role, grants_admin) values ('DEAN-CHANGE-ME', 'faculty', true);
   ```
   Then sign up on the site with that code.

## Deploy

1. Import the repo in Vercel (framework: Vite, build: `npm run build`, output: `dist`).
2. Add two environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Deploy. Every push to `main` redeploys.

## Live demo

**[DEMO_URL](DEMO_URL)** — press **Try the demo**. You are logged in as Dana Demo, a fictional student. You can open everything, but nothing you do is saved.

## License

[MIT](LICENSE). All characters, courses and the university are fictional. Any resemblance to a real university is a coincidence, and probably a compliment.
