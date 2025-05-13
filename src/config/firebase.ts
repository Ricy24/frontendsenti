import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Tu configuración de Firebase (de la consola de Firebase)
const firebaseConfig = {
  apiKey: "AIzaSyAWuOYiq12TwmVqyQ6PE3cYmgfSCsSlPXo",
  authDomain: "psicologia-90c50.firebaseapp.com",
  projectId: "psicologia-90c50",
  storageBucket: "psicologia-90c50.firebasestorage.app",
  messagingSenderId: "683578065094",
  appId: "1:683578065094:web:9c028d4905545c935917c7",
  measurementId: "G-XVPCK45725"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const analytics = getAnalytics(app);

// Configurar el proveedor de Google
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export default app;