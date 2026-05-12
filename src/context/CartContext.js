import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadCart();
  }, []);


  useEffect(() => {
    const total = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(total);
  }, [cartItems]);

  const loadCart = async () => {
    try {
      const stored = await AsyncStorage.getItem('@foodie_cart');
      if (stored) {
        setCartItems(JSON.parse(stored)); 
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  const saveCart = async (items) => {
    try {
      await AsyncStorage.setItem('@foodie_cart', JSON.stringify(items)); 
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  const addToCart = (dish) => {
    const updatedCart = [...cartItems];
    const existingIndex = updatedCart.findIndex(item => item.id === dish.id);

    if (existingIndex > -1) {
      updatedCart[existingIndex].quantity += 1;
    } else {
      updatedCart.push({  
        id: dish.id,
        name: dish.name,
        price: dish.price,
        image: dish.image,
        quantity: 1,
        notes: '',
      });
    }
    setCartItems(updatedCart);
    saveCart(updatedCart);
  };

  const updateItemNotes = (dishId, notes) => {
    const updatedCart = [...cartItems];
    const index = updatedCart.findIndex(item => item.id === dishId);
    if (index > -1) {
      updatedCart[index].notes = notes;
      setCartItems(updatedCart);
      saveCart(updatedCart);
    }
  };

  const removeFromCart = (dishId) => {
    const updatedCart = [...cartItems];  
    const index = updatedCart.findIndex(item => item.id === dishId);
    if (index > -1) {
      updatedCart.splice(index, 1);  
    }
    setCartItems(updatedCart); 
    saveCart(updatedCart);
  };

  const incrementQuantity = (dishId) => {
    const updatedCart = [...cartItems];
    const index = updatedCart.findIndex(item => item.id === dishId);
    if (index > -1) {
      updatedCart[index].quantity += 1;
      setCartItems(updatedCart);
      saveCart(updatedCart);
    }
  };

  const decrementQuantity = (dishId) => {
    const updatedCart = [...cartItems];
    const index = updatedCart.findIndex(item => item.id === dishId);
    if (index > -1) {
      if (updatedCart[index].quantity > 1) {
        updatedCart[index].quantity -= 1;
      } else {
        updatedCart.splice(index, 1);
      }
      setCartItems(updatedCart);
      saveCart(updatedCart);
    }
  };

  const clearCart = () => {
    setCartItems([]);
    saveCart([]);
  };

  const getCartTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        removeFromCart,
        updateItemNotes,
        incrementQuantity,
        decrementQuantity,
        clearCart,
        getCartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
 