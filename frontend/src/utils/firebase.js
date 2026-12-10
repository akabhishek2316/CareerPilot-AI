// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider } from "firebase/auth"

const firebaseConfig = {
  apiKey: "AIzaSyBvBdg6mqa0H3LaoJ5dpNxWhcb-FgKVCrM",
  authDomain: "careerpilot-ai-e57a8.firebaseapp.com",
  projectId: "careerpilot-ai-e57a8",
  storageBucket: "careerpilot-ai-e57a8.firebasestorage.app",
  messagingSenderId: "488487303692",
  appId: "1:488487303692:web:58be1c171b2f7e4b58cc29"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth, provider}
