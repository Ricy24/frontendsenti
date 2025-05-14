import { useState, useEffect } from 'react';

export const useScrollDirection = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [ticking, setTicking] = useState(false);

  useEffect(() => {
    const updateScrollDirection = () => {
      const currentScrollY = window.scrollY;
      
      // Si estamos cerca del top, siempre mostrar la barra
      if (currentScrollY < 10) {
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        setTicking(false);
        return;
      }

      const scrollingDown = currentScrollY > lastScrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);

      // Solo cambiar el estado si el scroll es significativo (más de 5px)
      if (scrollDelta > 5) {
        setIsVisible(!scrollingDown);
      }

      setLastScrollY(currentScrollY);
      setTicking(false);
    };

    const onScroll = () => {
      if (!ticking) {
        // Usar requestAnimationFrame para mejor performance
        window.requestAnimationFrame(() => {
          updateScrollDirection();
          setTicking(true);
        });
      }
    };

    // Agregar listener con opciones de passive para mejor performance
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, [lastScrollY, ticking]);

  return isVisible;
};
