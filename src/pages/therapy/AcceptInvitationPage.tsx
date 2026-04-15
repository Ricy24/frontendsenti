import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useAuthentication } from '../../context/AuthenticationContext';
import { joinTherapyByToken, getTherapyByToken } from '../../services/api/therapyApi';

interface TherapyDetails {
  id: number;
  nombre: string;
  descripcion: string;
  tipo: string;
  creado_por: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
  fecha_creacion: string;
}

const AcceptInvitationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [therapy, setTherapy] = useState<TherapyDetails | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthentication();

  useEffect(() => {
    const fetchTherapyDetails = async () => {
      if (!token) {
        setError('Token de invitación no proporcionado');
        setIsLoading(false);
        return;
      }

      try {
        // Si el usuario no está autenticado, redirigir al login con el token
        if (!isAuthenticated) {
          navigate(`/auth?redirect=/accept-invitation?token=${encodeURIComponent(token)}`);
          return;
        }

        // Obtener detalles de la terapia
        const response = await getTherapyByToken(token);
        setTherapy(response.data);
      } catch (err: any) {
        console.error('Error al obtener detalles de la terapia:', err);
        const errorMessage = err.response?.data?.error || 'Error al cargar los detalles de la terapia';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTherapyDetails();
  }, [token, isAuthenticated, navigate]);

  const handleAccept = async () => {
    if (!token) {
      console.error('No se encontró el token de invitación');
      toast.error('No se pudo procesar la invitación. Por favor, intenta nuevamente.');
      return;
    }
    
    setIsProcessing(true);
    console.log('Iniciando proceso de aceptación de invitación con token:', token);
    
    try {
      console.log('Llamando a joinTherapyByToken...');
      const response = await joinTherapyByToken(token);
      console.log('Respuesta de joinTherapyByToken:', response);
      
      // Verificar si la respuesta es exitosa (puede variar según tu API)
      if (response) {
        console.log('Invitación aceptada exitosamente, redirigiendo...');
        toast.success('¡Te has unido exitosamente a la terapia!');
        // Recargar la página para asegurar que los datos se actualicen
        window.location.href = '/dashboard/therapy';
      } else {
        console.warn('La respuesta de joinTherapyByToken no contiene datos:', response);
        toast.error('No se pudo completar la acción. Por favor, inténtalo de nuevo.');
      }
    } catch (err: any) {
      console.error('Error al aceptar la invitación:', err);
      // Manejar diferentes tipos de errores
      let errorMessage = 'Error al aceptar la invitación';
      
      if (err.response) {
        // Error del servidor con respuesta
        console.error('Error del servidor:', err.response.data);
        errorMessage = err.response.data.error || errorMessage;
      } else if (err.request) {
        // La petición fue hecha pero no se recibió respuesta
        console.error('No se recibió respuesta del servidor');
        errorMessage = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión.';
      } else {
        // Error al configurar la petición
        console.error('Error al configurar la petición:', err.message);
        errorMessage = `Error: ${err.message}`;
      }
      
      toast.error(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = () => {
    // Redirigir al dashboard con un mensaje
    toast.success('Has rechazado la invitación a la terapia');
    navigate('/dashboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-700">Cargando detalles de la terapia...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-md text-center">
          <div className="text-red-500 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error al procesar la invitación</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (!therapy) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-md text-center">
          <div className="text-yellow-500 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Invitación no válida</h2>
          <p className="text-gray-600 mb-6">No se encontraron detalles de la terapia o la invitación ha expirado.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 bg-gradient-to-r from-purple-600 to-indigo-600">
            <h3 className="text-lg leading-6 font-medium text-white">Invitación a Terapia</h3>
            <p className="mt-1 max-w-2xl text-sm text-purple-100">
              Has sido invitado a unirte a una sesión de terapia grupal
            </p>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200">
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Terapia</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{therapy.nombre}</dd>
              </div>
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Tipo</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 capitalize">
                  {therapy.tipo}
                </dd>
              </div>
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Invitado por</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {therapy.creado_por.first_name} {therapy.creado_por.last_name} (@{therapy.creado_por.username})
                </dd>
              </div>
              <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Descripción</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {therapy.descripcion || 'No hay descripción disponible'}
                </dd>
              </div>
            </dl>
          </div>
          <div className="px-4 py-4 bg-gray-50 text-right sm:px-6">
            <button
              onClick={handleReject}
              disabled={isProcessing}
              className="mr-3 inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
            >
              Rechazar
            </button>
            <button
              onClick={handleAccept}
              disabled={isProcessing}
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
            >
              {isProcessing ? 'Uniéndote...' : 'Aceptar invitación'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcceptInvitationPage;
