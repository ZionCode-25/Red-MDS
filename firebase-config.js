// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js";

// Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBwi-MB5SC17HuIgJUPOfhQJ3FEE7bqK78",
  authDomain: "iglesia-mds.firebaseapp.com",
  projectId: "iglesia-mds",
  storageBucket: "iglesia-mds.firebasestorage.app",
  messagingSenderId: "466561017934",
  appId: "1:466561017934:web:6d7fcdd531e1dd64767b1f",
  measurementId: "G-HVSDCCEGYF",
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios de Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
