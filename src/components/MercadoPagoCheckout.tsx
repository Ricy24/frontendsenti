// src/components/MercadoPagoCheckout.tsx (o donde lo tengas)
import React, { useEffect, useState, useRef } from 'react'; // Añadir useRef
import { Loader2 } from 'lucide-react';

declare global {
  interface Window {
    MercadoPago: any;
  }
}

interface MercadoPagoCheckoutProps {
  publicKey: string;
  preferenceId: string;
  onPaymentSuccess?: (paymentData: any) => void;
  onPaymentError?: (error: any) => void;
  onReady?: () => void;
}

const MercadoPagoCheckout: React.FC<MercadoPagoCheckoutProps> = ({
  publicKey,
  preferenceId,
  onPaymentSuccess,
  onPaymentError,
  onReady
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [errorLoading, setErrorLoading] = useState<string | null>(null);
  const paymentBrickId = `paymentBrick_container_${preferenceId}`; // ID único por si hay múltiples instancias
  const brickInstance = useRef<any>(null); // Referencia para posible desmontaje

  useEffect(() => {
    let isMounted = true;
    const scriptId = 'mercadopago-sdk-script-v2'; // Nombre único para el script

    const initializeBricks = async (mpInstance: any) => {
      if (!isMounted) return;
      try {
        const bricksBuilder = mpInstance.bricks();
        const settings = {
          initialization: {
            amount: 1, // El monto real viene de preferenceId
            preferenceId: preferenceId,
          },
          customization: { visual: { style: { theme: 'default' } } },
          callbacks: {
            onReady: () => {
              if (!isMounted) return;
              console.log('Payment Brick is ready.');
              setIsLoading(false);
              if (onReady) onReady();
            },
            onSubmit: async (formData: any) => {
               // Esta callback se ejecuta cuando el usuario hace clic en "Pagar" dentro del Brick.
               // NO significa que el pago fue exitoso aún.
               // El procesamiento real y la confirmación ocurren en el backend (via webhook).
               // Puedes usar esto para mostrar un loader o deshabilitar el botón si es necesario.
              console.log('Payment Brick onSubmit triggered. Data:', formData);
              // ¡No procesar pago aquí! Solo feedback visual si quieres.
              if (onPaymentSuccess) onPaymentSuccess(formData);
              // Devolvemos una promesa vacía como indica la documentación de Bricks para continuar el flujo normal
              return new Promise<void>((resolve) => { resolve(); });
            },
            onError: (error: any) => {
              if (!isMounted) return;
              // *** MEJORA EN LOGGING DE ERROR ***
              console.error('Payment Brick onError:', error); // Loguea el objeto de error completo
              let userMessage = "Error en el formulario de pago.";
              // Intentar extraer un mensaje más específico si existe
              if (error?.message) {
                  userMessage = error.message;
              } else if (typeof error === 'string') {
                  userMessage = error;
              }
              setErrorLoading(userMessage); // Mostrar mensaje al usuario
              // *** FIN MEJORA ***
              setIsLoading(false);
              if (onPaymentError) onPaymentError(error); // Pasar el error al padre
            },
          },
        };

        // Destruir instancia previa si existe (importante si el preferenceId cambia)
        if (brickInstance.current) {
             brickInstance.current.unmount();
             console.log("Previous Payment Brick unmounted.");
        }

        // Crear y guardar la nueva instancia del Brick
        brickInstance.current = await bricksBuilder.create('payment', paymentBrickId, settings);
        console.log("Payment Brick instance created.");

      } catch (error: any) {
        if (!isMounted) return;
        console.error("Error initializing MP Bricks:", error);
        setErrorLoading("No se pudieron cargar las opciones de pago. Intenta de nuevo.");
        setIsLoading(false);
        if (onPaymentError) onPaymentError(error);
      }
    };

    // --- Lógica de carga del SDK (igual que antes, pero revisada) ---
    const loadAndInit = () => {
      if (window.MercadoPago) {
        console.log("MP SDK already loaded. Initializing...");
        const mp = new window.MercadoPago(publicKey, { locale: 'es-CO' });
        initializeBricks(mp);
      } else if (!document.getElementById(scriptId)) {
        console.log("MP SDK not found. Loading script...");
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://sdk.mercadopago.com/js/v2';
        script.async = true;
        script.onload = () => {
          if (isMounted && window.MercadoPago) {
            console.log("MP SDK script loaded successfully. Initializing...");
            const mp = new window.MercadoPago(publicKey, { locale: 'es-CO' });
            initializeBricks(mp);
          } else if (isMounted) {
            console.error("MP SDK script loaded but window.MercadoPago is undefined.");
            setErrorLoading("Error al cargar el SDK de pago (1).");
            setIsLoading(false);
          }
        };
        script.onerror = () => {
          if (!isMounted) return;
          console.error("Failed to load MercadoPago SDK script.");
          setErrorLoading("Error al cargar el SDK de pago (2).");
          setIsLoading(false);
        };
        document.body.appendChild(script);
      } else {
          // Script tag existe pero window.MercadoPago no, espera un poco
          console.warn("MP SDK script tag exists but window.MercadoPago is not ready. Waiting...");
          setTimeout(() => {
               if (!isMounted) return;
               if (window.MercadoPago) {
                   console.log("MP SDK ready after wait. Initializing...");
                   const mp = new window.MercadoPago(publicKey, { locale: 'es-CO' });
                   initializeBricks(mp);
               } else {
                   console.error("window.MercadoPago still not available after wait.");
                   setErrorLoading("Error al inicializar el SDK de pago (3).");
                   setIsLoading(false);
               }
          }, 1000); // Aumentar espera si es necesario
      }
    }

    loadAndInit(); // Iniciar carga e inicialización

    // Cleanup function
    return () => {
      isMounted = false;
      console.log(`MercadoPagoCheckout unmounting (Preference ID: ${preferenceId}). Attempting Brick unmount.`);
      // Intenta desmontar el Brick al salir del componente o si preferenceId cambia
      if (brickInstance.current && typeof brickInstance.current.unmount === 'function') {
        try {
            brickInstance.current.unmount();
            console.log("Payment Brick unmounted successfully.");
        } catch(unmountError) {
            console.error("Error unmounting Payment Brick:", unmountError);
        }
      } else {
          console.log("No valid Brick instance found to unmount.");
      }
      brickInstance.current = null; // Limpiar referencia
    };
  // Añadir paymentBrickId a las dependencias asegura que si cambia, se re-renderice el ID del div
  }, [publicKey, preferenceId, onPaymentSuccess, onPaymentError, onReady, paymentBrickId]);

  return (
    <div className="mp-checkout-container relative min-h-[300px]"> {/* Añadir altura mínima */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white bg-opacity-80 z-10 rounded-lg">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
          <span className="text-sm text-gray-600">Cargando opciones de pago...</span>
        </div>
      )}
      {errorLoading && !isLoading && (
         <div className="text-center text-red-600 bg-red-50 p-4 rounded border border-red-200 my-4">
             <p className="font-semibold">¡Error!</p>
            <p className='text-sm'>{errorLoading}</p>
         </div>
      )}
      {/* El contenedor donde se renderiza el Brick. Debe estar visible cuando no hay error/carga */}
      <div id={paymentBrickId} className={isLoading || errorLoading ? 'opacity-0 h-0 overflow-hidden' : ''}></div>
    </div>
  );
};

export default MercadoPagoCheckout;