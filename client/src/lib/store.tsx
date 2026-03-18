import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { getToken } from "@/lib/auth";

// Import generated images
import heroImage from '@assets/generated_images/cinematic_drone_flying_over_himalayas.png';
import mavicImage from '@assets/generated_images/dji_mavic_3_pro_product_shot.png';
import miniImage from '@assets/generated_images/dji_mini_4_pro_product_shot.png';
import actionImage from '@assets/generated_images/dji_osmo_action_4_product_shot.png';
import roninImage from '@assets/generated_images/dji_ronin_rs_3_gimbal_product_shot.png';

export type Product = {
  id: number;
  slug?: string;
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
  status: 'pending' | 'processing' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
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
  login: (email: string, password: string, role?: 'admin' | 'customer') => Promise<void>;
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
  placeOrder: (details?: { shippingAddress?: string; phone?: string; notes?: string }) => Promise<any>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [backendCartId, setBackendCartId] = useState<number | null>(null);
  const [cartItemIds, setCartItemIds] = useState<Record<number, number>>({});
  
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

  // Fetch products from backend on mount (falls back to mock data on error)
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.getProducts();
        if (!mounted) return;
        // DRF returns results list; handle pagination or list
        const list = Array.isArray(data) ? data : data.results || [];
        const mapped = list.map((p: any) => ({
          id: p.id,
          slug: p.slug,
          name: p.title,
          price: Number(p.price),
          category: p.category || "Uncategorized",
          image: (p.images && p.images[0] && (p.images[0].image.startsWith("http") ? p.images[0].image : `${(import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000')}${p.images[0].image}`)) || heroImage,
          description: p.description || "",
          stock: p.inventory || 0,
          features: [],
        }));
        if (mapped.length > 0) setProducts(mapped);
      } catch (e) {
        // keep mock data if API not available
        console.warn("Failed to load products from API, using mock data", e);
      }
    })();
    return () => { mounted = false };
  }, []);

  const CART_STORAGE_KEY = 'shop-sphere-cart';

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {
      // ignore
    }
    return [];
  });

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

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch (_) {
      // ignore storage errors
    }
  }, [cart]);

  const mapApiProductToProduct = (p: any): Product => ({
    id: p.id,
    slug: p.slug,
    name: p.title,
    price: Number(p.price),
    category: p.category || "Uncategorized",
    image:
      (p.images && p.images[0] && (p.images[0].image.startsWith("http") ? p.images[0].image : `${(import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000')}${p.images[0].image}`))
      || heroImage,
    description: p.description || "",
    stock: p.inventory || 0,
    features: [],
  });

  const mapApiCartToState = (cartApi: any): { items: CartItem[]; id: number; itemIds: Record<number, number> } => {
    const id = cartApi.id;
    const items: CartItem[] = (cartApi.items || []).map((item: any) => {
      const prod = item.product ? mapApiProductToProduct(item.product) : null;
      return {
        ...(prod || { id: item.product, name: 'Product', price: Number(item.unit_price), category: '', image: heroImage, description: '', stock: 0 }),
        quantity: item.quantity,
      } as CartItem;
    });
    const itemIds: Record<number, number> = {};
    (cartApi.items || []).forEach((item: any) => {
      if (item.product) itemIds[item.product.id || item.product] = item.id;
    });
    return { items, id, itemIds };
  };

  const ensureBackendCart = async () => {
    if (!user) return null;
    if (backendCartId) return backendCartId;
    const data = await api.getCarts();
    const list = Array.isArray(data) ? data : data.results || [];
    const active = list.find((c: any) => c.status === 'active') || list[0];
    if (active) {
      const mapped = mapApiCartToState(active);
      setBackendCartId(mapped.id);
      setCartItemIds(mapped.itemIds);
      setCart(mapped.items);
      return mapped.id;
    }
    const created = await api.createCart();
    setBackendCartId(created.id);
    return created.id;
  };

  const syncCartToBackend = async (nextCart: CartItem[]) => {
    if (!user) return;
    const cartId = await ensureBackendCart();
    if (!cartId) return;

    // Fetch existing cart to know current items
    const data = await api.getCarts();
    const list = Array.isArray(data) ? data : data.results || [];
    const active = list.find((c: any) => c.id === cartId) || list.find((c: any) => c.status === 'active');
    const existingItems: Record<number, number> = {};
    (active?.items || []).forEach((item: any) => {
      const pid = item.product?.id || item.product;
      if (pid) existingItems[pid] = item.id;
    });

    const seen = new Set<number>();
    for (const item of nextCart) {
      const pid = item.id;
      const itemId = existingItems[pid];
      if (itemId) {
        await api.updateCartItem(itemId, { quantity: item.quantity, unit_price: item.price });
      } else {
        const created = await api.addCartItem(cartId, pid, item.quantity, item.price);
        existingItems[pid] = created.id;
      }
      seen.add(pid);
    }

    // delete removed
    for (const [pidStr, itemId] of Object.entries(existingItems)) {
      const pid = Number(pidStr);
      if (!seen.has(pid)) {
        await api.deleteCartItem(itemId);
      }
    }

    setBackendCartId(cartId);
    setCartItemIds(existingItems);
  };

  const login = async (email: string, password: string, role: 'admin' | 'customer' = 'customer') => {
    try {
      // Try to authenticate against backend; backend expects username by default.
      // We pass the whole email as username — most dev setups use email as username.
      const auth = await (await import('@/lib/auth')).default.login(email, password);
      const token = auth?.access || null;
      // attempt to fetch full profile from backend
      try {
        const profile = await api.getMe();
        const name = (profile.first_name || profile.username || '').trim() || email.split('@')[0];
        setUser({ id: profile.id || 1, name, email: profile.email || email, role: profile.is_staff ? 'admin' : 'customer' });
        toast({ title: `Welcome back, ${name}` });
      } catch (e) {
        // fallback minimal info
        const name = email.split('@')[0];
        setUser({ id: 1, name, email, role });
        toast({ title: `Welcome back, ${name}` });
      }
      return;
    } catch (err: any) {
      console.error('Login failed', err);
      toast({ title: 'Login failed', description: err?.message || String(err) });
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setBackendCartId(null);
    setCartItemIds({});
    // remove token
    (async () => { const auth = await import('@/lib/auth'); auth.default.logout(); })();
    toast({ title: "Logged out successfully" });
  };

  // Hydrate user from stored JWT on refresh
  useEffect(() => {
    const token = getToken();
    if (!token || user) return;
    (async () => {
      try {
        const profile = await api.getMe();
        const name = (profile.first_name || profile.username || '').trim() || (profile.email || '').split('@')[0] || 'User';
        setUser({ id: profile.id || 1, name, email: profile.email || '', role: profile.is_staff ? 'admin' : 'customer' });
      } catch (e) {
        console.warn('Hydrate user failed; clearing token', e);
        logout();
      }
    })();
  }, [user]);

  // When user logs in, sync local cart to backend and pull active cart
  useEffect(() => {
    if (!user) {
      setBackendCartId(null);
      setCartItemIds({});
      return;
    }
    (async () => {
      try {
        await ensureBackendCart();
        await syncCartToBackend(cart);
      } catch (e) {
        console.warn('Cart sync failed', e);
      }
    })();
  }, [user]);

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
      const next = existing
        ? prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p)
        : [...prev, { ...product, quantity: 1 }];
      if (user) {
        syncCartToBackend(next).catch(e => console.warn('sync add failed', e));
      }
      return next;
    });
    toast({ title: "Added to cart" });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => {
      const next = prev.filter(p => p.id !== productId);
      if (user) {
        syncCartToBackend(next).catch(e => console.warn('sync remove failed', e));
      }
      return next;
    });
  };

  const updateCartQuantity = (productId: number, quantity: number) => {
    setCart(prev => {
      let next: CartItem[] = prev;
      if (quantity <= 0) {
        next = prev.filter(p => p.id !== productId);
      } else {
        next = prev.map(p => p.id === productId ? { ...p, quantity } : p);
      }
      if (user) {
        syncCartToBackend(next).catch(e => console.warn('sync qty failed', e));
      }
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    if (user && backendCartId && Object.keys(cartItemIds).length) {
      // best-effort clear backend by deleting items
      Object.values(cartItemIds).forEach(id => api.deleteCartItem(id).catch(() => {}));
      setCartItemIds({});
    }
  };

  const placeOrder = async (details?: { shippingAddress?: string; phone?: string; notes?: string }) => {
    if (cart.length === 0) return null;

    // Sync cart to backend if logged in, then create order via API
    if (user) {
      try {
        await syncCartToBackend(cart);
        const cartId = await ensureBackendCart();
        if (!cartId) throw new Error('Cart not ready');
        const orderResp = await api.createOrder({
          cart: cartId,
          shipping_address: details?.shippingAddress || '',
          phone: details?.phone || '',
          notes: details?.notes || '',
        });
        const newOrder: Order = {
          id: String(orderResp.id),
          date: orderResp.created_at?.slice(0, 10) || new Date().toISOString().split('T')[0],
          items: [...cart],
          total: Number(orderResp.total || cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)),
          status: (orderResp.status as Order['status']) || 'pending',
          customer: user.name,
        };
        setOrders([newOrder, ...orders]);
        setCart([]);
        setCartItemIds({});
        toast({ title: "Order placed successfully!" });
        return orderResp;
      } catch (e: any) {
        console.warn('Order creation failed', e);
        toast({ title: 'Order failed', description: e?.message || String(e), variant: 'destructive' });
        throw e;
      }
    }

    // Guest checkout (local-only)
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
    return { id: newOrder.id, tracking_id: `TRK-GUEST-${Date.now()}` };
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
