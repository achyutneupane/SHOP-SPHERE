import React, { useState } from 'react';
import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function AuthPage() {
  const { login } = useStore();
  const [, setLocation] = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, isAdmin ? 'admin' : 'customer');
    setLocation(isAdmin ? '/admin' : '/');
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

            <div className="text-center mt-4 text-sm text-muted-foreground">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button"
                onClick={() => setIsLogin(!isLogin)}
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
