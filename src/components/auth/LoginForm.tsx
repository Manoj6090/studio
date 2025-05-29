
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mountain } from 'lucide-react';

export function LoginForm() {
  return (
    <Card className="w-full max-w-md shadow-xl">
      <CardHeader className="text-center">
        <div className="mb-4 flex justify-center">
          <Mountain className="h-12 w-12 text-primary" />
        </div>
        <CardTitle className="text-3xl font-bold">WeatherWise</CardTitle>
        <CardDescription>Welcome back! Please login to your account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email or Phone</Label>
          <Input id="email" type="text" placeholder="you@example.com" required suppressHydrationWarning />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="#" className="text-sm text-primary hover:underline" prefetch={false}>
              Forgot password?
            </Link>
          </div>
          <Input id="password" type="password" placeholder="••••••••" required suppressHydrationWarning />
        </div>
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" suppressHydrationWarning>
          <Link href="/dashboard">Login</Link>
        </Button>
      </CardContent>
      <CardFooter className="flex flex-col items-center space-y-4">
        <div className="relative w-full">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>
        <Button variant="outline" className="w-full" asChild suppressHydrationWarning>
          <Link href="/dashboard">Continue as Guest</Link>
        </Button>
        <p className="text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link href="/dashboard" className="font-medium text-primary hover:underline" prefetch={false}>
            Create Account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
