import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useStore } from '@/lib/store';
import { ShoppingBag, User, Menu, X, Search, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter
} from "@/components/ui/sheet";
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import api from '@/lib/api';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cart, user, logout, removeFromCart, updateCartQuantity } = useStore();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getCategories();
        const list = Array.isArray(data) ? data : data.results || [];
        setCategories(list);
      } catch (e) {
        console.warn('Failed to load categories', e);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans text-foreground">
      {/* Promo Banner */}
      <div className="bg-foreground text-background py-2 text-center text-xs tracking-widest uppercase font-bold">
        Authorized DJI Retailer | Free Shipping Nepal-Wide
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          {/* Mobile Menu Trigger */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>

          {/* Logo */}
          <Link href="/">
            <a className="flex items-center gap-2">
               <span className="font-heading text-3xl font-bold tracking-tight">DJI STORE NEPAL</span>
            </a>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wide uppercase">
            <Link href="/"><a className="hover:text-primary transition-colors">Home</a></Link>
            <Link href="/shop"><a className="hover:text-primary transition-colors">Shop</a></Link>
            {categories.slice(0, 4).map((cat) => (
              <Link key={cat.id || cat.slug || cat.name} href={`/shop?category=${encodeURIComponent(cat.name)}`}>
                <a className="hover:text-primary transition-colors">{cat.name}</a>
              </Link>
            ))}
            <Link href="/about"><a className="hover:text-primary transition-colors">About</a></Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden sm:flex">
              <Search className="h-5 w-5" />
            </Button>
            
            {user ? (
              <div className="flex items-center gap-2">
                <Link href={user.role === 'admin' ? "/admin" : "/orders"}>
                  <Button variant="ghost" size="sm" className="hidden sm:flex font-medium">
                    {user.role === 'admin' ? 'Admin' : 'Orders'}
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={logout}>
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingBag className="h-5 w-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader className="border-b pb-4">
                  <SheetTitle className="font-heading text-2xl uppercase font-bold">My Cart ({cartCount})</SheetTitle>
                </SheetHeader>
                
                <div className="flex-1 overflow-y-auto py-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                      <ShoppingBag className="h-12 w-12 mb-4 opacity-20" />
                      <p>Your cart is empty.</p>
                      <Button variant="link" onClick={() => document.body.click()} className="mt-2 text-primary">
                        Start Shopping
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-4">
                          <div className="h-20 w-20 flex-shrink-0 overflow-hidden bg-muted flex items-center justify-center">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-auto object-contain p-2"
                            />
                          </div>
                          <div className="flex flex-1 flex-col">
                            <div className="flex justify-between text-base font-bold">
                              <h3 className="font-heading uppercase">{item.name}</h3>
                              <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{item.category}</p>
                            <div className="flex flex-1 items-end justify-between text-sm">
                              <div className="flex items-center gap-2 border rounded-none px-2 py-1">
                                <button 
                                  className="px-1 hover:bg-muted"
                                  onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                >-</button>
                                <span className="w-4 text-center font-mono">{item.quantity}</span>
                                <button 
                                  className="px-1 hover:bg-muted"
                                  onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                >+</button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="font-medium text-destructive hover:text-destructive/80 text-xs uppercase"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between text-base font-bold">
                      <p className="uppercase">Subtotal</p>
                      <p>${cartTotal.toFixed(2)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Shipping calculated at checkout.
                    </p>
                    <Link href="/checkout">
                      <Button className="w-full h-12 text-base font-bold uppercase tracking-wider rounded-none" onClick={() => document.body.click()}>
                        Checkout
                      </Button>
                    </Link>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-b bg-background p-4 space-y-4 animate-in slide-in-from-top-5">
            <nav className="flex flex-col gap-4 text-lg font-bold uppercase">
              <Link href="/"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Home</a></Link>
              <Link href="/shop"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Products</a></Link>
              {categories.map((cat) => (
                <Link key={cat.id || cat.slug || cat.name} href={`/shop?category=${encodeURIComponent(cat.name)}`}>
                  <a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>{cat.name}</a>
                </Link>
              ))}
              <Link href="/about"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>About DJI</a></Link>
              <Link href="/contact"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Contact</a></Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-foreground text-background pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <h3 className="font-heading text-2xl font-bold uppercase">DJI STORE NEPAL</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                The official authorized retailer for DJI products in Nepal. Bringing you the latest in drone technology, handheld imaging, and education.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 uppercase tracking-widest text-sm text-white">Products</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {(categories.length ? categories : []).slice(0, 6).map((cat) => (
                  <li key={cat.id || cat.slug || cat.name}>
                    <Link href={`/shop?category=${encodeURIComponent(cat.name)}`} className="hover:text-white transition-colors">{cat.name}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase tracking-widest text-sm text-white">Support</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link href="/support" className="hover:text-white transition-colors">Product Support</Link></li>
                <li><Link href="/repair" className="hover:text-white transition-colors">Repair Services</Link></li>
                <li><Link href="/warranty" className="hover:text-white transition-colors">Warranty Policy</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-4 uppercase tracking-widest text-sm text-white">Stay Updated</h4>
              <p className="text-sm text-gray-400 mb-4">
                Subscribe for the latest product launches and exclusive offers.
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="bg-white/10 border-none text-white placeholder:text-white/40 px-3 py-2 text-sm w-full focus:outline-none focus:ring-1 focus:ring-primary rounded-none"
                />
                <Button className="rounded-none bg-primary hover:bg-primary/90 text-white font-bold">GO</Button>
              </div>
            </div>
          </div>
          
          <Separator className="bg-white/10 mb-8" />
          
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
            <p>&copy; 2024 DJI Store Nepal. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <span className="hover:text-white cursor-pointer">Instagram</span>
              <span className="hover:text-white cursor-pointer">Facebook</span>
              <span className="hover:text-white cursor-pointer">YouTube</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
