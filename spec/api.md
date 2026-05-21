# TripSearch — API Specification

## APIs

### Flights
Provider:
- SerpAPI Google Flights

Endpoint:
- https://serpapi.com/search.json

Parameters:
- engine=google_flights
- departure_id
- arrival_id
- outbound_date
- return_date
- adults
- currency=USD

---

### Hotels
Provider:
- RapidAPI Hotels.com Provider v2

Step 1:
- resolve regionId

Step 2:
- fetch hotels

Requirements:
- include hotel images
- include ratings
- include amenities
- sort by price low to high

---

## Currency

- USD base currency
- INR conversion via fixed constant
- no live FX APIs

---

## Combination Logic

Generate:
- every flight × hotel pair

Sort:
- ascending totalUSD

Maximum:
- 25 combinations

---

## Firestore

Collection:
- searches/{searchId}

Document stores:
- form inputs
- flights[]
- hotels[]
- combinations[]
- metadata

---

## Authentication

Use Firebase Auth ID token.

All API routes must:
- verify token server-side
- use Firebase Admin SDK

---

## Backend Rules

- No Firebase Cloud Functions
- Use Next.js Route Handlers only
- All secrets remain server-side