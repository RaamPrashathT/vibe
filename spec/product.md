# TripSearch — Product Specification

## Product Summary

TripSearch is a single-session trip cost calculator.

The user enters:
- origin city
- destination city
- departure date
- return date
- traveler count

The app:
1. Fetches 3–5 real flight options
2. Fetches 3–5 real hotel options
3. Computes every flight × hotel combination
4. Ranks combinations cheapest → most expensive
5. Displays results in a split-layout explorer UI
6. Shows a live animated 3D globe flight path

No alerts.
No subscriptions.
No cron jobs.
No background workers.

One search = one result set.

---

## Core Features

### Flights
- SerpAPI Google Flights
- Real prices
- 3–5 options maximum
- Show layovers, duration, stops, booking links

### Hotels
- RapidAPI Hotels.com Provider
- Real prices
- Hotel images
- Guest ratings
- Amenities
- 3–5 hotel options maximum

### Combination Engine
- Generate cartesian product of all flights × hotels
- Maximum 25 combinations
- Sort by total USD cost ascending

### Globe Visualization
- globe.gl
- Animated flight arc
- Pulsing destination markers
- Slow auto-rotation

---

## UX Flow

### Homepage
- Full-screen globe background
- Floating centered search card

### Loading State
- Full-screen animated loading
- No spinner
- Sequential loading messages

### Results Page
- Desktop:
  - 30% sidebar
  - 70% detail view
- Mobile:
  - bottom drawer combo selector
  - swipe navigation

---

## Authentication

Firebase Auth:
- Google OAuth
- Email/password

Protected routes:
- `/results/*`

---

## Out of Scope (V1)

- price alerts
- booking engine
- multi-city trips
- visa information
- car rentals
- budgeting tools
- offline support

---

## State Management

- Use local React state where possible
- Use Firestore as source of truth
- Do not introduce Redux, Zustand, MobX, or React Query
- Results page state should stay client-local

---

## MCP / Agent Permissions

The coding agent is allowed to:
- initialize Firebase App Hosting
- configure Firestore
- configure Firebase Auth
- install dependencies
- modify firebase.json and apphosting.yaml
- create/update TypeScript files
- run npm install
- run Firebase CLI commands

The coding agent must NEVER:
- hardcode secrets
- expose server-side environment variables
- commit secrets to git