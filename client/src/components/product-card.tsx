import React from 'react';
import { useStore, Product } from '@/lib/store';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'wouter';
import { ShoppingBag, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useStore();

  return (
    <Card className="group overflow-hidden border-none shadow-none hover:shadow-xl transition-all duration-300 rounded-none bg-white">
      <div className="relative aspect-square overflow-hidden bg-gray-50 p-6 flex items-center justify-center">
        <img 
          src={product.image} 
          alt={product.name}
          className="object-contain w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
          <Button 
            size="icon" 
            variant="default" 
            className="rounded-full shadow-lg bg-primary hover:bg-primary/90 text-white"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
          <Link href={`/product/${product.slug || product.id}`}>
            <Button 
              size="icon" 
              variant="secondary" 
              className="rounded-full shadow-lg hover:bg-white hover:text-black transition-colors"
            >
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {product.stock < 10 && (
          <Badge variant="destructive" className="absolute top-2 right-2 rounded-none text-[10px] px-2 py-0.5 uppercase tracking-wide font-bold">
            Low Stock
          </Badge>
        )}
      </div>
      
      <CardContent className="pt-4 pb-2 px-4">
        <p className="text-xs text-primary font-bold uppercase tracking-widest mb-1">{product.category}</p>
        <Link href={`/product/${product.slug || product.id}`}>
          <h3 className="font-heading text-lg font-bold leading-tight mb-1 group-hover:text-primary transition-colors cursor-pointer uppercase">
            {product.name}
          </h3>
        </Link>
        {product.features && (
          <div className="flex flex-wrap gap-1 mt-2">
            {product.features.slice(0, 2).map((feat, i) => (
              <span key={i} className="text-[10px] bg-gray-100 px-1 py-0.5 text-gray-600 font-medium uppercase">
                {feat}
              </span>
            ))}
          </div>
        )}
      </CardContent>
      
      <CardFooter className="px-4 pt-0 pb-4">
        <span className="font-bold text-xl text-foreground">${product.price.toLocaleString()}</span>
      </CardFooter>
    </Card>
  );
};
