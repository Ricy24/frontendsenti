// src/components/JitsiMeetComponent.tsx
import React, { useEffect, useRef } from 'react';

interface JitsiMeetComponentProps {
  domain: string; // Tu dominio Jitsi auto-hospedado (ej: "meet.tuplataforma.com")
  roomName: string; // Nombre único de la sala (ej: "terapia-evento-xyz")
  jwt?: string;     // Token JWT generado por tu backend (opcional pero recomendado)
  displayName: string; // Nombre a mostrar del usuario
  containerStyles?: React.CSSProperties;
  onApiReady?: (api: any) => void; // Callback cuando la API está lista
  onMeetingEnd?: () => void; // Callback cuando la reunión termina
}

const JitsiMeetComponent: React.FC<JitsiMeetComponentProps> = ({
  domain,
  roomName,
  jwt,
  displayName,
  containerStyles,
  onApiReady,
  onMeetingEnd
}) => {
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApi = useRef<any>(null);

  useEffect(() => {
    // Carga el script de la API externa de Jitsi si no está cargado
    const loadJitsiScript = () => {
      return new Promise<void>((resolve) => {
        if (window.JitsiMeetExternalAPI) {
          return resolve();
        }
        const script = document.createElement('script');
        script.src = `https://${domain}/external_api.js`; // URL de tu servidor Jitsi
        script.async = true;
        script.onload = () => resolve();
        document.body.appendChild(script);
      });
    };

    const startConference = async () => {
      await loadJitsiScript();
      if (!jitsiContainerRef.current) return;

      try {
        const options = {
          roomName: roomName,
          width: '100%',
          height: '100%',
          parentNode: jitsiContainerRef.current,
          jwt: jwt, // Pasa el token JWT aquí
          userInfo: {
            displayName: displayName
          },
          configOverwrite: { // Opciones para personalizar la interfaz
             startWithAudioMuted: true,
             startWithVideoMuted: true,
             // prejoinPageEnabled: false, // Puedes deshabilitar la página de pre-unión
             // toolbarButtons: [ /* Lista de botones a mostrar */ ],
          },
          interfaceConfigOverwrite: { // Más personalizaciones de interfaz
            // filmStripOnly: false,
            // SHOW_CHROME_EXTENSION_BANNER: false,
          }
        };

        // @ts-ignore JitsiMeetExternalAPI is loaded dynamically
        const api = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApi.current = api;

        // --- Callbacks ---
        if (onApiReady) {
            onApiReady(api);
        }
         // Ejemplo: Escuchar evento de participante saliendo (podría usarse para detectar fin)
        api.addEventListener('participantLeft', (event: { id: string }) => {
            console.log('Participant left:', event.id);
            // Podrías verificar si eres el último o si el psicólogo se fue
        });
         // Escuchar cuando la conferencia termina (útil para limpiar)
         api.addEventListener('readyToClose', () => {
            console.log('Conference ready to close');
            if (onMeetingEnd) {
              onMeetingEnd();
            }
            // Limpia la instancia de la API si es necesario
            jitsiApi.current?.dispose();
            jitsiApi.current = null;
         });

      } catch (error) {
        console.error('Failed to load Jitsi Meeting:', error);
      }
    };

    startConference();

    // Limpieza al desmontar el componente
    return () => {
      jitsiApi.current?.dispose();
      jitsiApi.current = null;
    };
  }, [domain, roomName, jwt, displayName, onApiReady, onMeetingEnd]); // Dependencias clave

  return (
    <div
      ref={jitsiContainerRef}
      style={containerStyles || { width: '100%', height: '500px' /* Ajusta según necesites */ }}
    />
  );
};

export default JitsiMeetComponent;