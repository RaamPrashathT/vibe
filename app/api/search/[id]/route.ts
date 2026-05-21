import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const searchId = resolvedParams.id;

    if (!searchId) {
      return NextResponse.json({ error: "Missing search ID" }, { status: 400 });
    }

    // 1. Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (process.env.NODE_ENV === "production" && adminAuth) {
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return NextResponse.json({ error: "Unauthorized: Missing token" }, { status: 401 });
      }
      const idToken = authHeader.split("Bearer ")[1];
      try {
        await adminAuth.verifyIdToken(idToken);
      } catch {
        return NextResponse.json({ error: "Unauthorized: Invalid token" }, { status: 401 });
      }
    }

    // 2. Fetch search from Firestore
    if (!adminDb) {
      return NextResponse.json({ error: "Firestore database not available" }, { status: 500 });
    }

    const docRef = adminDb.collection("searches").doc(searchId);
    const docSnap = await docRef.get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: "Search details not found" }, { status: 404 });
    }

    const searchData = docSnap.data();

    return NextResponse.json({
      success: true,
      results: searchData,
    });
  } catch (error: unknown) {
    console.error("Fetch search ID error:", error);
    const err = error as Error;
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
