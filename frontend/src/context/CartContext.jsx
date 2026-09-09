import { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const raw = localStorage.getItem('cart');
    return raw ? JSON.parse(raw) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const addItem = (producto, cantidad = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === producto.id);
      const stockDisponible = typeof producto.stock === 'number' ? producto.stock : existing?.stock;
      if (existing) {
        const nuevaCantidad =
          typeof stockDisponible === 'number'
            ? Math.min(existing.cantidad + cantidad, stockDisponible)
            : existing.cantidad + cantidad;
        return prev.map((i) => (i.id === producto.id ? { ...i, ...producto, cantidad: nuevaCantidad } : i));
      }
      const cantidadInicial =
        typeof stockDisponible === 'number' ? Math.min(cantidad, stockDisponible) : cantidad;
      return [...prev, { ...producto, cantidad: cantidadInicial }];
    });
  };

  const updateQty = (id, cantidad) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, cantidad: Math.max(1, cantidad) } : i))
        .filter((i) => i.cantidad > 0)
    );
  };

  const removeItem = (id) => setItems((prev) => prev.filter((i) => i.id !== id));

  const clearCart = () => setItems([]);

  const total = useMemo(
    () => items.reduce((sum, i) => sum + Number(i.precio ?? 0) * i.cantidad, 0),
    [items]
  );

  const count = useMemo(() => items.reduce((sum, i) => sum + i.cantidad, 0), [items]);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQty, removeItem, clearCart, total, count }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}