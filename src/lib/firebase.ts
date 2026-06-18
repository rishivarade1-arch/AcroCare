import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';

const firebaseConfig = {
  projectId: "data-enigma-mlrqd",
  appId: "1:308346688445:web:e34a7ec9cb938a9318b8d4",
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: "data-enigma-mlrqd.firebaseapp.com",
  storageBucket: "data-enigma-mlrqd.firebasestorage.app",
  messagingSenderId: "308346688445",
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Use Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Initialize Firestore with custom Database ID
const dbId = "ai-studio-e054b001-9d9d-46ee-aae1-ddc4757e932a";
export const db = getFirestore(app, dbId);

export {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider
};
export type { User };
