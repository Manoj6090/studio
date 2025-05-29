'use client';

import Link from 'next/link';
import { Mountain, Search, Settings, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { useState } from 'react';

export function AppHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
          <Mountain className="h-6 w-6 text-primary" />
          <span className="text-xl font-semibold">WeatherWise</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} aria-label="Search">
            <Search className="h-5 w-5" />
          </Button>
          <Link href="/settings" passHref>
            <Button variant="ghost" size="icon" aria-label="Settings">
              <Settings className="h-5 w-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" aria-label="User Profile">
            <UserCircle className="h-5 w-5" />
          </Button>
        </nav>
      </div>
      <SearchOverlay open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </header>
  );
}
