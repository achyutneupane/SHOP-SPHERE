import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";

// Import generated images
import heroImage from '@assets/generated_images/minimalist_luxury_interior_hero_banner.png';
import armchairImage from '@assets/generated_images/tan_leather_armchair_product_shot.png';
import vaseImage from '@assets/generated_images/ceramic_vase_product_shot.png';
import lampImage from '@assets/generated_images/brass_table_lamp_product_shot.png';

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;
};

export type CartItem = Product & { quantity: number };

export type Order = {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  customer: string;
};

export type User = {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
};

interface StoreContextType {
  user: User | null;
  login: (email: string, role: 'admin' | 'customer') => void;
  logout: () => void;
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: number, product: Partial<Product>) => void;
  deleteProduct: (id: number) => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateCartQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  orders: Order[];
  placeOrder: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  
  // Mock Data
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      name: "Eames Style Lounge Chair",
      price: 1299,
      category: "Furniture",
      image: armchairImage,
      description: "A timeless classic. Premium Italian leather upholstery with a molded plywood shell. The perfect blend of comfort and style for the modern home.",
      stock: 12
    },
    {
      id: 2,
      name: "Ceramic Minimalist Vase",
      price: 89,
      category: "Decor",
      image: vaseImage,
      description: "Hand-thrown ceramic vase with a textured matte finish. Ideal for dried arrangements or as a standalone sculptural piece.",
      stock: 45
    },
    {
      id: 3,
      name: "Brass Table Lamp",
      price: 249,
      category: "Lighting",
      image: lampImage,
      description: "Solid brass construction with a warm, diffused light. Geometric design that adds a touch of elegance to any desk or bedside table.",
      stock: 8
    },
    {
      id: 4,
      name: "Velvet Accent Chair",
      price: 599,
      category: "Furniture",
      image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80",
      description: "Luxurious velvet upholstery in a deep navy hue. Gold-finished legs add a touch of glamour.",
      stock: 5
    },
    {
      id: 5,
      name: "Abstract Wall Art",
      price: 149,
      category: "Decor",
      image: "https://images.unsplash.com/photo-1549887552-93f8efb0818e?w=800&q=80",
      description: "Original abstract print on high-quality canvas. Framed in natural oak.",
      stock: 20
    }
  ]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([
    {
      id: "ORD-001",
      date: "2023-10-15",
      items: [{ ...products[0], quantity: 1 }],
      total: 1299,
      status: 'delivered',
      customer: "Jane Doe"
    },
    {
      id: "ORD-002",
      date: "2023-10-20",
      items: [{ ...products[1], quantity: 2 }],
      total: 178,
      status: 'processing',
      customer: "John Smith"
    }
  ]);

  const login = (email: string, role: 'admin' | 'customer') => {
    setUser({ id: 1, name: email.split('@')[0], email, role });
    toast({ title: `Welcome back, ${email.split('@')[0]}` });
  };

  const logout = () => {
    setUser(null);
    toast({ title: "Logged out successfully" });
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: Math.max(0, ...products.map(p => p.id)) + 1 };
    setProducts([...products, newProduct]);
    toast({ title: "Product created" });
  };

  const updateProduct = (id: number, updates: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates } : p));
    toast({ title: "Product updated" });
  };

  const deleteProduct = (id: number) => {
    setProducts(products.filter(p => p.id !== id));
    toast({ title: "Product deleted" });
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    toast({ title: "Added to cart" });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  };

  const updateCartQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(p => p.id === productId ? { ...p, quantity } : p));
  };

  const clearCart = () => setCart([]);

  const placeOrder = () => {
    if (cart.length === 0) return;
    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toISOString().split('T')[0],
      items: [...cart],
      total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
      status: 'pending',
      customer: user?.name || "Guest"
    };
    setOrders([newOrder, ...orders]);
    setCart([]);
    toast({ title: "Order placed successfully!" });
  };

  return (
    <StoreContext.Provider value={{
      user, login, logout,
      products, addProduct, updateProduct, deleteProduct,
      cart, addToCart, removeFromCart, updateCartQuantity, clearCart,
      orders, placeOrder
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within a StoreProvider");
  return context;
};
