/**
 * Firebase configuration
 * Replace with your actual Firebase config from the Firebase Console
 */
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBCyvYEizQ_yNDR3elE8BwIx-OVWIwf9lw",
  authDomain: "quizzer-446df.firebaseapp.com",
  projectId: "quizzer-446df",
  storageBucket: "quizzer-446df.firebasestorage.app",
  messagingSenderId: "248440282912",
  appId: "1:248440282912:web:43d5bb3d3dd10963f3c145",
  measurementId: "G-313WV48FZG"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged };
