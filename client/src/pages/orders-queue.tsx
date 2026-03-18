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
import { ChevronDown, Calendar, MapPin, Phone, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function OrdersQueuePage() {
  const { user } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<string>('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      setLocation('/login');
      return;
    }

    (async () => {
      try {
        const data = await api.getOrders();
        const list = Array.isArray(data) ? data : data.results || [];
        // Filter to pending and processing only
        const queue = list.filter((o: any) => o.status === 'pending' || o.status === 'processing');
        setOrders(queue);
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
    processing: 'bg-blue-100 text-blue-900 border-blue-200',
    shipped: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled: 'bg-red-100 text-red-900 border-red-200',
  };

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const processingCount = orders.filter(o => o.status === 'processing').length;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading queue...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold uppercase mb-2">Orders In Queue</h1>
        <p className="text-muted-foreground">Manage pending and processing orders</p>
      </div>

      <Alert className="border-amber-200 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <strong>{orders.length} orders</strong> in queue · <strong>{pendingCount}</strong> pending, <strong>{processingCount}</strong> processing
        </AlertDescription>
      </Alert>

      {orders.length === 0 ? (
        <Card className="border-border/60">
          <CardContent className="p-8 text-center">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-emerald-500" />
            <p className="text-muted-foreground mb-4">No orders in queue!</p>
            <p className="text-sm text-muted-foreground">All orders have been processed or shipped.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/60">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Tracking ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map(order => (
                  <TableRow key={order.id} className="hover:bg-muted/40">
                    <TableCell className="font-semibold">#{order.id}</TableCell>
                    <TableCell className="font-mono text-xs">{order.tracking_id || 'N/A'}</TableCell>
                    <TableCell>
                      <Badge className={`border rounded-none ${statusColors[order.status] || 'bg-gray-100'}`}>
                        {order.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{order.user || 'Customer'}</p>
                        {order.phone && <p className="text-xs text-muted-foreground">{order.phone}</p>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{order.items?.length ?? 0} items</span>
                    </TableCell>
                    <TableCell className="font-semibold">{formatCurrency(Number(order.total))}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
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
                            Update
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle className="font-heading uppercase">Update Order #{order.id} Status</DialogTitle>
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
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
