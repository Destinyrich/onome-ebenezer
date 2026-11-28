'use client';

import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export default function Providers({ children }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'Georgia, serif', fontSize: 14 } }} />
      </CartProvider>
    </AuthProvider>
  );
}
