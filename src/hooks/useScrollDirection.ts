// src/hooks/useScrollDirection.ts (o donde lo tengas)
import { useState, useEffect, useRef } from 'react';

export const useScrollDirection = (threshold = 5, showAtTopThreshold = 20) => {
  const [isVisible, setIsVisible] = useState(true); // Iniciar visible
  const lastScrollY = useRef(0); // Usar useRef para lastScrollY para no causar re-renders innecesarios
  const ticking = useRef(false); // Usar useRef para ticking

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Si estamos muy cerca del tope de la página, siempre mostrar
      if (currentScrollY < showAtTopThreshold) {
        if (!isVisible) setIsVisible(true); // Solo actualizar si es necesario
        lastScrollY.current = currentScrollY;
        ticking.current = false;
        return;
      }

      // Si no se ha movido lo suficiente (menor que el umbral), no hacer nada
      if (Math.abs(currentScrollY - lastScrollY.current) < threshold) {
        ticking.current = false;
        return;
      }

      const scrollingDown = currentScrollY > lastScrollY.current;

      // Actualizar visibilidad basado en la dirección
      // Solo actualizar si el estado de visibilidad actual es diferente al que debería ser
      if (scrollingDown && isVisible) { // Si se scrollea hacia abajo y está visible -> ocultar
        setIsVisible(false);
      } else if (!scrollingDown && !isVisible) { // Si se scrollea hacia arriba y está oculto -> mostrar
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY <= 0 ? 0 : currentScrollY; // Evitar valores negativos
      ticking.current = false;
    };

    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(handleScroll);
        ticking.current = true; // Marcar como "ticking" ANTES de la animación
      }
    };

    // Iniciar con la posición de scroll actual
    lastScrollY.current = window.scrollY;

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      // Limpiar cualquier frame de animación pendiente si el componente se desmonta
      // Esto es más avanzado y podría no ser estrictamente necesario si ticking.current lo maneja bien.
      // if (ticking.current) {
      //   cancelAnimationFrame(...); // Necesitarías guardar el ID del requestAnimationFrame
      // }
    };
  }, [isVisible, threshold, showAtTopThreshold]); // Re-ejecutar efecto si isVisible o los umbrales cambian
                                                  // isVisible aquí ayuda a que si cambia por fuera, se re-evalúe.

  return isVisible;
};