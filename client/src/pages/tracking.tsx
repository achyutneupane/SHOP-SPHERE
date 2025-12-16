import React from 'react';
import { useRoute, Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, Truck, CheckCircle, MapPin, ArrowRight } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

export default function TrackingPage() {
  const [, params] = useRoute('/tracking/:id');
  const trackingId = params?.id || 'TRK-000000';

  return (
    <div className="container mx-auto px-4 py-16 flex flex-col items-center">
      <div className="max-w-3xl w-full space-y-8">
        <div className="text-center space-y-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-heading text-4xl font-bold uppercase">Order Placed Successfully!</h1>
          <p className="text-muted-foreground text-lg">Thank you for your purchase. Your order has been confirmed.</p>
          <div className="bg-muted inline-block px-4 py-2 rounded-none font-mono text-sm border border-gray-200">
            Order Tracking ID: <span className="font-bold text-foreground">{trackingId}</span>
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
               
               {/* Progress Bar Active (Simulated to 'Processing') */}
               <div className="absolute top-1/2 left-0 w-1/3 h-1 bg-primary -translate-y-1/2 z-0 transition-all duration-1000" />

               <div className="relative z-10 flex justify-between">
                 {/* Step 1 */}
                 <div className="flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center border-4 border-white shadow-sm">
                     <Package className="w-5 h-5" />
                   </div>
                   <span className="text-xs font-bold uppercase mt-2">Placed</span>
                   <span className="text-[10px] text-muted-foreground">Today</span>
                 </div>

                 {/* Step 2 */}
                 <div className="flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center border-4 border-white shadow-sm">
                     <CheckCircle className="w-5 h-5" />
                   </div>
                   <span className="text-xs font-bold uppercase mt-2 text-primary">Confirmed</span>
                   <span className="text-[10px] text-muted-foreground">Today</span>
                 </div>

                 {/* Step 3 */}
                 <div className="flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-white border-2 border-gray-300 text-gray-300 flex items-center justify-center">
                     <Truck className="w-5 h-5" />
                   </div>
                   <span className="text-xs font-bold uppercase mt-2 text-muted-foreground">Shipped</span>
                 </div>

                 {/* Step 4 */}
                 <div className="flex flex-col items-center gap-2">
                   <div className="w-10 h-10 rounded-full bg-white border-2 border-gray-300 text-gray-300 flex items-center justify-center">
                     <MapPin className="w-5 h-5" />
                   </div>
                   <span className="text-xs font-bold uppercase mt-2 text-muted-foreground">Delivered</span>
                 </div>
               </div>
             </div>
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
