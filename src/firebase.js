import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getDatabase } from "firebase/database";

// Firebase web config is meant to be public: access is controlled by
// database.rules.json, not by keeping these values secret.
const firebaseConfig = {
  apiKey: "AIzaSyBjWUav_w8fhFhRKNG1LP2MazYDxLEloQI",
  authDomain: "sliceline-4eb0d.firebaseapp.com",
  databaseURL: "https://sliceline-4eb0d.firebaseio.com",
  projectId: "sliceline-4eb0d",
  storageBucket: "sliceline-4eb0d.appspot.com",
  messagingSenderId: "86810704504",
  appId: "1:86810704504:web:2539599e4884455493cb8d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const database = getDatabase(app);
