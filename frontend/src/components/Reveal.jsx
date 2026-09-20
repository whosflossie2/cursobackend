import { useEffect, useRef, useState } from 'react';

// Un SOLO IntersectionObserver compartido para toda la página (en vez de uno
// por elemento): con decenas de elementos animados es bastante más barato.
let observer = null;
const listeners = new WeakMap();

function getObserver() {
  if (typeof IntersectionObserver === 'undefined') return null;
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          listeners.get(entry.target)?.();
          observer.unobserve(entry.target);
        });
      },
      // threshold 0: se dispara apenas asoma (sirve también para bloques
      // más altos que la pantalla). El margen inferior evita que algo
      // "aparezca" cuando recién roza el borde.
      { rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );
  }
  return observer;
}

// variant:
//   'fade'  -> fade + translateY (default)
//   'mask'  -> el texto sube desde una máscara (para títulos)
//   'media' -> la foto "asienta" con un scale casi imperceptible
// delay: ms, para el stagger entre elementos.
export default function Reveal({
  as: Tag = 'div',
  variant = 'fade',
  delay = 0,
  className = '',
  children,
  style,
  ...rest
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = getObserver();
    if (!io) {
      setVisible(true);
      return;
    }
    listeners.set(el, () => setVisible(true));
    io.observe(el);
    return () => {
      io.unobserve(el);
      listeners.delete(el);
    };
  }, []);

  const base = variant === 'mask' ? 'reveal-mask' : variant === 'media' ? 'reveal-media' : 'reveal';
  const classes = `${base} ${visible ? 'is-visible' : ''} ${className}`;
  const styles = { ...style, '--reveal-delay': `${delay}ms` };

  return (
    <Tag ref={ref} className={classes} style={styles} {...rest}>
      {variant === 'mask' ? <span className="reveal-inner">{children}</span> : children}
    </Tag>
  );
}