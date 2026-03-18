import React, { useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import { useStore, Order, Product } from '@/lib/store';
import { useLocation } from 'wouter';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Package, DollarSign, Users, ShoppingCart, Plus, Trash2, Edit, TrendingUp, AlertTriangle, Activity, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function AdminDashboard() {
  const { user, products, orders, deleteProduct, addProduct, updateProduct } = useStore();
  const [apiOrders, setApiOrders] = useState<Order[]>(orders);
  const [, setLocation] = useLocation();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    (async () => {
      try {
        const cats = await api.getCategories();
        setCategories(Array.isArray(cats) ? cats : (cats.results || []));
      } catch (e) {
        console.warn('Failed to load categories', e);
      }
    })();
  }, []);

  // Mock Analytics Data (can be replaced by real metrics when API is ready)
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

  useEffect(() => {
    (async () => {
      try {
        const data = await api.getOrders();
        const list = Array.isArray(data) ? data : data.results || [];
        const mapped: Order[] = list.map((o: any) => ({
          id: String(o.id),
          date: o.created_at?.slice(0, 10) || '',
          items: [],
          total: Number(o.total || 0),
          status: (o.status as Order['status']) || 'pending',
          customer: o.user || 'Customer',
        }));
        setApiOrders(mapped);
      } catch (e) {
        console.warn('Failed to load orders from API, using store data', e);
        setApiOrders(orders);
      }
    })();
  }, [orders]);

  const metrics = useMemo(() => {
    const totalRevenue = apiOrders.reduce((sum, order) => sum + order.total, 0);
    const avgOrder = apiOrders.length ? totalRevenue / apiOrders.length : 0;
    const pending = apiOrders.filter(o => o.status === 'pending').length;
    const processing = apiOrders.filter(o => o.status === 'processing').length;
    const lowStock = products.filter(p => p.stock < 10).length;
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    return { totalRevenue, avgOrder, pending, processing, lowStock, inventoryValue };
  }, [apiOrders, products]);

  const lowStockProducts = useMemo(() => products.filter(p => p.stock < 12).slice(0, 5), [products]);
  const recentOrders = useMemo(() => apiOrders.slice(0, 5), [apiOrders]);
  const queueOrders = useMemo(() => apiOrders.filter(o => o.status === 'pending' || o.status === 'processing'), [apiOrders]);
  const filteredProducts = useMemo(() => {
    const byCategory = categoryFilter === 'all' ? products : products.filter(p => p.category === categoryFilter);
    return byCategory.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()));
  }, [products, productSearch, categoryFilter]);

  const statusBadge: Record<Order['status'], string> = {
    pending: 'bg-amber-100 text-amber-900 border-amber-200',
    processing: 'bg-blue-100 text-blue-900 border-blue-200',
    shipped: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200'
  };

  const formatCurrency = (value: number) => `$${value.toLocaleString()}`;

  if (!user || user.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <h1 className="text-2xl font-serif">Access Denied</h1>
        <p>You need admin privileges to view this page.</p>
        <Button onClick={() => setLocation('/login')}>Go to Login</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary/40 to-background">
      <div className="container mx-auto px-4 py-10 space-y-8">
        <Card className="relative overflow-hidden border-border/60 bg-background/80 shadow-lg">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.12),_transparent_45%),_radial-gradient(circle_at_bottom_right,_rgba(15,23,42,0.12),_transparent_35%)]" />
          <CardContent className="relative p-8 flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Admin Control Center</p>
                <h1 className="mt-2 text-3xl md:text-4xl font-heading font-bold tracking-tight">Welcome back, {user.name}</h1>
                <p className="text-sm text-muted-foreground mt-2 max-w-2xl">Monitor the pulse of the business, act on inventory, and keep fulfillment flowing without leaving this screen.</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge className="rounded-none border border-primary/20 bg-primary/10 text-primary">Live</Badge>
                <Button variant="outline" className="rounded-none" onClick={() => setLocation('/shop')}>
                  <ArrowUpRight className="h-4 w-4 mr-2" /> View Storefront
                </Button>
                <Button variant="secondary" className="rounded-none" onClick={() => {
                  setLocation('/orders-queue');
                }}>
                  <ShoppingCart className="h-4 w-4 mr-2" /> Orders in Queue
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="rounded-none" data-add-product><Plus className="h-4 w-4 mr-2" /> New Product</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="font-heading uppercase font-bold">Add New Product</DialogTitle>
                    </DialogHeader>
                    <AddProductForm onSuccess={() => document.body.click()} />
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Revenue"
                icon={<DollarSign className="h-4 w-4" />}
                value={formatCurrency(metrics.totalRevenue)}
                delta="+20.1% vs last month"
              />
              <StatCard
                title="Orders In Queue"
                icon={<ShoppingCart className="h-4 w-4" />}
                value={`${queueOrders.length}`}
                delta={`${metrics.pending} pending, ${metrics.processing} processing`}
              />
              <StatCard
                title="Avg. Order Value"
                icon={<TrendingUp className="h-4 w-4" />}
                value={formatCurrency(metrics.avgOrder)}
                delta="Steady week over week"
              />
              <StatCard
                title="Inventory Value"
                icon={<Package className="h-4 w-4" />}
                value={formatCurrency(metrics.inventoryValue)}
                delta={`${metrics.lowStock} low-stock SKUs`}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Performance</p>
                <CardTitle className="font-serif">Sales Velocity</CardTitle>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-primary" />Sales</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }} />
                    <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Ops Pulse</p>
              <CardTitle className="font-serif">Fulfillment Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2 text-muted-foreground"><Clock className="h-4 w-4" /> SLA on-time</span>
                <span>94%</span>
              </div>
              <Progress value={94} className="h-2" />
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2 text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Stock accuracy</span>
                <span>97%</span>
              </div>
              <Progress value={97} className="h-2" />
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2 text-muted-foreground"><Activity className="h-4 w-4" /> Returns rate</span>
                <span>2.1%</span>
              </div>
              <Progress value={2.1} className="h-2" />
              <Separator />
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span>{metrics.lowStock} products are running low. Reorder before week end.</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Cashflow</p>
                <CardTitle className="font-serif">Revenue Trend</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }} />
                    <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Recent Orders</p>
              <CardTitle className="font-serif">Fulfillment Queue</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4" id="orders-queue">
              {recentOrders.length === 0 && <p className="text-sm text-muted-foreground">No orders yet.</p>}
              {recentOrders.map(order => (
                <div key={order.id} className="rounded-lg border bg-secondary/60 p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{order.id}</div>
                    <Badge className={`border ${statusBadge[order.status]}`}>{order.status}</Badge>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
                    <span>{order.customer}</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Placed {order.date}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card id="orders-queue">
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Operations</p>
              <CardTitle className="font-serif">Orders In Queue</CardTitle>
            </div>
            <div className="text-sm text-muted-foreground">{queueOrders.length} queued · {orders.length} total</div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {queueOrders.map(order => (
                  <TableRow key={order.id} className="hover:bg-muted/40">
                    <TableCell className="font-semibold">{order.id}</TableCell>
                    <TableCell><Badge className={`border ${statusBadge[order.status]}`}>{order.status}</Badge></TableCell>
                    <TableCell>{order.customer}</TableCell>
                    <TableCell>{order.items?.length ?? 0}</TableCell>
                    <TableCell>{formatCurrency(order.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {queueOrders.length === 0 && <p className="p-4 text-sm text-muted-foreground">No orders are currently pending or processing.</p>}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card className="xl:col-span-2">
            <CardHeader className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Catalog</p>
                <CardTitle className="font-serif">Product Inventory</CardTitle>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products"
                  className="h-10 w-full sm:w-56"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="flex h-10 w-full sm:w-40 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="all">All categories</option>
                  {[...new Set(products.map(p => p.category))].map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" className="rounded-none" data-add-product><Plus className="h-4 w-4 mr-2" /> Add Product</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="font-heading uppercase font-bold">Add New Product</DialogTitle>
                    </DialogHeader>
                    <AddProductForm onSuccess={() => document.body.click()} />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="overflow-hidden">
              <div className="overflow-x-auto">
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
                    {filteredProducts.map(product => (
                      <TableRow key={product.id} className="hover:bg-muted/40">
                        <TableCell className="font-medium flex items-center gap-3">
                          <img src={product.image} alt={product.name} className="h-10 w-10 object-contain bg-gray-50 border border-gray-100 p-1" />
                          <div className="space-y-1">
                            <span className="font-semibold uppercase leading-tight">{product.name}</span>
                            <p className="text-xs text-muted-foreground line-clamp-1">{product.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>{formatCurrency(product.price)}</TableCell>
                        <TableCell>
                          <span className={product.stock < 10 ? 'text-destructive font-bold' : 'text-emerald-600 font-bold'}>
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
                              onClick={async () => {
                                try {
                                  await api.deleteProductApi(product.id);
                                  deleteProduct(product.id);
                                } catch (e) {
                                  console.warn('Delete product failed', e);
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredProducts.length === 0 && (
                  <div className="p-6 text-center text-sm text-muted-foreground">No products match your filters.</div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col gap-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Alerts</p>
              <CardTitle className="font-serif">Low Stock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lowStockProducts.length === 0 && <p className="text-sm text-muted-foreground">All products are healthy.</p>}
              {lowStockProducts.map(product => (
                <div key={product.id} className="flex items-start justify-between gap-4 rounded-lg border bg-secondary/60 p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden border bg-white">
                      <img src={product.image} alt={product.name} className="h-full w-full object-contain" />
                    </div>
                    <div>
                      <p className="font-semibold uppercase text-sm">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.category}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-none border-amber-300 text-amber-700">{product.stock} left</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Categories</p>
                <CardTitle className="font-serif">Manage Collections</CardTitle>
              </div>
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="rounded-none" data-add-category><Plus className="mr-2 h-4 w-4" /> Add Category</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle className="font-heading uppercase font-bold">Add Category</DialogTitle>
                  </DialogHeader>
                  <AddCategoryForm onCreated={(c: any) => setCategories(prev => [c, ...prev])} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map(cat => (
                    <TableRow key={cat.id}>
                      <TableCell>{cat.name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8"><Edit className="h-4 w-4" /></Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle className="font-heading uppercase font-bold">Edit Category</DialogTitle>
                              </DialogHeader>
                              <EditCategoryForm category={cat} onUpdated={(c: any) => setCategories(prev => prev.map(p => p.id === c.id ? c : p))} />
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={async () => { try { await api.deleteCategory(cat.id); setCategories(prev => prev.filter(p => p.id !== cat.id)); } catch (e) { console.warn(e); } }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {categories.length === 0 && <p className="text-sm text-muted-foreground p-4">No categories yet.</p>}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/10 via-background to-secondary/60 border border-primary/10">
            <CardHeader>
              <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Command Shortcuts</p>
              <CardTitle className="font-serif">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <QuickAction title="Add Product" description="Drop a new SKU into the catalog" icon={<Plus className="h-5 w-5" />} onClick={() => document.querySelector<HTMLButtonElement>('[data-add-product]')?.click()} />
              <QuickAction title="Bulk Update" description="Sync pricing and inventory" icon={<Activity className="h-5 w-5" />} onClick={() => setCategoryFilter('all')} />
              <QuickAction title="Review Orders" description="Jump to latest orders" icon={<ShoppingCart className="h-5 w-5" />} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
              <QuickAction title="Create Category" description="Open the category drawer" icon={<Users className="h-5 w-5" />} onClick={() => document.querySelector<HTMLButtonElement>('[data-add-category]')?.click()} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, delta, icon }: { title: string; value: string; delta: string; icon: React.ReactNode }) {
  return (
    <Card className="border-border/60">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-[0.2em]">{title}</CardTitle>
        <div className="text-muted-foreground">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold leading-tight">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{delta}</p>
      </CardContent>
    </Card>
  );
}

function QuickAction({ title, description, icon, onClick }: { title: string; description: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="group rounded-xl border border-border/70 bg-background/70 p-4 text-left transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">{icon}</span>
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
    </button>
  );
}

function AddProductForm({ onSuccess }: { onSuccess: () => void }) {
  const { addProduct } = useStore();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Drones');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    (async () => {
      try {
        const payload = {
          title: name,
          price: Number(price),
          category,
          inventory: Number(stock),
          description,
        };
        const created = await api.createProduct(payload);
        const backendBase = (import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000');

        // Upload image file if provided; fallback to manual URL or backend returned images
        let resolvedImage = image || "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80";
        if (imageFile) {
          try {
            const uploaded = await api.uploadProductImage(created.id, imageFile, { alt: name, is_primary: true });
            const raw = uploaded.image as string;
            resolvedImage = raw?.startsWith('http') ? raw : `${backendBase}${raw}`;
          } catch (uploadErr) {
            console.warn('Image upload failed, keeping fallback', uploadErr);
          }
        } else if (created.images && created.images[0]?.image) {
          const raw = created.images[0].image as string;
          resolvedImage = raw.startsWith('http') ? raw : `${backendBase}${raw}`;
        }

        // map backend product to local product shape
        const mapped = {
          id: created.id,
          name: created.title || created.name || name,
          price: Number(created.price || payload.price),
          category: created.category || category,
          image: resolvedImage,
          description: created.description || description,
          stock: Number(created.inventory || payload.inventory || 0),
          features: created.features || []
        };
        addProduct(mapped);
        onSuccess();
      } catch (e) {
        console.warn('Create product failed', e);
      }
    })();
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
        <label className="text-sm font-bold uppercase">Upload Image</label>
        <Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
        <p className="text-xs text-muted-foreground">Upload from your computer; URL is optional fallback.</p>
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
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState(product.description);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<Array<{ id: number; image: string; alt?: string; is_primary?: boolean }>>([]);

  const formatError = (err: unknown) => {
    if (err instanceof Error) return err.message;
    if (typeof err === 'string') return err;
    try { return JSON.stringify(err); } catch (_) { return 'Upload image failed'; }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const list = await api.getProductImages(product.id);
        if (!mounted) return;
        if (Array.isArray(list)) {
          setImages(list);
        } else if (list?.results) {
          setImages(list.results);
        }
      } catch (e) {
        console.warn('Load product images failed', e);
        // fallback to existing single image so UI is not empty
        setImages([{ id: product.id * 1000, image: product.image }]);
      }
    })();
    return () => { mounted = false; };
  }, [product.id, product.image]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    (async () => {
      try {
        setError(null);
        const payload = {
          title: name,
          price: Number(price),
          category,
          inventory: Number(stock),
          description,
        };
        const updated = await api.updateProductApi(product.slug || product.id, payload);
        const backendBase = (import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000');
        let resolvedImage = images[0]?.image || product.image;
        if (imageFile) {
          try {
            const uploaded = await api.uploadProductImage(product.id, imageFile, { alt: name, is_primary: true });
            const raw = uploaded.image as string;
            resolvedImage = raw?.startsWith('http') ? raw : `${backendBase}${raw}`;
            setImages(prev => [{ id: uploaded.id, image: resolvedImage, alt: uploaded.alt, is_primary: uploaded.is_primary }, ...prev]);
          } catch (uploadErr) {
            console.warn('Image upload failed, keeping previous image', uploadErr);
            setError(formatError(uploadErr));
          }
        } else if (updated.images && updated.images[0]?.image) {
          const raw = updated.images[0].image as string;
          resolvedImage = raw.startsWith('http') ? raw : `${backendBase}${raw}`;
          setImages(updated.images.map((img: any) => ({ id: img.id, image: img.image.startsWith('http') ? img.image : `${backendBase}${img.image}`, alt: img.alt, is_primary: img.is_primary })));
        }

        const mapped = {
          id: updated.id,
          name: updated.title || name,
          price: Number(updated.price || payload.price),
          category: updated.category || category,
          image: resolvedImage,
          description: updated.description || description,
          stock: Number(updated.inventory || payload.inventory || 0),
          features: updated.features || []
        };
        updateProduct(product.id, mapped);
        onSuccess();
      } catch (e) {
        console.warn('Update product failed', e);
        const message = e instanceof Error ? e.message : 'Update product failed';
        setError(message);
      }
    })();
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
        <label className="text-sm font-bold uppercase">Images</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {images.map(img => (
            <div key={img.id} className="relative rounded-md border bg-secondary/60 p-2">
              <img src={img.image} alt={img.alt || name} className="h-24 w-full object-contain bg-white" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-1 right-1 h-8 w-8 text-destructive hover:text-destructive"
                onClick={async () => {
                  try {
                    if (String(img.id).startsWith(String(product.id * 1000))) {
                      setImages(prev => prev.filter(i => i.id !== img.id));
                      return;
                    }
                    await api.deleteProductImage(img.id);
                    setImages(prev => prev.filter(i => i.id !== img.id));
                  } catch (err) {
                    console.warn('Delete image failed', err);
                    setError(formatError(err));
                  }
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              {img.is_primary && <Badge className="mt-2">Primary</Badge>}
            </div>
          ))}
          {images.length === 0 && (
            <div className="rounded-md border bg-secondary/40 p-4 text-sm text-muted-foreground">No images yet.</div>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} />
          <Button
            type="button"
            className="rounded-none"
            onClick={async () => {
              if (!imageFile) return;
              try {
                const uploaded = await api.uploadProductImage(product.id, imageFile, { alt: name, is_primary: images.length === 0 });
                const backendBase = (import.meta.env.VITE_BACKEND_URL||'http://127.0.0.1:8000');
                const raw = uploaded.image as string;
                const url = raw.startsWith('http') ? raw : `${backendBase}${raw}`;
                setImages(prev => [{ id: uploaded.id, image: url, alt: uploaded.alt, is_primary: uploaded.is_primary }, ...prev]);
                setImageFile(null);
              } catch (err) {
                console.warn('Upload image failed', err);
                setError(formatError(err));
              }
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Add
          </Button>
        </div>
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
      {error && <p className="text-sm text-destructive text-center">{error}</p>}
    </form>
  );
}

function AddCategoryForm({ onCreated }: { onCreated: (c: any) => void }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const c = await api.createCategory({ name });
      onCreated(c);
      setName('');
      // close dialog by clicking body
      document.body.click();
    } catch (e) {
      console.warn('Create category failed', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Category Name</label>
        <Input value={name} onChange={e => setName(e.target.value)} required placeholder="e.g. Drones" />
      </div>
      <Button type="submit" className="w-full font-bold uppercase" disabled={loading}>{loading ? 'Creating...' : 'Create'}</Button>
    </form>
  );
}

function EditCategoryForm({ category, onUpdated }: { category: any, onUpdated: (c: any) => void }) {
  const [name, setName] = useState(category.name);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const c = await api.updateCategory(category.id, { name });
      onUpdated(c);
      document.body.click();
    } catch (e) {
      console.warn('Update category failed', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <label className="text-sm font-bold uppercase">Category Name</label>
        <Input value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <Button type="submit" className="w-full font-bold uppercase" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
    </form>
  );
}
