import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp 
} from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Afjal Hub Firebase Configuration provided by user
const firebaseConfig = {
  apiKey: "AIzaSyBORUw2qAgUxsFVw2zeYymDfHzu1xYRR1A",
  authDomain: "afjal-hub.firebaseapp.com",
  projectId: "afjal-hub",
  storageBucket: "afjal-hub.firebasestorage.app",
  messagingSenderId: "759845768372",
  appId: "1:759845768372:web:1cd7f0e9a9384f9b76dbe1",
  measurementId: "G-FYJGP114K6"
};

// Initialize Firebase Core
export const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication & Google Provider
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Initialize Cloud Firestore Database
export const db = getFirestore(app);

// Initialize Analytics conditionally (only in supported browser environments)
export let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Ignore analytics init failure in sandbox
  });
}

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  addDoc,
  serverTimestamp
};
