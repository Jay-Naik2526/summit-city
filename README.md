# Summit City

A personal tracker for a 150-problem DSA plan (`DSA_Plan.md`, every problem free on LeetCode) and five Coursera programs. You sign in with email and password. Your progress is stored in MongoDB Atlas, so it follows you across devices. Each problem links to a solution video and shows which companies ask it. A Companies view lists the most-asked free problems for 422 companies. The Interview prep view covers the other rounds: core CS subjects, SQL, aptitude, system design, a story bank for HR questions, and an applications tracker.

## Run

Create `.env.local` from `.env.example` and fill in the three values:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/?retryWrites=true&w=majority
MONGODB_DB=summit_city
JWT_SECRET=<64 random hex characters: openssl rand -hex 32>
```

```bash
npm install
npm run dev      # parses DSA_Plan.md, then starts Vite and the API on http://localhost:5173
npm test         # parser, revision, push-week, backups, streak, syllabus, videos
npm run build    # type-check and build into dist/
```

`node scripts/db-ping.mjs .env.local` checks the database connection.

## Deploy to Vercel

1. Import the folder in Vercel. The framework is Vite, the build command is `npm run build` and the output folder is `dist`. The files in `api/` become serverless functions.
2. Under Settings › Environment Variables, add `MONGODB_URI`, `MONGODB_DB` and `JWT_SECRET`.
3. In Atlas under Network Access, allow Vercel to connect. Vercel has no fixed IPs, so this usually means `0.0.0.0/0`. Access still needs the database password.
4. Optional, for "Forgot password": reset emails are sent from a Gmail account, free and with no domain. Turn on 2-step verification for that Google account, create an app password at myaccount.google.com/apppasswords, and add `GMAIL_USER`, `GMAIL_APP_PASSWORD` and `APP_URL` (the site's address, used in the reset link). Gmail allows about 500 emails a day. Without these the form says reset by email is off, and everything else works. Logged-in people can always change their password from the account menu.
5. Deploy, open the site, sign up, and answer the questionnaire to check the whole flow.

API routes: `/api/auth/{signup,login,logout,me,password,forgot,reset}`, `/api/state` and `/api/setup`, all handled by `server/router.ts`.

## How it works

- **Accounts.** `server/router.ts` handles sign up, log in, log out and reading or saving your state. Passwords are hashed with bcrypt. The session is a signed cookie that lasts 30 days, is httpOnly, and is only sent to this site. After 5 wrong passwords, logging in is blocked for 10 minutes. In dev, a small Vite plugin serves the same handlers that Vercel runs in `api/`.
- **Landing page and sign up.** Logged-out visitors see `src/landing/Landing.tsx`. Scrolling the first section pulls the camera back from base camp, draws the trail, walks the climber up and lights windows and landmarks. A role picker below builds a real sample plan for each role. Sign up and log in open from there (`#signup`, `#login`).
- **Personal plans.** After sign up, an account with no plan gets the questionnaire (`src/onboarding/Questionnaire.tsx`): role (one, or two combined), start and end dates, hours a week, study days, DSA level and known topics, language and target companies. The server rebuilds the plan from those answers with `src/lib/setup.ts` and saves it on the user as `setup`. Roles live in `src/data/roles.ts` and set the DSA depth (all 150, the core 75 from the Blind 75, a basic 40 or a light 20), the Coursera programs and the interview prep order. All 18 roles are open, grouped by field, and each has its own interview topics and project ideas (`src/data/roleTopics.ts`) shown first under Interview prep › For your role. An optional step picks up to five target companies: their most-asked problems move earlier in each topic and stay in when the plan is trimmed. Change plan in the account menu reopens the questionnaire with your answers filled in; attempts and ticks stay, pushed weeks reset because the week numbers change. The plan keeps topic order, skips easy problems in topics you already know, adds a revision week after every six weeks, trims to fit tight dates while keeping every topic, and spreads courses across the window by their hours. It warns when the weekly hours needed exceed what you said you have. Problems keep their original number, so videos, company tags and logged attempts stay linked. The first account keeps the original hand-made plan (`setup.kind = 'original'`), and the server refuses to replace it.
- **Sync.** MongoDB holds the source copy. Each change is saved to a per-account cache in the browser right away, then sent to the server after a short pause. If you're offline it keeps retrying and catches up when you're back. Data from before accounts existed moves into your account the first time you log in.
- **Plan data.** `scripts/parse-plan.ts` turns `DSA_Plan.md` into `src/data/plan.json` before every dev and build run.
- **Extra data.** `scripts/build_data.py` builds `src/data/extras.json`, `src/data/programs.json` and `public/data/companies.json` from:
  - [liquidslr/leetcode-company-wise-problems](https://github.com/liquidslr/leetcode-company-wise-problems), LeetCode company tags updated October 2025
  - NeetCode's problem list, which gives a YouTube solution video for each problem. Six of the free replacement problems use other channels.
  - Each program's Coursera page, which gives the courses and the modules in each course
  - LeetCode's premium flag, stored as hashes in `scripts/leetcode-paid-fnv.txt`. Premium problems are dropped from every list.
- **Revision.** A redo falls due 3, 7 and 21 days after each try. A redo solved alone moves you on to the next interval. A redo with a hint repeats the same interval. A failed redo starts the cycle again.
- **Push plan by 1 week.** Moves the current week and every later week back by 7 days. You can undo the last push.
- **Interview prep.** `src/data/prep.ts` holds the checklists and links for core subjects (OOP, DBMS, OS, networks, ML), aptitude, system design, the SQL 50 list, the HR questions and the stages an application can be in. Every link was checked to load, and every LeetCode problem is free. SQL ticks are shared with the company lists. Application steps due in the next two weeks show on Today. Clicking any core, aptitude or design topic opens a detail panel: a short explanation, the points to know, common interview questions and links to pages about that exact topic. That content lives in `src/data/details/`, one file per area, keyed by topic id. In the panel, `←` and `→` move between topics. The 50 SQL problems open in the same panel, with the approach, the usual trap and links to the SQL concepts they use. Their done mark is shared with the company lists. In the story bank, every question has tips, a fill-in template (`src/data/stories.ts`) and a short made-up example answer. An answer counts as written only once no `[bracket]` placeholders are left.
- **Old saves.** Saved data is checked when it loads, and any fields added in later versions are filled in, so older accounts keep working.
- **Courses.** Each program lists its real courses, and each course lists its modules as Coursera names them. Ticking a module adds a floor to that program's landmark on the mountain.

## Keyboard

`T` Today · `P` Plan · `C` Courses · `K` Companies · `I` Interview prep · `S` Stats · `/` Search · `Esc` close or zoom out.

## Checking other dates and skies

Add `?today=2027-03-03` to the URL to see the app as of that date. Add `?sky=night|dawn|day|dusk` to pin the sky.
