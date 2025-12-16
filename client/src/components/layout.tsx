import React, { useState } from 'react';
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

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { cart, user, logout, removeFromCart, updateCartQuantity } = useStore();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      {/* Promo Banner */}
      <div className="bg-primary text-primary-foreground py-2 text-center text-xs tracking-widest uppercase font-medium">
        Free Shipping on Orders Over $500
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Mobile Menu Trigger */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>

          {/* Logo */}
          <Link href="/">
            <a className="font-serif text-2xl font-bold tracking-tight">LUMINA</a>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/"><a className="hover:text-primary transition-colors">Home</a></Link>
            <Link href="/shop"><a className="hover:text-primary transition-colors">Shop</a></Link>
            <Link href="/about"><a className="hover:text-primary transition-colors">About</a></Link>
            <Link href="/contact"><a className="hover:text-primary transition-colors">Contact</a></Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="hidden sm:flex">
              <Search className="h-5 w-5" />
            </Button>
            
            {user ? (
              <div className="flex items-center gap-2">
                <Link href={user.role === 'admin' ? "/admin" : "/profile"}>
                  <Button variant="ghost" size="sm" className="hidden sm:flex">
                    {user.role === 'admin' ? 'Admin' : 'Account'}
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
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:max-w-md flex flex-col">
                <SheetHeader className="border-b pb-4">
                  <SheetTitle className="font-serif text-xl">Shopping Cart ({cartCount})</SheetTitle>
                </SheetHeader>
                
                <div className="flex-1 overflow-y-auto py-4">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                      <ShoppingBag className="h-12 w-12 mb-4 opacity-20" />
                      <p>Your cart is empty.</p>
                      <Button variant="link" onClick={() => document.body.click()} className="mt-2">
                        Continue Shopping
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-4">
                          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border bg-muted">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex flex-1 flex-col">
                            <div className="flex justify-between text-base font-medium">
                              <h3 className="font-serif">{item.name}</h3>
                              <p className="ml-4">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">{item.category}</p>
                            <div className="flex flex-1 items-end justify-between text-sm">
                              <div className="flex items-center gap-2 border rounded-md px-2 py-1">
                                <button 
                                  className="px-1 hover:bg-muted rounded"
                                  onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                >-</button>
                                <span className="w-4 text-center">{item.quantity}</span>
                                <button 
                                  className="px-1 hover:bg-muted rounded"
                                  onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                >+</button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="font-medium text-primary hover:text-primary/80"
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
                    <div className="flex justify-between text-base font-medium">
                      <p>Subtotal</p>
                      <p>${cartTotal.toFixed(2)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Shipping and taxes calculated at checkout.
                    </p>
                    <Link href="/checkout">
                      <Button className="w-full h-12 text-base" onClick={() => document.body.click()}>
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
            <nav className="flex flex-col gap-4 text-lg font-medium">
              <Link href="/"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Home</a></Link>
              <Link href="/shop"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Shop</a></Link>
              <Link href="/about"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>About</a></Link>
              <Link href="/contact"><a className="hover:text-primary" onClick={() => setIsMobileMenuOpen(false)}>Contact</a></Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="bg-primary text-primary-foreground pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold">LUMINA</h3>
              <p className="text-primary-foreground/70 text-sm leading-relaxed">
                Curating the finest minimalist furniture and decor for the modern home. Quality, sustainability, and timeless design.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium mb-4 uppercase tracking-widest text-sm">Shop</h4>
              <ul className="space-y-2 text-sm text-primary-foreground/70">
                <li><Link href="/shop">All Products</Link></li>
                <li><Link href="/shop?category=Furniture">Furniture</Link></li>
                <li><Link href="/shop?category=Lighting">Lighting</Link></li>
                <li><Link href="/shop?category=Decor">Decor</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-4 uppercase tracking-widest text-sm">Company</h4>
              <ul className="space-y-2 text-sm text-primary-foreground/70">
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><Link href="/terms">Terms & Conditions</Link></li>
                <li><Link href="/privacy">Privacy Policy</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium mb-4 uppercase tracking-widest text-sm">Newsletter</h4>
              <p className="text-sm text-primary-foreground/70 mb-4">
                Subscribe to receive updates, access to exclusive deals, and more.
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="bg-primary-foreground/10 border-none text-primary-foreground placeholder:text-primary-foreground/40 px-3 py-2 text-sm w-full focus:outline-none focus:ring-1 focus:ring-primary-foreground/30 rounded-none"
                />
                <Button variant="secondary" className="rounded-none">Subscribe</Button>
              </div>
            </div>
          </div>
          
          <Separator className="bg-primary-foreground/10 mb-8" />
          
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-primary-foreground/40">
            <p>&copy; 2024 Lumina. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <span>Instagram</span>
              <span>Pinterest</span>
              <span>Twitter</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
