import * as admin from "firebase-admin";

if (!admin.apps.length) {
  const serviceAccountVar = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (serviceAccountVar) {
    try {
      // Next.js dotenv converts \\n → actual newlines in env values.
      // JSON.parse rejects literal newlines inside strings, so we restore them.
      const sanitized = serviceAccountVar.replace(/\n/g, "\\n");
      const serviceAccount = JSON.parse(sanitized);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:", e);
      admin.initializeApp();
    }
  } else {
    // Falls back to Google Application Default Credentials (ADC) if available,
    // which is the default for Firebase App Hosting / Google Cloud environments
    try {
      admin.initializeApp();
    } catch (e) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("Firebase Admin could not be initialized. Using dummy credentials in development.");
      } else {
        throw e;
      }
    }
  }
}

// Safely export services (handle uninitialized case in local dev gracefully)
const getAdminFirestore = (): admin.firestore.Firestore | null => {
  try {
    return admin.firestore();
  } catch (e) {
    console.error("Firestore Admin not initialized:", e);
    return null;
  }
};

const getAdminAuth = (): admin.auth.Auth | null => {
  try {
    return admin.auth();
  } catch (e) {
    console.error("Auth Admin not initialized:", e);
    return null;
  }
};

export const adminDb = getAdminFirestore();
export const adminAuth = getAdminAuth();
