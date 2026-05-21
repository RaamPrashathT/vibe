# TripSearch — Architecture Specification

## Stack

- Next.js 15 App Router
- TypeScript
- Firebase Auth
- Firestore
- Firebase App Hosting
- Tailwind CSS v4
- globe.gl

---

## Folder Structure

```txt
app/
components/
lib/
spec/


## Key Directories
app/

Routes and API handlers.

components/

UI components only.

lib/firebase/

Firebase client + admin setup.

lib/price-engine/

Flight fetching, hotel fetching, combinations.

spec/

Project documentation.

Server Architecture

Use:

Next.js Route Handlers

Do NOT use:

Express
Firebase Functions
Supabase
external backend servers
Environment Variables

Client:

NEXT_PUBLIC_FIREBASE_*

Server only:

SERPAPI_API_KEY
RAPIDAPI_KEY
FIREBASE_SERVICE_ACCOUNT_JSON

Never expose server secrets.

Globe Rules
dynamically import globe.gl
disable SSR
explicit width/height required
Deployment

Platform:

Firebase App Hosting

Use:

Node.js 20 runtime
Performance Constraints
maximum 5 flights
maximum 5 hotels
maximum 25 combinations

No pagination required.


