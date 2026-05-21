import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { searchTrip } from "@/lib/price-engine/engine";

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user using Firebase Admin SDK
    const authHeader = req.headers.get("Authorization");
    let userId = "anonymous";

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const idToken = authHeader.split("Bearer ")[1];
      if (adminAuth) {
        try {
          const decodedToken = await adminAuth.verifyIdToken(idToken);
          userId = decodedToken.uid;
        } catch (e) {
          console.error("Firebase token verification failed:", e);
          return NextResponse.json({ error: "Unauthorized: Invalid token" }, { status: 401 });
        }
      } else {
        // Fallback in dev if Admin SDK is not fully credentialed
        console.warn("Firebase Admin Auth not initialized. Defaulting to dev_user.");
        userId = "dev_user";
      }
    } else {
      // Enforce auth in production. Let dev bypass for ease of local mock testing.
      if (process.env.NODE_ENV === "production" && adminAuth) {
        return NextResponse.json({ error: "Unauthorized: Missing token" }, { status: 401 });
      }
      userId = "dev_user_bypass";
    }

    // 2. Parse request body
    const body = await req.json();
    const { origin, destination, departureDate, returnDate, travelerCount } = body;

    if (!origin || !destination || !departureDate || !returnDate || !travelerCount) {
      return NextResponse.json({ error: "Missing required search parameters" }, { status: 400 });
    }

    const parsedTravelers = parseInt(String(travelerCount), 10);
    if (isNaN(parsedTravelers) || parsedTravelers < 1) {
      return NextResponse.json({ error: "Invalid traveler count" }, { status: 400 });
    }

    // 3. Execute combination engine
    const searchResults = await searchTrip({
      origin,
      destination,
      departureDate,
      returnDate,
      travelerCount: parsedTravelers,
    });

    // 4. Save results to Firestore
    if (adminDb) {
      try {
        await adminDb.collection("searches").doc(searchResults.id).set({
          ...searchResults,
          userId,
        });
      } catch (e) {
        console.error("Firestore Admin save failed:", e);
        // Do not fail the request if database save fails, but log it
      }
    } else {
      console.warn("Firestore Admin not initialized. Search result not persisted to database.");
    }

    // 5. Return search metadata and results
    return NextResponse.json({
      success: true,
      searchId: searchResults.id,
      results: searchResults,
    });
  } catch (error: unknown) {
    console.error("Search API handler error:", error);
    const err = error as Error;
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
