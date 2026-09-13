// ═══════════════════════════════════════════════════════════
// FIREBASE CONFIGURATION
// ═══════════════════════════════════════════════════════════

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-storage.js";

// ═══════════════════════════════════════════════════════════
// FIREBASE CONFIG (Aapki config)
// ═══════════════════════════════════════════════════════════
const firebaseConfig = {
  apiKey: "AIzaSyBD_Ypm_yAKdxIUzc6RX58iHNkerHmDySc",
  authDomain: "maasty-portfolio.firebaseapp.com",
  projectId: "maasty-portfolio",
  storageBucket: "maasty-portfolio.firebasestorage.app",
  messagingSenderId: "570157224021",
  appId: "1:570157224021:web:8a3f970a06f1465e98c4dc"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// ═══════════════════════════════════════════════════════════
// ANONYMOUS AUTHENTICATION
// ═══════════════════════════════════════════════════════════
let currentUser = null;

signInAnonymously(auth)
  .then((userCredential) => {
    currentUser = userCredential.user;
    console.log('✅ Firebase Auth: Anonymous user signed in', currentUser.uid);
  })
  .catch((error) => {
    console.error('❌ Firebase Auth error:', error);
  });

onAuthStateChanged(auth, (user) => {
  currentUser = user;
  if (user) {
    console.log('👤 User logged in:', user.uid);
  } else {
    console.log('🚪 User logged out');
  }
});

// ═══════════════════════════════════════════════════════════
// EXPORTS
// ═══════════════════════════════════════════════════════════
export {
  app,
  auth,
  db,
  storage,
  currentUser,
  // Firestore functions
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  // Storage functions
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
};