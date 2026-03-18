import React, { useState, useEffect } from 'react';
import { useRoute } from 'wouter';
import { useStore } from '@/lib/store';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Minus, Plus, Truck, Package, ShieldCheck, Check } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { Badge } from '@/components/ui/badge';

export default function ProductDetail() {
  const [, params] = useRoute('/product/:slug');
  const { products, addToCart } = useStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState<any | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (params?.slug) {
          const p = await api.getProductBySlug(params.slug);
          if (!mounted) return;
          const mapped = {
            id: p.id,
            slug: p.slug,
            name: p.title,
            price: Number(p.price),
            category: p.category || "Uncategorized",
            image: (p.images && p.images[0] && (p.images[0].image.startsWith("http") ? p.images[0].image : `${(import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000')}${p.images[0].image}`)) || "",
            description: p.description || "",
            stock: p.inventory || 0,
            features: [],
            images: p.images ? p.images.map((img: any) => img.image.startsWith("http") ? img.image : `${(import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000')}${img.image}`) : [],
            max_flight_time: p.max_flight_time || "",
            max_speed: p.max_speed || "",
            camera_sensor: p.camera_sensor || "",
            video_res: p.video_res || "",
            transmission: p.transmission || "",
          };
          setProduct(mapped);
          setSelectedImage(mapped.image);
          return;
        }
      } catch (e) {
        // fallback to store
      }
      const found = products.find(p => p.slug === params?.slug || String(p.id) === params?.slug);
      if (mounted) {
        setProduct(found || null);
        if (found) setSelectedImage(found.image);
      }
    })();
    return () => { mounted = false };
  }, [params?.slug, products]);

  if (!product) return <div className="p-20 text-center font-heading text-xl">Product not found</div>;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    toast({
      title: "Added to cart",
      description: `${quantity} x ${product.name} added to your cart.`
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square bg-white border border-gray-100 flex items-center justify-center p-8">
            <img 
              src={selectedImage || product.image} 
              alt={product.name} 
              className="w-full h-auto max-h-full object-contain"
            />
          </div>
          {product.images && product.images.length > 0 && (
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((img: string, i: number) => (
                <div 
                  key={i} 
                  className={`aspect-square bg-gray-50 border ${selectedImage === img ? 'border-primary' : 'border-gray-100'} cursor-pointer hover:border-primary transition-colors flex items-center justify-center p-2`}
                  onClick={() => setSelectedImage(img)}
                >
                  <img 
                    src={img} 
                    alt={`${product.name} ${i + 1}`}
                    className="w-full h-full object-contain hover:grayscale-0 hover:opacity-100 transition-all" 
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className="text-primary border-primary rounded-none uppercase text-xs font-bold tracking-widest px-2 py-0.5">
                {product.category}
              </Badge>
              {product.stock > 0 && (
                <span className="text-green-600 text-xs font-bold uppercase flex items-center gap-1">
                  <Check className="w-3 h-3" /> In Stock
                </span>
              )}
            </div>
            <h1 className="font-heading text-4xl md:text-5xl font-bold uppercase mb-4 tracking-tight">{product.name}</h1>
            <p className="text-3xl font-bold text-primary">${product.price.toLocaleString()}</p>
          </div>

          <div className="prose prose-stone text-muted-foreground">
            <p className="text-lg leading-relaxed">{product.description}</p>
          </div>

          {/* Key Features */}
          {product.features && (
            <div className="grid grid-cols-2 gap-3">
              {product.features.map((feature, i) => (
                <div key={i} className="bg-gray-50 p-3 text-sm font-semibold border-l-2 border-primary">
                  {feature}
                </div>
              ))}
            </div>
          )}

          <div className="space-y-6 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-input h-12">
                <button 
                  className="px-4 h-full hover:bg-muted transition-colors"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-bold font-mono">{quantity}</span>
                <button 
                  className="px-4 h-full hover:bg-muted transition-colors"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button size="lg" className="flex-1 h-12 rounded-none text-base font-bold uppercase tracking-wide bg-primary hover:bg-primary/90" onClick={handleAddToCart}>
                <ShoppingBag className="mr-2 h-5 w-5" /> Add to Cart
              </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-4 pt-4">
               <div className="flex items-center gap-3 text-sm text-muted-foreground font-medium">
                 <Truck className="h-5 w-5 text-primary" />
                 <span>Free nationwide delivery on all orders</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-muted-foreground font-medium">
                 <ShieldCheck className="h-5 w-5 text-primary" />
                 <span>Official 1-Year DJI Warranty included</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-muted-foreground font-medium">
                 <Package className="h-5 w-5 text-primary" />
                 <span>Secure packaging & insurance</span>
               </div>
            </div>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="specs">
              <AccordionTrigger className="font-heading font-bold uppercase">Technical Specifications</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {product.max_flight_time && (
                    <>
                      <div className="font-bold">Max Flight Time</div>
                      <div>{product.max_flight_time}</div>
                    </>
                  )}
                  {product.max_speed && (
                    <>
                      <div className="font-bold">Max Speed</div>
                      <div>{product.max_speed}</div>
                    </>
                  )}
                  {product.camera_sensor && (
                    <>
                      <div className="font-bold">Camera Sensor</div>
                      <div>{product.camera_sensor}</div>
                    </>
                  )}
                  {product.video_res && (
                    <>
                      <div className="font-bold">Video Res</div>
                      <div>{product.video_res}</div>
                    </>
                  )}
                  {product.transmission && (
                    <>
                      <div className="font-bold">Transmission</div>
                      <div>{product.transmission}</div>
                    </>
                  )}
                  {!product.max_flight_time && !product.max_speed && !product.camera_sensor && !product.video_res && !product.transmission && (
                    <div className="col-span-2 text-center text-muted-foreground">No specifications available</div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger className="font-heading font-bold uppercase">Shipping & Returns</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We ship to all major cities in Nepal via secure courier. Delivery takes 1-3 business days depending on location. Returns accepted for manufacturing defects within 7 days.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
