/**
 * Firebase Authentication Service
 * Handles Firebase Auth integration with local JWT token exchange
 */
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged } from "../firebase";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/**
 * Sign in with Google using Firebase
 */
export const signInWithGoogle = async () => {
  try {
    console.log("Starting Google sign-in...");
    const result = await signInWithPopup(auth, googleProvider);
    console.log("Google sign-in result:", result);
    const user = result.user;
    
    // Get Firebase ID token
    const idToken = await user.getIdToken();
    console.log("Firebase ID token:", idToken);
    
    // Exchange with backend for local JWT token
    const response = await axios.post(`${API_URL}/api/firebase/exchange-token`, {
      id_token: idToken
    });
    console.log("Token exchange response:", response.data);
    
    // Store local JWT token
    localStorage.setItem("token", response.data.access_token);
    
    return {
      success: true,
      user: response.data.user,
      token: response.data.access_token
    };
  } catch (error) {
    console.error("Google sign-in error:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error message:", error.message);
    return {
      success: false,
      error: error.response?.data?.detail || error.message || "Google sign-in failed"
    };
  }
};

/**
 * Sign out from Firebase and local session
 */
export const signOutUser = async () => {
  try {
    await signOut(auth);
    localStorage.removeItem("token");
    return { success: true };
  } catch (error) {
    console.error("Sign out error:", error);
    return { success: false, error: error.message };
  }
};

/**
 * Listen to auth state changes
 */
export const onAuthChange = (callback) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const idToken = await user.getIdToken();
      callback({ user, idToken });
    } else {
      callback({ user: null, idToken: null });
    }
  });
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  return auth.currentUser !== null;
};

/**
 * Get current Firebase user
 */
export const getCurrentUser = () => {
  return auth.currentUser;
};
