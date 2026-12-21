import { initializeApp, getApps, getApp } from "firebase/app";

import {
  browserPopupRedirectResolver,
  connectAuthEmulator,
  getAuth,
  initializeAuth,
  inMemoryPersistence
} from "firebase/auth";

import {
  getFirestore,
  connectFirestoreEmulator
} from "firebase/firestore";

import {
  getStorage,
  connectStorageEmulator
} from "firebase/storage";

const firebaseConfig = {
  apiKey: "demo-api-key",
  authDomain: "demo-local-app.firebaseapp.com",
  projectId: "demo-local-app",
  storageBucket: "demo-local-app.appspot.com",
  appId: "demo-app-id"
};

const isNewApp = getApps().length === 0;

const app = isNewApp
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth = isNewApp
  ? initializeAuth(app, {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    })
  : getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

if (isNewApp) {
  connectAuthEmulator(auth, `http://127.0.0.1:${process.env.NEXT_PUBLIC_FIREBASE_AUTH_PORT ?? "9099"}`);
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
}

export default app;