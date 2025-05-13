import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import GoogleAuth from '../../components/auth/GoogleAuth';

const GoogleAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useApp();

  useEffect(() => {
    // Si el usuario ya está autenticado, redirigir al dashboard
    if (user) {
      navigate('/dashboard');
    }

    // Procesar código de autorización si existe
    const code = searchParams.get('code');
    if (code) {
      console.log('Google Auth Code:', code);
      // Aquí podrías implementar lógica adicional si es necesario
    }
  }, [user, navigate, searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8 bg-white p-8 rounded-xl shadow-lg">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Autenticación con Google</h2>
          <p className="mt-2 text-gray-600">Continúa con tu cuenta de Google</p>
        </div>
        <div className="mt-8">
          <GoogleAuth />
        </div>
      </div>
    </div>
  );
};

export default GoogleAuthPage;
