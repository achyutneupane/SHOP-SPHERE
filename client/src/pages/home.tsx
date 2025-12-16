import React from 'react';
import { useStore } from '@/lib/store';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import heroImage from '@assets/generated_images/minimalist_luxury_interior_hero_banner.png';
import { ArrowRight, Truck, ShieldCheck, RefreshCw } from 'lucide-react';

export default function HomePage() {
  const { products } = useStore();
  const featuredProducts = products.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full overflow-hidden bg-muted">
        <img 
          src={heroImage} 
          alt="Modern Living Room" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
        
        <div className="absolute inset-0 flex items-center justify-center text-center">
          <div className="container px-4 space-y-6 max-w-4xl text-white animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight leading-tight">
              Elevate Your <br/> Living Space
            </h1>
            <p className="text-lg md:text-xl font-light text-white/90 max-w-2xl mx-auto leading-relaxed">
              Discover our curated collection of minimalist furniture and home decor designed for the modern lifestyle.
            </p>
            <div className="pt-8">
              <Link href="/shop">
                <Button size="lg" className="h-14 px-8 text-base rounded-none bg-white text-black hover:bg-white/90 border-none">
                  Shop Collection
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-y">
          <div className="flex flex-col items-center text-center space-y-4 p-4">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Truck className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium">Free Shipping</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Complimentary shipping on all orders over $500. Handled with care.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-4 border-t md:border-t-0 md:border-l border-b md:border-b-0 md:border-r">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium">Authentic Quality</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every piece is verified for authenticity and crafted with premium materials.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-4">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <RefreshCw className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-serif text-lg font-medium">Easy Returns</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Not in love? Return it within 30 days for a full refund.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-12">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">New Arrivals</p>
            <h2 className="font-serif text-4xl font-medium">Featured Collection</h2>
          </div>
          <Link href="/shop">
            <Button variant="link" className="group text-base p-0 h-auto">
              View All <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Category Grid */}
      <section className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[600px]">
          <div className="relative group overflow-hidden bg-muted h-full">
            <img 
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80" 
              alt="Furniture" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <h3 className="font-serif text-3xl mb-4">Furniture</h3>
                <Link href="/shop?category=Furniture">
                  <Button variant="outline" className="text-white border-white hover:bg-white hover:text-black rounded-none">
                    Explore
                  </Button>
                </Link>
              </div>
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4 h-full">
            <div className="relative group overflow-hidden bg-muted">
              <img 
                src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80" 
                alt="Decor" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <h3 className="font-serif text-2xl mb-3">Decor</h3>
                  <Link href="/shop?category=Decor">
                    <Button variant="outline" size="sm" className="text-white border-white hover:bg-white hover:text-black rounded-none">
                      Explore
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
            <div className="relative group overflow-hidden bg-muted">
              <img 
                src="https://images.unsplash.com/photo-1507473888900-52a11b2d32fe?w=800&q=80" 
                alt="Lighting" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white">
                  <h3 className="font-serif text-2xl mb-3">Lighting</h3>
                  <Link href="/shop?category=Lighting">
                    <Button variant="outline" size="sm" className="text-white border-white hover:bg-white hover:text-black rounded-none">
                      Explore
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-muted py-24">
        <div className="container mx-auto px-4 text-center max-w-xl">
          <h2 className="font-serif text-3xl font-medium mb-4">Join Our Mailing List</h2>
          <p className="text-muted-foreground mb-8">
            Sign up for our newsletter to receive updates, access to exclusive deals, and design inspiration.
          </p>
          <div className="flex gap-2 max-w-md mx-auto">
            <input 
              type="email" 
              placeholder="Email address" 
              className="flex-1 bg-background border border-input px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-primary rounded-none"
            />
            <Button className="px-8 rounded-none">Subscribe</Button>
          </div>
        </div>
      </section>
    </div>
  );
}
