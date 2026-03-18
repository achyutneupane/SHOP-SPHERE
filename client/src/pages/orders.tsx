import React, { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Package, ChevronDown, Calendar, MapPin, Phone } from 'lucide-react';

export default function OrdersPage() {
  const { user } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<string>('');

  useEffect(() => {
    if (!user) {
      setLocation('/login');
      return;
    }

    (async () => {
      try {
        const data = await api.getOrders();
        const list = Array.isArray(data) ? data : data.results || [];
        setOrders(list);
      } catch (e) {
        console.warn('Failed to load orders', e);
        toast({ title: 'Failed to load orders', description: String(e), variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    })();
  }, [user, setLocation, toast]);

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !newStatus) return;
    try {
      await api.updateOrder(selectedOrder.id, { status: newStatus });
      setOrders(prev =>
        prev.map(o => o.id === selectedOrder.id ? { ...o, status: newStatus } : o)
      );
      setSelectedOrder(null);
      setNewStatus('');
      toast({ title: 'Order status updated' });
    } catch (e: any) {
      console.warn('Update failed', e);
      const message = e?.detail
        || e?.message
        || (typeof e === 'string' ? e : JSON.stringify(e));
      toast({ title: 'Failed to update order', description: message, variant: 'destructive' });
    }
  };

  const formatCurrency = (value: number) => `$${value.toLocaleString()}`;

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-900 border-amber-200',
    paid: 'bg-blue-100 text-blue-900 border-blue-200',
    processing: 'bg-blue-100 text-blue-900 border-blue-200',
    shipped: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled: 'bg-red-100 text-red-900 border-red-200',
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold uppercase mb-2">My Orders</h1>
        <p className="text-muted-foreground">Track and manage your orders</p>
      </div>

      {orders.length === 0 ? (
        <Card className="border-border/60">
          <CardContent className="p-8 text-center">
            <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-4">No orders yet.</p>
            <Button onClick={() => setLocation('/shop')}>Start Shopping</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {orders.map(order => (
            <Card key={order.id} className="border-border/60 overflow-hidden">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Order #{order.id}</p>
                  <CardTitle className="font-serif mt-1">
                    {formatCurrency(Number(order.total))}
                  </CardTitle>
                </div>
                <div className="flex flex-col sm:items-end gap-2">
                  <Badge className={`border rounded-none w-fit ${statusColors[order.status] || 'bg-gray-100'}`}>
                    {order.status}
                  </Badge>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardHeader>

              {order.shipping_address || order.phone ? (
                <CardContent className="pb-4 space-y-2">
                  {order.shipping_address && (
                    <div className="flex gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{order.shipping_address}</span>
                    </div>
                  )}
                  {order.phone && (
                    <div className="flex gap-2 text-sm">
                      <Phone className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{order.phone}</span>
                    </div>
                  )}
                </CardContent>
              ) : null}

              {order.items && order.items.length > 0 && (
                <div className="border-t">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead>Price</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {order.items.map((item: any, idx: number) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">
                              {item.product?.title || 'Product'}
                            </TableCell>
                            <TableCell>{item.quantity}</TableCell>
                            <TableCell>{formatCurrency(Number(item.unit_price))}</TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(Number(item.quantity) * Number(item.unit_price))}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}

              <CardFooter className="border-t pt-4 flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-none"
                  onClick={() => setLocation(`/tracking/${order.tracking_id}`)}
                >
                  <Package className="h-4 w-4 mr-2" />
                  Track Order
                </Button>
                {user?.role === 'admin' && (
                  <Dialog open={selectedOrder?.id === order.id} onOpenChange={(open) => !open && setSelectedOrder(null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-none"
                        onClick={() => {
                          setSelectedOrder(order);
                          setNewStatus(order.status);
                        }}
                      >
                        <ChevronDown className="h-4 w-4 mr-2" />
                        Update Status
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="font-heading uppercase">Update Order Status</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">New Status</label>
                          <Select value={newStatus} onValueChange={setNewStatus}>
                            <SelectTrigger className="rounded-none">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipped">Shipped</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button
                          onClick={handleUpdateStatus}
                          className="w-full rounded-none"
                          disabled={!newStatus || newStatus === order.status}
                        >
                          Save Changes
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
