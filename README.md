# Hey, You Can Be a J Too! (야, 너두 J가 될 수 있어!)

A rule-based daily-plan recommender that turns your lifestyle habits into a clean, visual schedule shown on a **circular 24-hour timetable**.

The name plays on the MBTI idea that even a "P" (a spontaneous, unplanned type) can get the tidy, organized day of a "J" with just a few taps. You answer a short series of questions about your routine, and a deterministic rule engine lays out your whole day — sleep, meals, study, exercise, hobbies, and free time — which you can then fine-tune by dragging blocks directly on the clock.

> **Live demo:** https://timetable-app-steel.vercel.app

---

## Overview

Most to-do apps tell you *what* to do but give no sense of *when* or *how long*. Plain task lists also make it hard to see how much of your day actually goes to sleep or leisure, which leads to over- or under-allocating time. This service fills that gap: you describe your habits and current situation, and it returns a complete, time-allocated day that you can see at a glance and adjust by hand.

The whole app runs on the front end — no backend, no database, no login — so the flow from input to result is fast and every piece of logic is easy to follow and explain.

**Target users**
- Students who have a lot to do but struggle to allocate their time across the day
- People whose routine shifts by situation — exam period, vacation, or a rest day
- Anyone who wants to *visually* check the balance of sleep, study, and leisure in their day

**Core idea**
1. Answer a short, friendly setup wizard about your habits.
2. A deterministic rule engine builds a full 24-hour schedule from those answers.
3. The result is drawn on a circular clock chart, which you can edit by dragging blocks.

---

## Main Features

### Rule-based schedule generation
A deterministic `generateSchedule` engine places sleep, meal, study, exercise, hobby, and free blocks based on your inputs. It runs in a fixed order — sleep first, then meals at fixed slots, then study/exercise by the selected mode ratio, then hobbies in their preferred time slots, and finally free time fills the gaps. The same input always produces the same result.

### Circular 24-hour timetable
The day is rendered as a clock-style chart drawn directly in **SVG** (no external charting library). The result can be viewed in three ways — **circular**, **timeline**, and **list** — and a color legend maps each category (sleep, study, meal, exercise, commute, hobby, free).

### Drag-to-edit
Any block on the circular chart can be dragged to change its start time. The mouse position is converted from an angle to minutes using `atan2` (12 o'clock = midnight, clockwise = later). Overlapping blocks are flagged with a warning color; the app intentionally does **not** auto-push or snap blocks, so the user stays in control.

### 6-step setup wizard
A short, guided flow collects everything the engine needs:
1. **Wake-up & bedtime** — generates the sleep block, correctly handling sleep that crosses midnight.
2. **Mode** — Normal / Exam / Rest, which adjusts the study-vs-free ratio.
3. **Priority activities** — exercise / study / hobby, which get extra time.
4. **Meal count** — 2 or 3 meals, placed at fixed slots.
5. **Focus time-of-day** — morning or evening, which decides where study blocks go.
6. **Hobby list** — add or remove multiple hobbies, each with a duration and a preferred time slot.

### Block detail panel
Clicking a block opens a panel for that time slot with a **completion toggle**, a **to-do list**, and a built-in **Pomodoro timer** (25 / 50 minutes plus a break) to help you actually work through the block.

### Weekly planner
Seven weekday rows where you can add notes (e.g. appointments) and set a per-day mode override.

### Monthly calendar
Mark important dates — exams, appointments, holidays — with type-colored markers. Today's date is highlighted, and events can be added or removed per day.

### AI weekend curator
On the dashboard, an AI curator calls the **Anthropic Messages API** with the context of your week's schedule and recommends weekend activities in Naju, each with a rating, opening hours, tags, and a map link. If the API is unavailable, it gracefully falls back to showing the full place list, so the app never breaks.

---

## Tech Stack

| Area | Technology |
|------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| UI | React |
| Styling | Tailwind CSS |
| Chart | Hand-built SVG (no external charting library) |
| AI | Anthropic Messages API (weekend recommendation) |
| Deployment | Vercel (GitHub-linked auto deploy) |

State is managed entirely with React state — no `localStorage` / `sessionStorage`, no backend, and no database.

---

## Project Structure

```
timetable-app/
├── app/            # Next.js App Router pages and layout
├── components/     # UI components (SettingsForm, CircularTimetable, HobbyList,
│                   #   WeeklyPlanner, MonthlyCalendar, WeekendRecommender, Dashboard, ...)
├── lib/            # types, the generateSchedule rule engine, place data, helpers
└── public/         # static assets
```

---

## Running Locally

**Requirements:** Node.js 18.18+ (or 20+) and npm.

```bash
# 1. Clone the repository
git clone https://github.com/kb131239-star/timetable-app.git
cd timetable-app

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open **http://localhost:3000** in your browser.

To create and preview a production build:

```bash
npm run build
npm run start
```

> **Note:** The AI weekend curator calls the Anthropic API. If no API access is configured in your environment, the feature gracefully falls back to showing the full Naju place list — the rest of the app works exactly the same.

---

## Deployment

The app is deployed on **Vercel**, linked to this GitHub repository for automatic deploys on every push.

**Live URL:** https://timetable-app-steel.vercel.app

---

## License

Created as a course assignment for *Introduction to AI Programming* (2026 Spring). For educational use.
