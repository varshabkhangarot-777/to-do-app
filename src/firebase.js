import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBHZKdYsUdu6wxChzeqHhaPeMK0b6Trmrw",
  authDomain: "todo--app-23c26.firebaseapp.com",
  projectId: "todo--app-23c26",
  storageBucket: "todo--app-23c26.firebasestorage.app",
  messagingSenderId: "46197304868",
  appId: "1:46197304868:web:b34349fa3c64ca8eebf2b1",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;