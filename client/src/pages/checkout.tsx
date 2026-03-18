import React, { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Truck, CreditCard, ArrowRight } from 'lucide-react';
import api from '@/lib/api';

export default function CheckoutPage() {
  const { cart, placeOrder, user } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    address: '',
    city: '',
    phone: '',
    zip: ''
  });
  const [addressId, setAddressId] = useState<number | null>(null);
  const [loadingAddress, setLoadingAddress] = useState(false);

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const shipping = cartTotal > 500 ? 0 : 25;
  const finalTotal = cartTotal + shipping;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    if (!user) return;
    // prefill email and try to load saved addresses
    setFormData(prev => ({ ...prev, email: user.email || prev.email }));
    (async () => {
      setLoadingAddress(true);
      try {
        const list = await api.getAddresses();
        const addr = Array.isArray(list) ? list[0] : (list?.results && list.results[0]);
        if (addr) {
          setAddressId(addr.id);
          setFormData(prev => ({
            ...prev,
            firstName: addr.line1 || prev.firstName,
            lastName: addr.line2 || prev.lastName,
            address: addr.line1 || prev.address,
            city: addr.city || prev.city,
            phone: addr.phone || prev.phone,
            zip: addr.postal_code || prev.zip,
          }));
        }
      } catch (e) {
        console.warn('Failed to load addresses', e);
      } finally {
        setLoadingAddress(false);
      }
    })();
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast({ title: "Your cart is empty", variant: "destructive" });
      return;
    }
    if (!user) {
      toast({ title: 'You must be signed in to checkout', variant: 'destructive' });
      setLocation('/login');
      return;
    }

    (async () => {
      try {
        // save or update address before placing order
        const payload = {
          line1: formData.address,
          line2: `${formData.firstName} ${formData.lastName}`,
          city: formData.city,
          postal_code: formData.zip,
          country: 'Nepal',
        };
        if (addressId) {
          await api.updateAddress(addressId, payload);
        } else {
          const created = await api.createAddress(payload);
          setAddressId(created.id);
        }

        const order = await placeOrder({
          shippingAddress: `${formData.address}, ${formData.city}`,
          phone: formData.phone,
          notes: '',
        });
        if (order?.tracking_id) {
          setLocation(`/tracking/${order.tracking_id}`);
        } else {
          setLocation('/orders');
        }
      } catch (err) {
        console.warn('Save address failed', err);
        const message = (err as any)?.detail
          || (err as any)?.message
          || (typeof err === 'string' ? err : JSON.stringify(err));
        toast({ title: 'Failed to save address', description: message, variant: 'destructive' });
      }
    })();
  };

    if (cart.length === 0) {
     return (
        <div className="container mx-auto px-4 py-20 text-center">
           <h1 className="font-heading text-3xl font-bold uppercase mb-4">Your cart is empty</h1>
           <p className="text-muted-foreground mb-8">Add some items to your cart to proceed with checkout.</p>
           <Button onClick={() => setLocation('/shop')}>Go to Shop</Button>
        </div>
     );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-heading text-3xl font-bold uppercase mb-8">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Shipping Form */}
        <div>
          <Card className="rounded-none border-t-4 border-t-primary">
            <CardHeader>
              <CardTitle className="font-heading uppercase flex items-center gap-2">
                <Truck className="w-5 h-5 text-primary" /> Shipping Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" 
                      name="firstName" 
                      value={formData.firstName} 
                      onChange={handleInputChange} 
                      required 
                      className="rounded-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" 
                      name="lastName" 
                      value={formData.lastName} 
                      onChange={handleInputChange} 
                      required 
                      className="rounded-none"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    required 
                    className="rounded-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input 
                    id="address" 
                    name="address" 
                    value={formData.address} 
                    onChange={handleInputChange} 
                    required 
                    className="rounded-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city" 
                      name="city" 
                      value={formData.city} 
                      onChange={handleInputChange} 
                      required 
                      className="rounded-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="zip">ZIP Code</Label>
                    <Input 
                      id="zip" 
                      name="zip" 
                      value={formData.zip} 
                      onChange={handleInputChange} 
                      required 
                      className="rounded-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                    required 
                    className="rounded-none"
                  />
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="mt-8 rounded-none border-t-4 border-t-gray-500">
            <CardHeader>
              <CardTitle className="font-heading uppercase flex items-center gap-2">
                <CreditCard className="w-5 h-5" /> Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
               <div className="p-4 border bg-muted/30 text-sm">
                  <p className="font-bold mb-2">Cash on Delivery (COD)</p>
                  <p className="text-muted-foreground">Pay securely when your order is delivered to your doorstep.</p>
               </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
           <Card className="rounded-none bg-gray-50 border-none">
             <CardHeader>
               <CardTitle className="font-heading uppercase">Order Summary</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               {cart.map(item => (
                 <div key={item.id} className="flex gap-4 items-start">
                   <div className="w-16 h-16 bg-white border border-gray-200 flex items-center justify-center p-1">
                     <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                   </div>
                   <div className="flex-1">
                     <h4 className="font-bold text-sm uppercase">{item.name}</h4>
                     <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                   </div>
                   <div className="text-sm font-bold">
                     ${(item.price * item.quantity).toFixed(2)}
                   </div>
                 </div>
               ))}
               
               <div className="border-t pt-4 space-y-2">
                 <div className="flex justify-between text-sm">
                   <span>Subtotal</span>
                   <span>${cartTotal.toFixed(2)}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span>Shipping</span>
                   <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
                 </div>
                 <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                   <span>Total</span>
                   <span className="text-primary">${finalTotal.toFixed(2)}</span>
                 </div>
               </div>
             </CardContent>
             <CardFooter>
               <Button 
                 type="submit" 
                 form="checkout-form"
                 className="w-full h-12 text-lg font-bold uppercase tracking-wide rounded-none bg-primary hover:bg-primary/90"
               >
                 Place Order <ArrowRight className="ml-2 w-5 h-5" />
               </Button>
             </CardFooter>
           </Card>
        </div>
      </div>
    </div>
  );
}
