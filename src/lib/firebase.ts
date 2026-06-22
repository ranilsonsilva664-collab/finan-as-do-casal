// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCQlrgWJJ71Zfyty_-SOKK2LEQfbN-JKCI",
  authDomain: "finan-cc9f9.firebaseapp.com",
  projectId: "finan-cc9f9",
  storageBucket: "finan-cc9f9.firebasestorage.app",
  messagingSenderId: "280692670974",
  appId: "1:280692670974:web:120545a40c99400c5100af",
  measurementId: "G-2XM3JLY09Z"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
