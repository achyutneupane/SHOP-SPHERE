import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import api from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function SignupPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login, user } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  // If already logged in, bounce away from signup
  useEffect(() => {
    if (!user) return;
    const target = user.role === 'admin' ? '/admin' : '/';
    setLocation(target);
  }, [user, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.debug('signup.submit', { email, username });
    setLoading(true);
    setErrors({});
    setGeneralError(null);
    try {
      // create backend user
      await api.registerUser({ username, email, first_name: firstName, last_name: lastName, password });
      toast({ title: 'Account created', description: 'Your account was created.' });
      // try to auto-login; if it fails, still redirect to home
      try {
        await login(username, password, 'customer');
        toast({ title: 'Signed in', description: `Welcome, ${username}` });
      } catch (e) {
        // ignore login failure, user can sign in manually
      }
      setLocation('/');
    } catch (err: any) {
      if (err && typeof err === 'object') {
        setErrors(err as Record<string, string[]>);
        if ((err as any).message) setGeneralError((err as any).message);
      } else {
        const msg = err?.message || String(err);
        setGeneralError(msg);
        toast({ title: 'Signup failed', description: msg });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-20 flex justify-center items-center min-h-[60vh]">
      <Card className="w-full max-w-md border-none shadow-lg">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="font-serif text-3xl">Create Account</CardTitle>
          <CardDescription>Sign up to start shopping</CardDescription>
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
              {errors.email && <div className="text-red-600 text-sm mt-1">{errors.email.join(' ')}</div>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="rounded-none h-11"
              />
              {errors.username && <div className="text-red-600 text-sm mt-1">{errors.username.join(' ')}</div>}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">First name</label>
                <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="rounded-none h-11" />
                {errors.first_name && <div className="text-red-600 text-sm mt-1">{errors.first_name.join(' ')}</div>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Last name</label>
                <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="rounded-none h-11" />
                {errors.last_name && <div className="text-red-600 text-sm mt-1">{errors.last_name.join(' ')}</div>}
              </div>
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
              {errors.password && <div className="text-red-600 text-sm mt-1">{errors.password.join(' ')}</div>}
            </div>

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="w-full h-11 rounded-none text-base inline-flex items-center justify-center bg-primary text-primary-foreground border border-primary-border transform transition-transform active:scale-95 hover:shadow-md disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? 'Creating...' : 'Create Account'}
            </button>

            {generalError && (
              <div className="text-red-600 text-sm mt-2">{generalError}</div>
            )}

            <div className="text-center mt-4 text-sm text-muted-foreground">
              Already have an account?{' '}
              <button type="button" onClick={() => setLocation('/login')} className="underline hover:text-primary font-medium">Sign in</button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
