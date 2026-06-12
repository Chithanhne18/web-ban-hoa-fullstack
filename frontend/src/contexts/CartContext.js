import React, { createContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartCount, setCartCount] = useState(0);

  const fetchCartCount = useCallback(async () => {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
      setCartCount(0);
      return;
    }
    try {
      const user = JSON.parse(userStr);
      const res = await axios.get(`http://localhost:5000/api/cart/${user.id}`);
      setCartCount(res.data.length);
    } catch (err) {
      console.error(err);
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    fetchCartCount();
  }, [fetchCartCount]);

  return (
    <CartContext.Provider value={{ cartCount, fetchCartCount }}>
      {children}
    </CartContext.Provider>
  );
};
