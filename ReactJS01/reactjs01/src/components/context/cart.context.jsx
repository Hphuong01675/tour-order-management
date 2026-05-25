import { createContext, useEffect, useState } from 'react';

export const CartContext = createContext({
    cartItems: [],
    addToCart: () => {},
    removeFromCart: () => {},
    updateQuantity: () => {},
    clearCart: () => {},
    totalItems: 0,
});

export const CartWrapper = (props) => {
    const [cartItems, setCartItems] = useState([]);

    useEffect(() => {
        try {
            const raw = localStorage.getItem('cart');
            if (raw) setCartItems(JSON.parse(raw));
        } catch (err) {
            console.warn('Could not parse cart from localStorage', err);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('cart', JSON.stringify(cartItems));
        } catch (err) {
            console.warn('Could not persist cart to localStorage', err);
        }
    }, [cartItems]);

    const addToCart = (item, quantity = 1) => {
        setCartItems(prev => {
            const found = prev.find(i => i._id === item._id);
            if (found) {
                return prev.map(i => i._id === item._id ? { ...i, quantity: i.quantity + quantity } : i);
            }
            return [...prev, { ...item, quantity }];
        });
    };

    const removeFromCart = (itemId) => {
        setCartItems(prev => prev.filter(i => i._id !== itemId));
    };

    const updateQuantity = (itemId, quantity) => {
        setCartItems(prev => prev.map(i => i._id === itemId ? { ...i, quantity } : i));
    };

    const clearCart = () => setCartItems([]);

    const totalItems = cartItems.reduce((s, it) => s + (it.quantity || 0), 0);

    return (
        <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, totalItems }}>
            {props.children}
        </CartContext.Provider>
    );
};

