import React, { useState } from 'react';
import { useRoute } from 'wouter';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ShoppingBag, Minus, Plus, Truck, Package, RotateCcw } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";

export default function ProductDetail() {
  const [, params] = useRoute('/product/:id');
  const { products, addToCart } = useStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);

  const product = products.find(p => p.id === Number(params?.id));

  if (!product) return <div className="p-20 text-center">Product not found</div>;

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
          <div className="aspect-square bg-muted overflow-hidden">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-square bg-muted cursor-pointer hover:opacity-80 transition-opacity">
                 {/* Placeholder thumbnails */}
                 <div className="w-full h-full bg-black/5" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-8">
          <div>
            <p className="text-sm text-muted-foreground uppercase tracking-widest mb-2">{product.category}</p>
            <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4">{product.name}</h1>
            <p className="text-2xl text-primary">${product.price.toFixed(2)}</p>
          </div>

          <div className="prose prose-stone text-muted-foreground">
            <p>{product.description}</p>
          </div>

          <div className="space-y-6 pt-6 border-t">
            <div className="flex items-center gap-4">
              <div className="flex items-center border border-input">
                <button 
                  className="px-4 py-3 hover:bg-muted transition-colors"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button 
                  className="px-4 py-3 hover:bg-muted transition-colors"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Button size="lg" className="flex-1 h-12 rounded-none text-base" onClick={handleAddToCart}>
                <ShoppingBag className="mr-2 h-5 w-5" /> Add to Cart
              </Button>
            </div>
            
            <div className="grid grid-cols-1 gap-4 pt-4">
               <div className="flex items-center gap-3 text-sm text-muted-foreground">
                 <Truck className="h-5 w-5" />
                 <span>Free shipping on orders over $500</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-muted-foreground">
                 <Package className="h-5 w-5" />
                 <span>In stock, ready to ship</span>
               </div>
               <div className="flex items-center gap-3 text-sm text-muted-foreground">
                 <RotateCcw className="h-5 w-5" />
                 <span>30-day return policy</span>
               </div>
            </div>
          </div>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="details">
              <AccordionTrigger className="font-serif">Product Details</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Premium materials sourced sustainably</li>
                  <li>Hand-finished details</li>
                  <li>Dimensions: 24"W x 30"D x 32"H</li>
                  <li>Weight: 25 lbs</li>
                  <li>Care: Wipe with soft, dry cloth</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger className="font-serif">Shipping & Returns</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                We ship worldwide. Standard shipping takes 3-5 business days. Returns are accepted within 30 days of delivery for a full refund.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
