// src/components/SecureComponent.tsx
import React, { useEffect, useState } from 'react';
import { getSecureData } from '../services/api';
import { auth } from '../firebase/firebase';

const SecureComponent: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSecureData = async () => {
      try {
        // Obtén el token del usuario autenticado en Firebase
        const token = await auth.currentUser?.getIdToken();
        if (!token) {
          setError('Usuario no autenticado');
          return;
        }
        // Llama al endpoint seguro de tu backend enviando el token en el header
        const secureData = await getSecureData(token);
        setData(secureData);
      } catch (err: any) {
        setError(err.message || 'Error al obtener datos seguros');
      }
    };

    fetchSecureData();
  }, []);

  return (
    <div>
      {error ? <p>{error}</p> : <p>{data ? data.message : 'Cargando datos seguros...'}</p>}
    </div>
  );
};

export default SecureComponent;
