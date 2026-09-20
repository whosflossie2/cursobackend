import { createContext, useCallback, useContext, useMemo, useState } from 'react';

// Estado de UI del carrito (abierto/cerrado). Vive APARTE de CartContext a
// propósito: el carrito (items, cantidades, stock, total) no se toca.
const CartUIContext = createContext(null);

export function CartUIProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ isOpen, openCart, closeCart }), [isOpen, openCart, closeCart]);
  return <CartUIContext.Provider value={value}>{children}</CartUIContext.Provider>;
}

export function useCartUI() {
  const ctx = useContext(CartUIContext);
  if (!ctx) throw new Error('useCartUI debe usarse dentro de CartUIProvider');
  return ctx;
}