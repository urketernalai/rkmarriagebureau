import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';

/**
 * Firebase Client Configuration for RK Marriage Bureau
 */
export const firebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyBpI749hStV3Ck8gLhWp3GR3Z-cfJFmMwA',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'rkmarriagebureau.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'rkmarriagebureau',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'rkmarriagebureau.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '1000909676050',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:1000909676050:web:1e5cb065c30f557318c2cb',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-HBSM773PXW',
};

export function getFirebaseClientApp(): FirebaseApp | null {
  if (typeof window === 'undefined' || !firebaseClientConfig.apiKey || !firebaseClientConfig.projectId) {
    return null;
  }
  return getApps().length > 0 ? getApp() : initializeApp(firebaseClientConfig);
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseClientApp();
  if (!app) return null;
  return getAuth(app);
}
