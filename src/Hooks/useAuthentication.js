import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../firebase";

// loggedIn is "loading" until Firebase reports, then a User or null.
export function useAuthentication() {
  const [authenticated, setAuthenticated] = useState("loading");

  async function login() {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      // Closing the popup is not an error worth reporting.
      if (
        error.code !== "auth/popup-closed-by-user" &&
        error.code !== "auth/cancelled-popup-request"
      ) {
        console.error("Login failed:", error);
        alert("Sorry, we couldn't log you in. Please try again.");
      }
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => setAuthenticated(user || null),
      (error) => {
        console.error(error);
        setAuthenticated(null);
      }
    );
    return unsubscribe;
  }, []);

  return { login, logout, loggedIn: authenticated };
}
