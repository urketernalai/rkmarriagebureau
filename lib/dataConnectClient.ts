import { DataConnect, connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@rkmarriagebureau/dataconnect';
import { getFirebaseClientApp } from './firebaseClient';

let dataConnectInstance: DataConnect | null = null;
let emulatorConnected = false;

/**
 * Returns the initialized Firebase Data Connect (SQL Connect) client
 * bound to the connected Firebase project (rkmarriagebureau).
 */
export function getRkDataConnect(): DataConnect | null {
  const app = getFirebaseClientApp();
  if (!app) {
    return null;
  }

  if (!dataConnectInstance) {
    dataConnectInstance = getDataConnect(app, connectorConfig);
  }

  if (
    !emulatorConnected &&
    typeof window !== 'undefined' &&
    process.env.NEXT_PUBLIC_DATACONNECT_EMULATOR === 'true'
  ) {
    try {
      connectDataConnectEmulator(dataConnectInstance, 'localhost', 9399);
      emulatorConnected = true;
    } catch {
      // Ignore if already connected during HMR
    }
  }

  return dataConnectInstance;
}

export { connectorConfig };
