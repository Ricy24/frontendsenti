// src/pages/spotyfi/index.tsx
import React, { useState } from 'react';
// Asegúrate de que esta ruta de importación sea correcta para tu estructura de proyecto.
// Debería apuntar al archivo donde está definida tu función getSpotifyOAuthState (probablemente src/services/api.ts).
import { getSpotifyOAuthState } from '../../services/api'; 

// Si tienes un sistema de notificaciones como react-hot-toast, puedes importarlo.
// import { toast } from 'react-hot-toast';

const SpotifyWrappedPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null); // Para mostrar errores

  const handleConnectSpotify = async () => {
    setIsLoading(true);
    setError(null); // Limpiar errores anteriores
    try {
      // 1. Obtener el 'state' del backend de Senti (Django)
      // Esta función llama al endpoint '/api/spotify/get-oauth-state/'
      console.log("SpotifyWrappedPage: Solicitando estado OAuth a Senti backend...");
      const stateResponse = await getSpotifyOAuthState();
      const { state } = stateResponse;
      console.log(`SpotifyWrappedPage: Estado OAuth recibido de Senti: ${state}`);

      // 2. Construir la URL para redirigir al usuario a nuestro backend,
      //    que a su vez redirigirá a la página de autorización de Spotify.
      const backendBaseUrl = import.meta.env.VITE_API_URL;
      if (!backendBaseUrl) {
        console.error("SpotifyWrappedPage: VITE_API_URL no está definida. Verifica tu archivo .env");
        // toast.error("Error de configuración: No se pudo determinar la URL del servidor.");
        alert("Error de configuración: No se pudo determinar la URL del servidor.");
        setIsLoading(false);
        return;
      }
      
      // Esta es la URL del endpoint en Django que maneja la redirección a Spotify.
      // DEBE coincidir con una ruta definida en spotify_insights/urls.py (ej. 'redirect-to-provider').
      // Y esa ruta debe estar incluida bajo '/api/spotify/' en tu backend/urls.py principal.
      const redirectToSpotifyProviderUrl = `${backendBaseUrl}/api/spotify/redirect-to-provider/?state=${state}`;
      
      console.log(`SpotifyWrappedPage: Redirigiendo al usuario a: ${redirectToSpotifyProviderUrl} para iniciar la autorización con Spotify.`);
      window.location.href = redirectToSpotifyProviderUrl;

      // Si la redirección tiene éxito, el usuario abandona esta página,
      // por lo que setIsLoading(false) no se ejecutará aquí en el caso exitoso.

    } catch (err: any) {
      console.error("SpotifyWrappedPage: Error al iniciar conexión con Spotify:", err);
      const errorMessage = err.response?.data?.error || err.message || "No se pudo iniciar la conexión con Spotify. Inténtalo de nuevo.";
      setError(errorMessage);
      // toast.error(errorMessage); // Si usas toasts
      setIsLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh', 
      padding: '20px',
      background: 'linear-gradient(to bottom, #F8F9FF, #F0F4FF)' 
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '300', color: '#333', marginBottom: '1rem' }}>
          La Melodía de tu <span style={{ fontWeight: '600', display: 'block', marginTop: '0.5rem' }}>Bienestar Emocional</span>
        </h1>
        <p style={{ fontSize: '1.125rem', color: '#555', maxWidth: '600px', margin: '0 auto' }}>
          Descubre cómo tu música y tus emociones se entrelazan.
        </p>
      </div>

      <div style={{ textAlign: 'center' }}>
        <button 
          onClick={handleConnectSpotify}
          disabled={isLoading}
          style={{
            padding: '1rem 2rem',
            borderRadius: '9999px', // full rounded
            background: 'white',
            color: '#333',
            fontSize: '1.125rem',
            fontWeight: '500',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.75rem',
            border: '1px solid #eee',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.7 : 1,
            transition: 'all 0.2s ease-in-out',
          }}
          onMouseOver={(e) => { if (!isLoading) e.currentTarget.style.background = '#f9f9f9'; }}
          onMouseOut={(e) => { if (!isLoading) e.currentTarget.style.background = 'white'; }}
          aria-label="Conectar con Spotify para el Wrapped Psicológico"
        >
          {isLoading ? (
            <svg className="animate-spin" style={{ marginRight:'0.75rem', height:'1.25rem', width:'1.25rem', color:'#555' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle style={{opacity:0.25}} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path style={{opacity:0.75}} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg style={{ width:'2rem', height:'2rem', color:'#1DB954' }} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.371-.721.53-1.07.33-3.001-1.81-6.762-2.22-11.222-1.21-.419.09-.81-.13-.92-.55-.11-.42.13-.81.55-.91 4.871-1.11 9.012-.63 12.452 1.42.36.22.48.67.21 1.04zm1.471-3.27c-.301.45-.851.67-1.291.37-3.441-2.11-8.671-2.72-12.722-1.49-.501.15-1.041-.15-1.191-.65-.15-.5.15-1.04.65-1.19 4.651-1.41 10.441-.72 14.442 1.77.44.27.65.81.37 1.29zm.127-3.37c-4.121-2.45-10.932-2.68-14.862-1.48-.631.2-1.291-.16-1.491-.79-.2-.63.16-1.29.79-1.49 4.531-1.37 12.092-1.11 16.862 1.7.59.35.79 1.11.44 1.69-.35.57-1.11.79-1.69.44z"/>
            </svg>
          )}
          <span>
            {isLoading ? 'Conectando...' : 'Conectar con Spotify'}
          </span>
        </button>
        {error && (
          <p style={{ marginTop: '1rem', color: 'red', fontSize: '0.875rem' }}>
            Error: {error}
          </p>
        )}
        <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#666' }}>
          Vincula tu cuenta para comenzar tu viaje musical-emocional.
        </p>
      </div>
      
      {/* La etiqueta <style> para animaciones no es necesaria en esta versión simplificada,
          a menos que quieras mantener los blobs y gradientes, pero el botón ya no los usa.
          Si los quieres, puedes copiar la etiqueta <style> de tu versión anterior,
          asegurándote que no tenga el atributo `jsx`.
      */}
    </div>
  );
};

export default SpotifyWrappedPage;