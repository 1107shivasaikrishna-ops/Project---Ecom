"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface CartItem {
  id: string | number;
  name: string;
  price: string;
  image: string;
  image_url?: string;
  quantity: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (
    product: any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
  ) => void;
  removeFromCart: (productId: string | number) => void;
  updateQuantity: (productId: string | number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: string;
  isCorporate: boolean;
  b2bDiscountPct: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCorporate, setIsCorporate] = useState(false);
  const [b2bDiscountPct, setB2bDiscountPct] = useState(10);

  // Load cart and B2B credentials
  useEffect(() => {
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error("Failed to parse cart", e);
      }
    }

    const checkB2B = async () => {
      // 1. Try loading cached B2B info
      const cached = localStorage.getItem("sc_b2b_fallback");
      if (cached) {
        try {
          const b2b = JSON.parse(cached);
          setIsCorporate(b2b.is_corporate || false);
          setB2bDiscountPct(b2b.b2b_discount_pct || 10);
        } catch {}
      }

      // 2. Fetch fresh B2B state from Supabase
      try {
        const { createClient } = require("@/lib/supabase/client");
        const supabase = createClient();
        if (supabase) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            const { data: profile } = await supabase
              .from("customers")
              .select("*")
              .eq("id", user.id)
              .single();
              
            if (profile) {
              if (profile.is_corporate) {
                setIsCorporate(true);
                setB2bDiscountPct(profile.b2b_discount_pct || 10);
                localStorage.setItem("sc_b2b_fallback", JSON.stringify({
                  userId: user.id,
                  is_corporate: true,
                  company_name: profile.company_name,
                  gstin: profile.gstin,
                  b2b_discount_pct: profile.b2b_discount_pct || 10.0
                }));
              } else {
                setIsCorporate(false);
                localStorage.removeItem("sc_b2b_fallback");
              }
            }
          }
        }
      } catch (e) {
        console.log("B2B DB check skipped:", e);
      }
    };
    checkB2B();
  }, []);

  // Save cart to localStorage & Sync to Database
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));

    const syncCart = async () => {
      try {
        const { createClient } = require("@/lib/supabase/client");
        const supabase = createClient();
        if (supabase) {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("carts").upsert({
              customer_id: user.id,
              items: cart,
              updated_at: new Date().toISOString()
            });
          }
        }
      } catch (err) {
        // Silently skip if table is not migrated yet
      }
    };
    syncCart();
  }, [cart]);

  const addToCart = (
    product: any /* eslint-disable-line @typescript-eslint/no-explicit-any */,
  ) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: String(product.price),
          image: product.image || "/ease-1000.png",
          image_url: product.image_url || product.image || "/ease-1000.png",
          quantity: 1,
        },
      ];
    });
  };

  const removeFromCart = (productId: string | number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId: string | number, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === productId ? { ...item, quantity } : item,
      ),
    );
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const calculateTotal = () => {
    let total = 0;
    cart.forEach((item) => {
      const numericPrice = parseFloat(String(item.price).replace(/[^\d.]/g, ""));
      if (!isNaN(numericPrice)) {
        total += numericPrice * item.quantity;
      }
    });
    return total;
  };

  const totalAmount = calculateTotal();
  
  // Calculate discount if user is corporate
  const finalTotalAmount = isCorporate 
    ? totalAmount * (1 - b2bDiscountPct / 100) 
    : totalAmount;

  const cartTotal =
    finalTotalAmount > 0
      ? `₹${finalTotalAmount.toLocaleString("en-IN")}`
      : "Call for Quote";

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        isCorporate,
        b2bDiscountPct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
