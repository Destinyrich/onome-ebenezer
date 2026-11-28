'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Start empty on both server and client, then load the saved cart after mount
  // (localStorage doesn't exist during server rendering).
  const [cart, setCart] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('cart'));
      if (Array.isArray(saved)) setCart(saved);
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart, hydrated]);

  const addToCart = (book, type = 'buy', rentalDuration = null) => {
    const key = `${book.id}-${type}-${rentalDuration || ''}`;
    setCart(prev => {
      const exists = prev.find(i => i.key === key);
      if (exists) return prev;
      const price = type === 'rent'
        ? (rentalDuration === 7 ? book.rental_price_7 : rentalDuration === 14 ? book.rental_price_14 : book.rental_price_30)
        : book.buy_price;
      return [...prev, { key, book, type, rentalDuration, price }];
    });
  };

  const removeFromCart = key => setCart(prev => prev.filter(i => i.key !== key));
  const clearCart = () => setCart([]);
  const total = cart.reduce((sum, i) => sum + parseFloat(i.price || 0), 0);
  const count = cart.length;

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total, count, hydrated }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
