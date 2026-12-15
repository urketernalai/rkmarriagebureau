/**
 * Firebase Cloud Database Integration (Native REST Client)
 * Connects to Google Cloud Firestore & Firebase Realtime Database
 * Works seamlessly in Node.js & Next.js without requiring external npm packages.
 */

export interface FirebaseConfig {
  projectId: string;
  apiKey: string;
  databaseUrl?: string;
  authDomain?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
  measurementId?: string;
}

export function getFirebaseConfig(): FirebaseConfig {
  return {
    projectId: process.env.FIREBASE_PROJECT_ID || 'rk-marriage-bureau',
    apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyA1amm67ow24GN8yoqnjtdbLVnB9gX-IYY',
    databaseUrl: process.env.FIREBASE_DATABASE_URL || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || 'rk-marriage-bureau.firebaseapp.com',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'rk-marriage-bureau.firebasestorage.app',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '90182957866',
    appId: process.env.FIREBASE_APP_ID || '1:90182957866:web:cd00be1e2a1999f18d7c53',
    measurementId: process.env.FIREBASE_MEASUREMENT_ID || 'G-TW657GJPQJ',
  };
}

export function isFirebaseConfigured(): boolean {
  const { projectId, apiKey } = getFirebaseConfig();
  return Boolean(projectId && apiKey && projectId.trim().length > 0);
}

// Convert native JavaScript object to Firestore REST format
export function toFirestoreFields(data: Record<string, any>): Record<string, any> {
  const fields: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) {
      fields[key] = { nullValue: null };
    } else if (typeof value === 'string') {
      fields[key] = { stringValue: value };
    } else if (typeof value === 'boolean') {
      fields[key] = { booleanValue: value };
    } else if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        fields[key] = { integerValue: value.toString() };
      } else {
        fields[key] = { doubleValue: value };
      }
    } else if (value instanceof Date) {
      fields[key] = { timestampValue: value.toISOString() };
    } else if (Array.isArray(value)) {
      fields[key] = {
        arrayValue: {
          values: value.map((item) => {
            if (typeof item === 'object' && item !== null) {
              return { mapValue: { fields: toFirestoreFields(item) } };
            }
            return { stringValue: String(item) };
          }),
        },
      };
    } else if (typeof value === 'object') {
      fields[key] = {
        mapValue: {
          fields: toFirestoreFields(value),
        },
      };
    }
  }

  return fields;
}

// Convert Firestore REST document back to native JavaScript object
export function fromFirestoreFields(fields: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};

  for (const [key, valObj] of Object.entries(fields)) {
    if ('stringValue' in valObj) {
      result[key] = valObj.stringValue;
    } else if ('integerValue' in valObj) {
      result[key] = parseInt(valObj.integerValue, 10);
    } else if ('doubleValue' in valObj) {
      result[key] = valObj.doubleValue;
    } else if ('booleanValue' in valObj) {
      result[key] = valObj.booleanValue;
    } else if ('timestampValue' in valObj) {
      result[key] = new Date(valObj.timestampValue);
    } else if ('nullValue' in valObj) {
      result[key] = null;
    } else if ('arrayValue' in valObj) {
      const values = valObj.arrayValue.values || [];
      result[key] = values.map((v: any) => {
        if ('mapValue' in v) return fromFirestoreFields(v.mapValue.fields || {});
        if ('stringValue' in v) return v.stringValue;
        return v;
      });
    } else if ('mapValue' in valObj) {
      result[key] = fromFirestoreFields(valObj.mapValue.fields || {});
    }
  }

  return result;
}

/**
 * Test Firebase Connection
 */
export async function testFirebaseConnection(): Promise<{
  success: boolean;
  message: string;
  projectId?: string;
  statusCode?: number;
  error?: string;
}> {
  const config = getFirebaseConfig();

  if (!config.projectId) {
    return {
      success: false,
      message: 'Firebase Project ID is not configured. Add FIREBASE_PROJECT_ID in your .env file.',
    };
  }

  try {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents`
    );
    if (config.apiKey) {
      url.searchParams.set('key', config.apiKey);
    }

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    const text = await res.text();
    let data: any = {};
    try {
      data = JSON.parse(text);
    } catch {
      data = { rawText: text };
    }

    if (res.ok) {
      return {
        success: true,
        message: `Successfully connected to Firebase Firestore project "${config.projectId}"!`,
        projectId: config.projectId,
        statusCode: res.status,
      };
    } else if (res.status === 404) {
      return {
        success: false,
        message: `Firebase project "${config.projectId}" is found, but Firestore Database is not initialized yet. In Firebase Console (console.firebase.google.com), click "Firestore Database" → "Create database".`,
        projectId: config.projectId,
        statusCode: 404,
      };
    } else {
      return {
        success: false,
        message: data.error?.message || `Firebase returned status ${res.status}`,
        projectId: config.projectId,
        statusCode: res.status,
        error: data.error?.message || text.slice(0, 200),
      };
    }
  } catch (err: any) {
    return {
      success: false,
      message: `Failed to connect to Firebase: ${err.message}`,
      projectId: config.projectId,
      error: err.message,
    };
  }
}

/**
 * Save / Upsert Document in Firestore Collection
 */
export async function saveFirestoreDocument(
  collectionName: string,
  docId: string,
  data: Record<string, any>
): Promise<{ success: boolean; data?: any; error?: string }> {
  const config = getFirebaseConfig();

  if (!config.projectId) {
    return { success: false, error: 'Firebase not configured' };
  }

  try {
    const firestoreFields = toFirestoreFields(data);
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${collectionName}/${docId}`
    );
    if (config.apiKey) {
      url.searchParams.set('key', config.apiKey);
    }

    const res = await fetch(url.toString(), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: firestoreFields }),
    });

    const text = await res.text();
    let resData: any = {};
    try {
      resData = JSON.parse(text);
    } catch {
      resData = { rawText: text };
    }

    if (!res.ok) {
      return { success: false, error: resData.error?.message || `Firestore error (HTTP ${res.status})` };
    }

    return { success: true, data: resData };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Retrieve Document from Firestore
 */
export async function getFirestoreDocument(
  collectionName: string,
  docId: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  const config = getFirebaseConfig();

  if (!config.projectId) {
    return { success: false, error: 'Firebase not configured' };
  }

  try {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${collectionName}/${docId}`
    );
    if (config.apiKey) {
      url.searchParams.set('key', config.apiKey);
    }

    const res = await fetch(url.toString());
    const text = await res.text();
    let resData: any = {};
    try {
      resData = JSON.parse(text);
    } catch {
      resData = { rawText: text };
    }

    if (!res.ok) {
      return { success: false, error: resData.error?.message || 'Document not found' };
    }

    return { success: true, data: fromFirestoreFields(resData.fields || {}) };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * List Documents in a Firestore Collection
 */
export async function listFirestoreDocuments(
  collectionName: string
): Promise<{ success: boolean; documents: any[]; error?: string }> {
  const config = getFirebaseConfig();

  if (!config.projectId) {
    return { success: false, documents: [], error: 'Firebase not configured' };
  }

  try {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents/${collectionName}`
    );
    if (config.apiKey) {
      url.searchParams.set('key', config.apiKey);
    }

    const res = await fetch(url.toString());
    const text = await res.text();
    let resData: any = {};
    try {
      resData = JSON.parse(text);
    } catch {
      resData = { rawText: text };
    }

    if (!res.ok) {
      return { success: false, documents: [], error: resData.error?.message || `Firestore error (HTTP ${res.status})` };
    }

    const documents = (resData.documents || []).map((doc: any) => ({
      _id: doc.name?.split('/').pop(),
      ...fromFirestoreFields(doc.fields || {}),
    }));

    return { success: true, documents };
  } catch (err: any) {
    return { success: false, documents: [], error: err.message };
  }
}
