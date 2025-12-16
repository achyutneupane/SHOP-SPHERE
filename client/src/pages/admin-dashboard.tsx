import React, { useState } from 'react';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, DollarSign, Users, ShoppingCart, Plus, Trash2, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Product } from '@/lib/store';

export default function AdminDashboard() {
  const { user, products, orders, deleteProduct, addProduct, updateProduct } = useStore();
  const [, setLocation] = useLocation();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  if (!user || user.role !== 'admin') {
    return (
       <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
         <h1 className="text-2xl font-serif">Access Denied</h1>
         <p>You need admin privileges to view this page.</p>
         <Button onClick={() => setLocation('/login')}>Go to Login</Button>
       </div>
    );
  }

  // Mock Analytics Data
  const salesData = [
    { name: 'Mon', sales: 4000 },
    { name: 'Tue', sales: 3000 },
    { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 },
    { name: 'Fri', sales: 1890 },
    { name: 'Sat', sales: 2390 },
    { name: 'Sun', sales: 3490 },
  ];

  const revenueData = [
    { name: 'Week 1', revenue: 12000 },
    { name: 'Week 2', revenue: 19000 },
    { name: 'Week 3', revenue: 15000 },
    { name: 'Week 4', revenue: 22000 },
  ];

  const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="container mx-auto px-4 py-8 bg-muted/20 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="font-serif text-3xl font-medium">Admin Dashboard</h1>
        <div className="text-sm text-muted-foreground">Welcome, {user.name}</div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">+20.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
            <p className="text-xs text-muted-foreground mt-1">+12 since yesterday</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{products.filter(p => p.stock < 10).length} low stock</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">573</div>
            <p className="text-xs text-muted-foreground mt-1">+201 this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Sales Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Revenue Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Product Management */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-serif">Product Inventory</CardTitle>
          <Dialog>
             <DialogTrigger asChild>
                <Button className="rounded-none"><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
             </DialogTrigger>
             <DialogContent>
               <DialogHeader>
                 <DialogTitle className="font-heading uppercase font-bold">Add New Product</DialogTitle>
               </DialogHeader>
               <AddProductForm onSuccess={() => document.body.click()} />
             </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map(product => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium flex items-center gap-3">
                    <img src={product.image} alt={product.name} className="h-10 w-10 object-contain bg-gray-50 border border-gray-100 p-1" />
                    <span className="font-bold uppercase">{product.name}</span>
                  </TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>${product.price}</TableCell>
                  <TableCell>
                    <span className={product.stock < 10 ? "text-red-500 font-bold" : "text-green-600 font-bold"}>
                      {product.stock} units
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                       <Dialog open={!!editingProduct && editingProduct.id === product.id} onOpenChange={(open) => !open && setEditingProduct(null)}>
                         <DialogTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingProduct(product)}>
                             <Edit className="h-4 w-4" />
                           </Button>
                         </DialogTrigger>
                         <DialogContent>
                           <DialogHeader>
                             <DialogTitle className="font-heading uppercase font-bold">Edit Product</DialogTitle>
                           </DialogHeader>
                           {editingProduct && (
                             <EditProductForm 
                               product={editingProduct} 
                               onSuccess={() => setEditingProduct(null)} 
                             />
                           )}
                         </DialogContent>
                       </Dialog>

                       <Button 
                         variant="ghost" 
                         size="icon" 
                         className="h-8 w-8 text-destructive hover:text-destructive"
                         onClick={() => deleteProduct(product.id)}
                       >
                         <Trash2 className="h-4 w-4" />
                       </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function AddProductForm({ onSuccess }: { onSuccess: () => void }) {
  const { addProduct } = useStore();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Drones');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      name,
      price: Number(price),
      category,
      stock: Number(stock),
      image: image || "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
      description,
      features: ["New Arrival", "Official DJI Warranty"]
    });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Product Name</label>
        <Input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. DJI Mavic 3" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase">Price ($)</label>
          <Input type="number" value={price} onChange={e => setPrice(e.target.value)} required placeholder="0.00" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase">Stock</label>
          <Input type="number" value={stock} onChange={e => setStock(e.target.value)} required placeholder="0" />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Category</label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="Drones">Drones</option>
          <option value="Cameras">Cameras</option>
          <option value="Stabilizers">Stabilizers</option>
          <option value="Accessories">Accessories</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Image URL</label>
        <Input value={image} onChange={e => setImage(e.target.value)} placeholder="https://..." />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Description</label>
        <textarea 
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Product details..."
        />
      </div>
      <Button type="submit" className="w-full font-bold uppercase">Add Product</Button>
    </form>
  );
}

function EditProductForm({ product, onSuccess }: { product: Product, onSuccess: () => void }) {
  const { updateProduct } = useStore();
  const [name, setName] = useState(product.name);
  const [price, setPrice] = useState(product.price.toString());
  const [category, setCategory] = useState(product.category);
  const [stock, setStock] = useState(product.stock.toString());
  const [image, setImage] = useState(product.image);
  const [description, setDescription] = useState(product.description);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProduct(product.id, {
      name,
      price: Number(price),
      category,
      stock: Number(stock),
      image,
      description
    });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Product Name</label>
        <Input value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase">Price ($)</label>
          <Input type="number" value={price} onChange={e => setPrice(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase">Stock</label>
          <Input type="number" value={stock} onChange={e => setStock(e.target.value)} required />
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Category</label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option value="Drones">Drones</option>
          <option value="Cameras">Cameras</option>
          <option value="Stabilizers">Stabilizers</option>
          <option value="Accessories">Accessories</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Image URL</label>
        <Input value={image} onChange={e => setImage(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Description</label>
        <textarea 
          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
      </div>
      <Button type="submit" className="w-full font-bold uppercase">Save Changes</Button>
    </form>
  );
}
