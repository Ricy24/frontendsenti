// src/pages/spotyfi/SpotifyWrappedLoadingPage.tsx
import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { associateSpotifyToken, fetchSpotifyWrappedData, SpotifyWrappedDataResponse } from '../../services/api'; // Ajusta la ruta
import { Sparkles } from 'lucide-react'; // O tu ícono de carga preferido

const SpotifyWrappedLoadingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [loadingMessage, setLoadingMessage] = useState('Conectando tu cuenta de Spotify...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const completeSpotifyAuthAndFetchWrapped = async () => {
      const state = searchParams.get('state');
      // const codeIsPresent = searchParams.get('code_received') === 'true'; // Puedes usarlo si es relevante
      const errorFromSpotify = searchParams.get('error_from_spotify');
      const backendErrorType = searchParams.get('error_type');
      const backendErrorMessage = searchParams.get('message');

      // Manejar errores tempranos pasados en la URL
      if (errorFromSpotify) {
        setError(`Spotify reportó un error: ${errorFromSpotify}. Por favor, intenta conectar de nuevo.`);
        setLoadingMessage('Error de Spotify');
        return;
      }
      if (backendErrorType) {
        setError(`Error del servidor (${backendErrorType}): ${backendErrorMessage || 'Intenta conectar de nuevo.'}`);
        setLoadingMessage('Error del servidor');
        return;
      }
      if (!state) {
        setError('No se encontró el parámetro "state" necesario. Por favor, intenta de nuevo desde la página de conexión.');
        setLoadingMessage('Error de conexión');
        return;
      }

      console.log(`SpotifyWrappedLoadingPage: State para asociar: ${state}`);

      try {
        // Paso 1: Asociar el token de Spotify con el usuario de Senti
        setLoadingMessage('Validando tu conexión con Spotify...');
        await associateSpotifyToken({ state });
        console.log("SpotifyWrappedLoadingPage: Token de Spotify asociado exitosamente.");

        // Paso 2: Obtener los datos del Wrapped
        setLoadingMessage('Generando tu Melodía Emocional...');
        const wrappedData: SpotifyWrappedDataResponse = await fetchSpotifyWrappedData();
        console.log("SpotifyWrappedLoadingPage: Datos del Wrapped recibidos, historias:", wrappedData.stories);

        if (wrappedData && wrappedData.stories && wrappedData.stories.length > 0) {
          // Redirigir a la página de stories y pasar los datos usando el estado de la navegación
          navigate('/dashboard/spotify-wrapped/stories', { state: { stories: wrappedData.stories } });
        } else {
          console.warn("SpotifyWrappedLoadingPage: No se recibieron historias o el array está vacío.");
          setError("No pudimos generar tus historias en este momento. ¡Pero tu cuenta está conectada! Intenta más tarde.");
          setLoadingMessage('No se generaron historias');
        }

      } catch (err: any) {
        console.error("SpotifyWrappedLoadingPage: Error durante asociación o generación del Wrapped:", err);
        const errMsg = err.response?.data?.error || err.message || "Ocurrió un error inesperado. Por favor, intenta conectar de nuevo.";
        setError(errMsg);
        setLoadingMessage('Error al generar tu Wrapped');
      }
    };

    completeSpotifyAuthAndFetchWrapped();
  }, [searchParams, navigate]); // Dependencias del useEffect

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 text-white p-4 text-center">
      <Sparkles className="w-16 h-16 mb-6 animate-pulse text-yellow-300" />
      <h2 className="text-3xl font-semibold mb-3">{loadingMessage}</h2>
      {error ? (
        <>
          <p className="text-lg text-red-200 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard/spotify-connect')} // Ajusta la ruta a tu página de inicio del wrapped
            className="px-6 py-3 bg-white text-purple-600 font-semibold rounded-lg shadow-md hover:bg-gray-100 transition-colors"
          >
            Volver a Intentar Conexión
          </button>
        </>
      ) : (
        <p className="text-lg">Estamos preparando una experiencia única para ti...</p>
      )}
    </div>
  );
};

export default SpotifyWrappedLoadingPage;