// frontend/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleOAuthProvider } from '@react-oauth/google';
import {
  createRoutesFromChildren,
  createRoutesFromElements,
  UNSAFE_enhanceManualRouteObjects,
} from 'react-router-dom';
import App from './App.tsx';
import './index.css';

// Configurar las flags de React Router v7
const router = {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  },
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
);