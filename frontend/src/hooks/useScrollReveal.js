import { useEffect, useRef, useState } from 'react';

// Hook liviano para animar entradas al hacer scroll (fade + translateY),
// sin agregar ninguna librería nueva (no framer-motion). Devuelve un ref
// para poner en el elemento y un booleano `visible` que se activa una
// sola vez, la primera vez que el elemento entra en viewport.
//
// Uso:
//   const [ref, visible] = useScrollReveal();
//   <div ref={ref} className={`reveal ${visible ? 'reveal-visible' : ''}`}>
//
// Para stagger entre varios elementos, combinar con la variable CSS
// --reveal-delay (definida en index.css), por ejemplo:
//   style={{ '--reveal-delay': `${i * 90}ms` }}
export default function useScrollReveal({ threshold = 0.15, rootMargin = '0px 0px -10% 0px' } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Si el navegador no soporta IntersectionObserver, mostramos el
    // contenido directamente en vez de dejarlo invisible para siempre.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, visible];
}