import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';

/**
 * Firebase Client Configuration for RK Marriage Bureau
 */
export const firebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'AIzaSyA1amm67ow24GN8yoqnjtdbLVnB9gX-IYY',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'rk-marriage-bureau.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'rk-marriage-bureau',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'rk-marriage-bureau.firebasestorage.app',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '90182957866',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:90182957866:web:cd00be1e2a1999f18d7c53',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || 'G-TW657GJPQJ',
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
