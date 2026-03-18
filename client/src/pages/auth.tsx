import React, { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';

export default function AuthPage() {
  const { login, user } = useStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetPending, setResetPending] = useState(false);

  // If already logged in, bounce away from auth routes
  useEffect(() => {
    if (!user) return;
    const target = user.role === 'admin' ? '/admin' : '/';
    setLocation(target);
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password, isAdmin ? 'admin' : 'customer');
      setLocation(isAdmin ? '/admin' : '/');
    } catch (err) {
      // login will show toast on failure
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail) return;
    setResetPending(true);
    try {
      await api.requestPasswordReset(resetEmail);
      toast({ title: 'Check your email', description: 'If an account exists, you will receive reset instructions shortly.' });
      setShowReset(false);
      setResetEmail('');
    } catch (err: any) {
      toast({ title: 'Unable to send reset link', description: typeof err === 'string' ? err : (err?.detail || 'Please try again later.'), variant: 'destructive' });
    } finally {
      setResetPending(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-20 flex justify-center items-center min-h-[60vh]">
      <Card className="w-full max-w-md border-none shadow-lg">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="font-serif text-3xl">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </CardTitle>
          <CardDescription>
            {isLogin ? 'Enter your credentials to access your account' : 'Sign up to start shopping'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input 
                type="email" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="rounded-none h-11"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input 
                type="password" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="rounded-none h-11"
              />
              <button
                type="button"
                onClick={() => setShowReset((v) => !v)}
                className="text-xs text-primary underline hover:text-primary/80"
              >
                Forgot password?
              </button>
            </div>
            
            <div className="flex items-center space-x-2 py-2">
               <input 
                 type="checkbox" 
                 id="admin" 
                 checked={isAdmin}
                 onChange={(e) => setIsAdmin(e.target.checked)}
                 className="rounded border-gray-300"
               />
               <label htmlFor="admin" className="text-sm text-muted-foreground">Login as Admin (Demo)</label>
            </div>

            <Button type="submit" className="w-full h-11 rounded-none text-base">
              {isLogin ? 'Sign In' : 'Create Account'}
            </Button>

            {showReset && (
              <div className="border rounded-none p-3 space-y-3">
                <p className="text-sm font-medium">Reset password</p>
                <p className="text-xs text-muted-foreground">Enter the email associated with your account and we will send reset instructions.</p>
                <form onSubmit={handleReset} className="space-y-2">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    required
                    className="rounded-none h-10"
                  />
                  <Button type="submit" className="w-full h-10 rounded-none" disabled={resetPending}>
                    {resetPending ? 'Sending...' : 'Send reset link'}
                  </Button>
                </form>
              </div>
            )}

            <div className="text-center mt-4 text-sm text-muted-foreground">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button"
                onClick={() => setLocation(isLogin ? '/signup' : '/login')}
                className="underline hover:text-primary font-medium"
              >
                {isLogin ? 'Sign up' : 'Login'}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
