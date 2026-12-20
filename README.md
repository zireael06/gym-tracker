# Gym Tracker

[![CI](https://github.com/zireael06/gym-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/zireael06/gym-tracker/actions/workflows/ci.yml)

A responsive React app for creating workout routines, logging sets and reviewing progress.

I built Gym Tracker to practise component design, state management, form handling, browser storage, validation, automated testing and responsive CSS. The project is written in TypeScript.

## Live demo

[Try Gym Tracker](https://gym-tracker-omega-one.vercel.app/)

Workout data is stored in your browser. It does not sync between devices.

## Screenshots

### Dashboard

<img src="screenshots/dashboard.png" alt="Gym Tracker dashboard showing routine management" width="900">

### Active workout

<img src="screenshots/active-workout.png" alt="Active workout with weight and rep tracking" width="900">

### Workout history

<img src="screenshots/history.png" alt="Searchable and sortable workout history" width="750">

### Mobile layout

<img src="screenshots/mobile.png" alt="Gym Tracker responsive mobile layout" width="320">

## Features

- Create, rename, select and delete workout routines
- Add and remove exercises from routines
- Record sets with weight and reps
- Track workout duration
- Validate set inputs before completing a workout
- Save, resume or discard an unfinished workout
- Review previous performance and calculate workout volume
- See progression targets based on previous sets
- Search and sort completed workouts
- Use the app on desktop and mobile

## Built with

- React and TypeScript
- Vite and CSS
- Browser `localStorage`
- Vitest and React Testing Library
- ESLint and GitHub Actions
- Vercel

## Technical highlights

- Shared TypeScript domain types keep routines, active workouts and completed workouts consistent across components and storage
- Runtime type guards validate parsed `localStorage` data before it is used as application state
- Active workout progress is persisted so interrupted sessions can be resumed or safely discarded
- Behaviour-focused tests cover core user workflows, validation and malformed stored data

## Run locally

```bash
git clone https://github.com/zireael06/gym-tracker.git
cd gym-tracker
npm install
npm run dev
```

Open the local address shown in your terminal.

## Checks

```bash
npm run lint
npm run typecheck
npm run test:run
npm run build
```

The project contains 56 automated tests across nine test files. They cover routine management, exercise and set updates, workout validation, progression calculations, workout history, dashboard behaviour and stored-data validation.

GitHub Actions runs linting, TypeScript checks, tests and a production build on pushes to `main` and pull requests targeting `main`.

## Data storage

Gym Tracker stores routines, completed workouts and unfinished workout progress in browser `localStorage`. Data remains in the current browser on the current device; there is no online account or cross-device sync.