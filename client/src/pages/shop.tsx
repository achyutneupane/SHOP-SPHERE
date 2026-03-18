import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useSearch } from 'wouter';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, X } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export default function ShopPage() {
  const searchString = useSearch();
  const [category, setCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [sortBy, setSortBy] = useState("featured");
  const [serverProducts, setServerProducts] = useState<any[]>([]);
  const [serverCategories, setServerCategories] = useState<any[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>('');
  const [hasNext, setHasNext] = useState<boolean>(false);
  const [hasPrevious, setHasPrevious] = useState<boolean>(false);

  const sourceProducts = serverProducts;
  const categories = serverCategories.length > 0
    ? serverCategories.map((c: any) => c.name)
    : Array.from(new Set(sourceProducts.map(p => p.category)));

  const filteredProducts = sourceProducts
    .filter(p => !category || (p.category && p.category.toLowerCase() === category.toLowerCase()))
    .filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0; // featured/default
    });

  const clearFilters = () => {
    setCategory(null);
    setPriceRange([0, 100000]);
    setSortBy("featured");
  };

  // keep category in sync with query string (?category=...)
  useEffect(() => {
    const params = new URLSearchParams(searchString || '');
    const cat = params.get('category');
    setCategory(cat);
    setPage(1);
  }, [searchString]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await api.getCategories();
        if (!mounted) return;
        const list = Array.isArray(data) ? data : data.results || [];
        setServerCategories(list);
      } catch (e) {
        console.warn('Failed to load categories (shop page)', e);
      }
    })();

    return () => { mounted = false };
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const params: any = { page, page_size: 500 };
        if (search) params.search = search;
        if (category) params.category = category;
        if (sortBy === 'price-asc') params.ordering = 'price';
        if (sortBy === 'price-desc') params.ordering = '-price';
        const data = await api.getProducts(params);
        if (!mounted) return;
        const list = Array.isArray(data) ? data : data.results || [];
        const mapped = list.map((p: any) => ({
          id: p.id,
          slug: p.slug,
          name: p.title,
          price: Number(p.price),
          category: p.category || 'Uncategorized',
          image: api.toAbsoluteMediaUrl(p.images?.[0]?.image),
          description: p.description || '',
          stock: p.inventory || 0,
        }));
        setServerProducts(mapped);
        setCount(data.count ?? null);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
      } catch (e) {
        // keep using local products if API fails
        console.warn('Failed to load products (shop page)', e);
      }
    })();
    return () => { mounted = false };
  }, [page, search, sortBy, category]);

  const FilterContent = () => (
    <div className="space-y-8">
      <div>
        <h3 className="font-serif text-lg font-medium mb-4">Categories</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="all" 
              checked={category === null}
              onCheckedChange={() => setCategory(null)}
            />
            <label htmlFor="all" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
              All Products
            </label>
          </div>
          {categories.map(cat => (
            <div key={cat} className="flex items-center space-x-2">
              <Checkbox 
                id={cat} 
                checked={category === cat}
                onCheckedChange={() => setCategory(cat)}
              />
              <label htmlFor={cat} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {cat}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-serif text-lg font-medium mb-4">Price Range</h3>
        <Slider
          defaultValue={[0, 100000]}
          max={100000}
          step={100}
          value={priceRange}
          onValueChange={setPriceRange}
          className="mb-4"
        />
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>${priceRange[0]}</span>
          <span>${priceRange[1]}</span>
        </div>
      </div>

      <Button variant="outline" className="w-full rounded-none" onClick={clearFilters}>
        Clear Filters
      </Button>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
        <div>
          <h1 className="font-serif text-4xl font-medium mb-2">Shop Collection</h1>
          <p className="text-muted-foreground">
            Showing {filteredProducts.length} results
          </p>
        </div>

          <div className="flex gap-4 items-center w-full md:w-auto">
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => { setSearch((e.target as HTMLInputElement).value); setPage(1); }}
              className="rounded-none md:w-64"
            />
          {/* Mobile Filter */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="md:hidden rounded-none flex-1">
                <Filter className="mr-2 h-4 w-4" /> Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <div className="py-6">
                <FilterContent />
              </div>
            </SheetContent>
          </Sheet>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[180px] rounded-none">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Desktop Sidebar */}
        <div className="hidden md:block col-span-1">
          <FilterContent />
        </div>

        {/* Product Grid */}
        <div className="col-span-1 md:col-span-3">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-lg text-muted-foreground mb-4">No products found matching your criteria.</p>
              <Button onClick={clearFilters} variant="link">Clear all filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
