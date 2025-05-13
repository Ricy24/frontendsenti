import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
import { auth } from "../firebase/firebase";

const Auth: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRegister, setIsRegister] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        console.log("Usuario registrado:", userCredential.user);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        console.log("Logueado con email:", userCredential.user);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      console.log("Logueado con Google:", userCredential.user);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background-light">
      <h2 className="text-2xl font-bold text-primary">
        {isRegister ? "Registrarse" : "Iniciar Sesión"}
      </h2>
      <form onSubmit={handleAuth} className="flex flex-col gap-4 mt-4 w-80">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="p-2 border rounded w-full"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          className="p-2 border rounded w-full"
        />
        <button type="submit" className="p-2 bg-primary text-white rounded w-full">
          {isRegister ? "Registrarse" : "Iniciar sesión"}
        </button>
      </form>
      <button onClick={handleGoogleLogin} className="mt-4 p-2 bg-secondary text-white rounded w-80">
        Iniciar con Google
      </button>
      {error && <p className="text-red-500 mt-4">{error}</p>}
      <p className="mt-4 text-sm text-gray-600 cursor-pointer" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "¿Ya tienes una cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate"}
      </p>
    </div>
  );
};

export default Auth;
