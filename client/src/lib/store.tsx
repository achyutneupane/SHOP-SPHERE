import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";

// Import generated images
import heroImage from '@assets/generated_images/cinematic_drone_flying_over_himalayas.png';
import mavicImage from '@assets/generated_images/dji_mavic_3_pro_product_shot.png';
import miniImage from '@assets/generated_images/dji_mini_4_pro_product_shot.png';
import actionImage from '@assets/generated_images/dji_osmo_action_4_product_shot.png';
import roninImage from '@assets/generated_images/dji_ronin_rs_3_gimbal_product_shot.png';

export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock: number;
  features?: string[];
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
      name: "DJI Mavic 3 Pro",
      price: 2199,
      category: "Drones",
      image: mavicImage,
      description: "The world's first drone with a triple-camera system. 4/3 CMOS Hasselblad Camera, Dual Tele Cameras, and 43-min flight time.",
      stock: 15,
      features: ["Hasselblad Camera", "43 Min Flight Time", "Omnidirectional Obstacle Sensing"]
    },
    {
      id: 2,
      name: "DJI Mini 4 Pro",
      price: 759,
      category: "Drones",
      image: miniImage,
      description: "Weighing less than 249 g, Mini 4 Pro was designed for life on the go. No registration required in most countries and regions.",
      stock: 32,
      features: ["< 249 g", "4K/60fps HDR", "True Vertical Shooting"]
    },
    {
      id: 3,
      name: "DJI Osmo Action 4",
      price: 399,
      category: "Cameras",
      image: actionImage,
      description: "Capture the raw excitement of any moment with striking image quality and unmatched flexibility, even when the lights go dim.",
      stock: 40,
      features: ["1/1.3-inch Sensor", "10-bit & D-Log M Color", "Deep-Freeze Resistant"]
    },
    {
      id: 4,
      name: "DJI RS 3 Pro",
      price: 869,
      category: "Stabilizers",
      image: roninImage,
      description: "The advanced camera platform that empowers videographers and coordinated crews. Automated axis locks, extended carbon fiber axis arms.",
      stock: 8,
      features: ["Automated Axis Locks", "4.5kg (10lbs) Payload", "OLED Touchscreen"]
    },
    {
      id: 5,
      name: "DJI Air 3",
      price: 1099,
      category: "Drones",
      image: "https://images.unsplash.com/photo-1579829366248-204fe8413f31?w=800&q=80",
      description: "Dual-camera drone featuring a wide-angle and a 3x medium tele camera. 46 minutes max flight time.",
      stock: 20,
      features: ["Dual-Camera System", "46 Min Flight Time", "O4 HD Video Transmission"]
    },
    {
      id: 6,
      name: "DJI Pocket 3",
      price: 519,
      category: "Cameras",
      image: "https://images.unsplash.com/photo-1564466021188-1e172e2683c3?w=800&q=80",
      description: "The all-new Pocket 3 features a powerful 1-inch CMOS sensor that puts detail-rich imaging right in the palm of your hand.",
      stock: 12,
      features: ["1-inch CMOS", "2-inch Rotatable Screen", "ActiveTrack 6.0"]
    }
  ]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([
    {
      id: "ORD-8821",
      date: "2023-11-05",
      items: [{ ...products[0], quantity: 1 }],
      total: 2199,
      status: 'delivered',
      customer: "Amit Sharma"
    },
    {
      id: "ORD-9932",
      date: "2023-11-12",
      items: [{ ...products[2], quantity: 2 }],
      total: 798,
      status: 'processing',
      customer: "Priya Patel"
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
