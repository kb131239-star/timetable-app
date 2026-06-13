# Hey, You Can Be a J Too! (야, 너두 J가 될 수 있어!)

A rule-based daily-plan recommender that turns your lifestyle habits into a clean, visual schedule shown on a **circular 24-hour timetable**.

The name plays on the MBTI idea that even a "P" (a spontaneous planner) can get the tidy day of a "J" with just a few taps. You answer a short series of questions about your routine, and a deterministic rule engine lays out your whole day — sleep, meals, study, exercise, hobbies, and free time — which you can then fine-tune by dragging blocks directly on the clock.

> **Live demo:** https://timetable-app-steel.vercel.app

---

## Overview

Most to-do apps tell you *what* to do but give no sense of *when* or *how long*. This service fills that gap: you describe your habits and current situation, and it returns a complete, time-allocated day that you can see at a glance and adjust by hand. It runs entirely on the front end — no backend, no database, no login — so the whole flow is fast and easy to follow.

**Target users**
- Students who have a lot to do but struggle to allocate their time
- People whose routine shifts by situation (exam period, vacation, rest)
- Anyone who wants to *see* the balance of sleep, study, and leisure in their day

---

## Screenshots

### Setup wizard (6 steps)
You build your day by answering a short series of questions — wake/sleep time, current mode, priority activities, meals, focus time-of-day, and hobbies.

![Sleep & wake time](docs/images/01-daily-sleep.png)
![Mode selection](docs/images/02-mode.png)
![Hobby list](docs/images/06-hobby.png)

### Dashboard — circular 24-hour timetable + AI weekend curator
The generated schedule is rendered on a circular SVG chart (switchable between circular / timeline / list views). On the right, an AI curator suggests weekend activities in Naju based on the week's schedule.

![Dashboard](docs/images/09-dashboard.png)

### Block detail — checklist + Pomodoro timer
Clicking any block opens a panel with a completion toggle, a to-do list, and a built-in Pomodoro timer for that time slot.

![Block modal](docs/images/10-block-modal.png)

### Weekly planner & monthly calendar
Add per-weekday notes / mode overrides, and mark important dates (exams, appointments) on a monthly calendar.

![Weekly planner](docs/images/07-weekly.png)
![Monthly calendar](docs/images/08-monthly.png)

---

## Main Features

- **Rule-based schedule generation** — a deterministic `generateSchedule` engine places sleep, meal, study, exercise, hobby, and free blocks from your inputs. The same input always produces the same result.
- **Circular 24-hour timetable** — a clock-style chart drawn directly in SVG (no charting library), with circular / timeline / list views and a category color legend.
- **Drag-to-edit** — drag any block on the circular chart to change its start time; mouse angle is converted to minutes via `atan2`. Overlapping blocks are flagged with a warning color (no auto push/snap).
- **6-step setup wizard** — wake/sleep time, mode (Normal / Exam / Rest), priority activities, meal count, focus time-of-day, and a custom hobby list (add/remove, with duration and preferred time slot).
- **Block detail panel** — per-block completion toggle, to-do list, and a Pomodoro timer (25 / 50 min + break).
- **Weekly planner** — seven weekday rows with notes and per-day mode overrides.
- **Monthly calendar** — add/remove date events (exam / appointment / holiday) with type-colored markers; today is highlighted.
- **AI weekend curator** — calls the Anthropic Messages API with the week's context to recommend Naju-city activities, each with a rating, hours, tags, and a map link. Falls back to the full place list if the API is unavailable, so the app never breaks.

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
├── public/         # static assets
└── docs/images/    # screenshots used in this README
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

The app is deployed on **Vercel**, linked to this GitHub repository for automatic deploys on push.

**Live URL:** https://timetable-app-steel.vercel.app

---

## License

Created as a course assignment for *Introduction to AI Programming* (2026 Spring). For educational use.
