import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // Ye line add ki
import { getDatabase } from "firebase/database"; // Ye line add ki

const firebaseConfig = {
  apiKey: "AIzaSyCJagtoTndMe2gW-Z6wQ7GPlmnaioO440E",
  authDomain: "cardgamemobile-a343f.firebaseapp.com",
  databaseURL: "https://cardgamemobile-a343f-default-rtdb.firebaseio.com",
  projectId: "cardgamemobile-a343f",
  storageBucket: "cardgamemobile-a343f.firebasestorage.app",
  messagingSenderId: "502798566986",
  appId: "1:502798566986:web:a4b683fae09951de9808b3",
  measurementId: "G-1EZXMB8PHK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Inhe EXPORT karna zaroori hai taaki Signup/Login kaam karein
export const auth = getAuth(app);
export const db = getDatabase(app);
