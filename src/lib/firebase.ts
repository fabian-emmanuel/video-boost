// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "videoboost-wtruw",
  appId: "1:841606617774:web:68739a5d5337cc773ceb3f",
  storageBucket: "videoboost-wtruw.firebasestorage.app",
  apiKey: "AIzaSyDc5XMSW5DVJpjab72rSqlIkuwYyUVoypw",
  authDomain: "videoboost-wtruw.firebaseapp.com",
  messagingSenderId: "841606617774",
  measurementId: "",
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app, {
  persistence: undefined,
  authDomain: firebaseConfig.authDomain,
});


export { app, auth };
