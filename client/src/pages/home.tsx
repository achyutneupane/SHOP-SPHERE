import React from 'react';
import { useStore } from '@/lib/store';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';
import heroImage from '@assets/generated_images/cinematic_drone_flying_over_himalayas.png';
import { ArrowRight, Truck, ShieldCheck, MapPin } from 'lucide-react';

export default function HomePage() {
  const { products } = useStore();
  const featuredProducts = products.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[90vh] w-full overflow-hidden bg-black">
        <img 
          src={heroImage} 
          alt="DJI Drone Himalayas" 
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
        
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4 space-y-6 max-w-4xl text-white">
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 space-y-6">
              <span className="inline-block py-1 px-3 border border-white/30 text-xs font-bold uppercase tracking-widest mb-4">
                Explore the Unseen
              </span>
              <h1 className="font-heading text-6xl md:text-8xl font-bold tracking-tight leading-none uppercase">
                The Future of <br/> <span className="text-primary">Aerial Imaging</span>
              </h1>
              <p className="text-lg md:text-xl font-light text-gray-300 max-w-xl leading-relaxed">
                Capture your world from a new perspective. Authorized DJI retailer in Nepal, bringing you the latest in drone technology.
              </p>
              <div className="pt-8 flex flex-col sm:flex-row gap-4">
                <Link href="/shop">
                  <Button size="lg" className="h-14 px-8 text-base font-bold uppercase tracking-wide rounded-none bg-primary text-white hover:bg-primary/90 border-none">
                    Shop Drones
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold uppercase tracking-wide rounded-none text-white border-white hover:bg-white hover:text-black">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 -mt-24 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 bg-white shadow-xl">
          <div className="flex flex-col items-center text-center space-y-4 p-8 border-b md:border-b-0 md:border-r border-gray-100 group hover:bg-gray-50 transition-colors">
            <Truck className="h-10 w-10 text-primary mb-2" />
            <h3 className="font-heading text-xl font-bold uppercase">Nationwide Delivery</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Fast and secure delivery to all major cities in Nepal including Kathmandu, Pokhara, and Chitwan.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-8 border-b md:border-b-0 md:border-r border-gray-100 group hover:bg-gray-50 transition-colors">
            <ShieldCheck className="h-10 w-10 text-primary mb-2" />
            <h3 className="font-heading text-xl font-bold uppercase">Official Warranty</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Genuine products with official DJI warranty and after-sales support services.
            </p>
          </div>
          <div className="flex flex-col items-center text-center space-y-4 p-8 group hover:bg-gray-50 transition-colors">
            <MapPin className="h-10 w-10 text-primary mb-2" />
            <h3 className="font-heading text-xl font-bold uppercase">Local Service Center</h3>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Expert technicians available at our Kathmandu service center for repairs and maintenance.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-12 border-b pb-4">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-widest text-primary font-bold">New Arrivals</p>
            <h2 className="font-heading text-4xl font-bold uppercase">Latest Gear</h2>
          </div>
          <Link href="/shop">
            <Button variant="link" className="group text-base font-bold uppercase p-0 h-auto text-foreground">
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
          <div className="relative group overflow-hidden h-full bg-black">
            <img 
              src="https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80" 
              alt="Drones" 
              className="w-full h-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-60"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
              <h3 className="font-heading text-4xl font-bold text-white mb-4 uppercase">Consumer Drones</h3>
              <p className="text-gray-300 text-center max-w-md mb-8">
                Unleash your creativity with our range of portable and powerful camera drones.
              </p>
              <Link href="/shop?category=Drones">
                <Button variant="outline" className="text-white border-white hover:bg-white hover:text-black rounded-none font-bold uppercase px-8 py-6">
                  Explore Drones
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-rows-2 gap-4 h-full">
            <div className="relative group overflow-hidden bg-black">
              <img 
                src="https://images.unsplash.com/photo-1589256469067-ea99122bbdc4?w=800&q=80" 
                alt="Action Cameras" 
                className="w-full h-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-60"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h3 className="font-heading text-3xl font-bold text-white mb-4 uppercase">Handheld Imaging</h3>
                <Link href="/shop?category=Cameras">
                  <Button variant="outline" size="sm" className="text-white border-white hover:bg-white hover:text-black rounded-none font-bold uppercase">
                    Shop Cameras
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative group overflow-hidden bg-black">
              <img 
                src="https://images.unsplash.com/photo-1622359524675-80252b4142f3?w=800&q=80" 
                alt="Stabilizers" 
                className="w-full h-full object-cover opacity-70 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-60"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h3 className="font-heading text-3xl font-bold text-white mb-4 uppercase">Professional Gimbals</h3>
                <Link href="/shop?category=Stabilizers">
                  <Button variant="outline" size="sm" className="text-white border-white hover:bg-white hover:text-black rounded-none font-bold uppercase">
                    Shop Gimbals
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Section */}
      <section className="bg-gray-100 py-20">
         <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
               <span className="text-primary font-bold uppercase tracking-widest text-sm">Enterprise Solutions</span>
               <h2 className="font-heading text-4xl font-bold uppercase text-gray-900">Empowering Industries</h2>
               <p className="text-gray-600 leading-relaxed">
                  DJI Enterprise drones are transforming workflows in agriculture, construction, public safety, and infrastructure inspection across Nepal.
               </p>
               <Button className="rounded-none bg-black text-white hover:bg-gray-800 font-bold px-8">Contact Enterprise Sales</Button>
            </div>
            <div className="flex-1 h-[400px] bg-gray-200 w-full relative overflow-hidden">
               <img src="https://images.unsplash.com/photo-1521405924368-64c5b84bec60?w=800&q=80" alt="Enterprise Drone" className="w-full h-full object-cover" />
            </div>
         </div>
      </section>
    </div>
  );
}
