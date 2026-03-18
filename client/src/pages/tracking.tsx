import React, { useEffect, useState } from 'react';
import { useRoute, Link } from 'wouter';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Package, Truck, CheckCircle, MapPin, ArrowRight, Calendar, Phone } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

export default function TrackingPage() {
  const [, params] = useRoute('/tracking/:id');
  const trackingId = params?.id || '';
  const { toast } = useToast();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trackingId) return;

    (async () => {
      try {
        const data = await api.getOrderByTrackingId(trackingId);
        if (data) {
          setOrder(data);
        } else {
          toast({ title: 'Order not found', variant: 'destructive' });
        }
      } catch (e) {
        console.warn('Failed to load order', e);
        toast({ title: 'Failed to load order details', variant: 'destructive' });
      } finally {
        setLoading(false);
      }
    })();
  }, [trackingId, toast]);

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-900 border-amber-200',
    paid: 'bg-blue-100 text-blue-900 border-blue-200',
    processing: 'bg-blue-100 text-blue-900 border-blue-200',
    shipped: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    cancelled: 'bg-red-100 text-red-900 border-red-200',
  };

  const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = order ? statusSteps.indexOf(order.status) : -1;

  const formatCurrency = (value: number) => `$${value.toLocaleString()}`;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p className="text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center">
        <div className="max-w-3xl w-full text-center space-y-4">
          <h1 className="font-heading text-3xl font-bold uppercase">Order Not Found</h1>
          <p className="text-muted-foreground">We couldn't find an order with this tracking ID.</p>
          <Link href="/">
            <Button className="rounded-none font-bold uppercase px-8">
              Back to Home <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-heading text-4xl font-bold uppercase">Order Tracking</h1>
          <p className="text-muted-foreground text-lg">Track your order in real-time</p>
          <div className="bg-muted inline-block px-4 py-2 rounded-none font-mono text-sm border border-gray-200">
            Tracking ID: <span className="font-bold text-foreground">{order.tracking_id}</span>
          </div>
          <div className="flex justify-center gap-2">
            <Badge className={`border rounded-none ${statusColors[order.status] || 'bg-gray-100'}`}>
              {order.status}
            </Badge>
          </div>
        </div>

        <Card className="rounded-none border-t-4 border-t-primary shadow-lg">
           <CardHeader>
             <CardTitle className="font-heading uppercase">Order Status</CardTitle>
           </CardHeader>
           <CardContent className="py-8">
             <div className="relative">
               {/* Progress Bar Background */}
               <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 z-0" />
               
               {/* Progress Bar Active */}
               <div 
                 className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-1000" 
                 style={{ width: `${currentStep >= 0 ? (currentStep / (statusSteps.length - 1)) * 100 : 0}%` }}
               />

               <div className="relative z-10 flex justify-between">
                 {/* Pending */}
                 <div className="flex flex-col items-center gap-2">
                   <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center border-4 border-white shadow-sm ${currentStep >= 0 ? 'bg-primary' : 'bg-gray-300'}`}>
                     <Package className="w-5 h-5" />
                   </div>
                   <span className={`text-xs font-bold uppercase mt-2 ${currentStep >= 0 ? 'text-primary' : 'text-muted-foreground'}`}>Pending</span>
                   <span className="text-[10px] text-muted-foreground">{new Date(order.created_at).toLocaleDateString()}</span>
                 </div>

                 {/* Processing */}
                 <div className="flex flex-col items-center gap-2">
                   <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center border-4 border-white shadow-sm ${currentStep >= 1 ? 'bg-primary' : 'bg-gray-300'}`}>
                     <CheckCircle className="w-5 h-5" />
                   </div>
                   <span className={`text-xs font-bold uppercase mt-2 ${currentStep >= 1 ? 'text-primary' : 'text-muted-foreground'}`}>Processing</span>
                   <span className="text-[10px] text-muted-foreground">In Progress</span>
                 </div>

                 {/* Shipped */}
                 <div className="flex flex-col items-center gap-2">
                   <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center border-4 border-white shadow-sm ${currentStep >= 2 ? 'bg-primary' : 'bg-gray-300'}`}>
                     <Truck className="w-5 h-5" />
                   </div>
                   <span className={`text-xs font-bold uppercase mt-2 ${currentStep >= 2 ? 'text-primary' : 'text-muted-foreground'}`}>Shipped</span>
                   <span className="text-[10px] text-muted-foreground">On the way</span>
                 </div>

                 {/* Delivered */}
                 <div className="flex flex-col items-center gap-2">
                   <div className={`w-10 h-10 rounded-full text-white flex items-center justify-center border-4 border-white shadow-sm ${currentStep >= 3 ? 'bg-primary' : 'bg-gray-300'}`}>
                     <MapPin className="w-5 h-5" />
                   </div>
                   <span className={`text-xs font-bold uppercase mt-2 ${currentStep >= 3 ? 'text-primary' : 'text-muted-foreground'}`}>Delivered</span>
                   <span className="text-[10px] text-muted-foreground">Completed</span>
                 </div>
               </div>
             </div>
           </CardContent>
        </Card>

        {/* Order Details */}
        <Card className="rounded-none">
          <CardHeader>
            <CardTitle className="font-heading uppercase">Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Order ID</p>
                <p className="font-mono"># {order.id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Total Amount</p>
                <p className="text-lg font-bold">{formatCurrency(Number(order.total))}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Order Date</p>
                <p className="text-sm flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">Status</p>
                <Badge className={`border rounded-none ${statusColors[order.status] || 'bg-gray-100'}`}>
                  {order.status}
                </Badge>
              </div>
            </div>

            {(order.shipping_address || order.phone) && (
              <>
                <Separator />
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase">Shipping Information</p>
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
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="text-center pt-8">
          <Link href="/">
            <Button size="lg" className="rounded-none font-bold uppercase px-8">
              Continue Shopping <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
