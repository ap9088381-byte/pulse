import { Platform } from 'react-native';
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB2owwHT9Fh5QjkbtbjOl9vYm2-u-k63oI",
  authDomain: "pulse-df2cd.firebaseapp.com",
  projectId: "pulse-df2cd",
  storageBucket: "pulse-df2cd.firebasestorage.app",
  messagingSenderId: "1035380461068",
  appId: "1:1035380461068:web:c0ed14cc51c0116332a829",
  measurementId: "G-JHY6N0Z7D1"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth & Firestore
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize Analytics conditionally based on environment support
let analytics: any = null;
isSupported().then((supported) => {
  if (supported) {
    analytics = getAnalytics(app);
  }
}).catch(() => {
  // Handle any initialization issues gracefully
});

export { app, auth, db, analytics };
