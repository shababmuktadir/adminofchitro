// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCM7p8dZRvfgwLw0BQtjtMQUziJbC4h080",
  authDomain: "chitro-56553.firebaseapp.com",
  projectId: "chitro-56553",
  storageBucket: "chitro-56553.firebasestorage.app",
  messagingSenderId: "779206051742",
  appId: "1:779206051742:web:192172519224bbc3bc788f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication & Firestore Database and Export them
export const auth = getAuth(app);
export const db = getFirestore(app);