import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';


const Dashboard: React.FC = () => {
  const { isAuthenticated } = useApp();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      // Aquí tus llamadas a la API
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setError('No se pudieron cargar los datos. Por favor, verifica tu conexión.');
      toast.error('Error al cargar el dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  if (loading) {
    return <div>Cargando...</div>;
  }

  // ... resto del componente
};

export default Dashboard;
