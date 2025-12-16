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
    <Card className="group overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow duration-300 rounded-none bg-card">
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img 
          src={product.image} 
          alt={product.name}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
        
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <Button 
            size="icon" 
            variant="secondary" 
            className="rounded-full shadow-lg hover:bg-white hover:text-black transition-colors"
            onClick={(e) => {
              e.preventDefault();
              addToCart(product);
            }}
          >
            <ShoppingBag className="w-4 h-4" />
          </Button>
          <Link href={`/product/${product.id}`}>
            <Button 
              size="icon" 
              variant="secondary" 
              className="rounded-full shadow-lg hover:bg-white hover:text-black transition-colors"
            >
              <Eye className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {product.stock < 5 && (
          <Badge variant="destructive" className="absolute top-2 right-2 rounded-sm text-xs px-2 py-0.5 uppercase tracking-wide">
            Low Stock
          </Badge>
        )}
      </div>
      
      <CardContent className="pt-4 pb-2 px-0">
        <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{product.category}</p>
        <Link href={`/product/${product.id}`}>
          <h3 className="font-serif text-lg font-medium leading-tight mb-1 group-hover:underline decoration-1 underline-offset-4 cursor-pointer">
            {product.name}
          </h3>
        </Link>
      </CardContent>
      
      <CardFooter className="px-0 pt-0 pb-4">
        <span className="font-medium text-primary">${product.price.toFixed(2)}</span>
      </CardFooter>
    </Card>
  );
};
