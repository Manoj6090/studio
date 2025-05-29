
'use client';

import Link from 'next/link';
import { Mountain, Search, Settings, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';


export function AppHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleLocationSearch = (newLocation: string) => {
    if (!newLocation.trim()) return;

    const params = new URLSearchParams();
    params.set('location', newLocation.trim());
    
    // Always navigate to the dashboard page with the new location query
    router.push(`/dashboard?${params.toString()}`);
    
    setIsSearchOpen(false); // Close search overlay
  };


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
          {/* User profile button can link to a profile page or open a dropdown */}
          <Link href="#" passHref> 
            <Button variant="ghost" size="icon" aria-label="User Profile">
              <UserCircle className="h-5 w-5" />
            </Button>
          </Link>
        </nav>
      </div>
      <SearchOverlay 
        open={isSearchOpen} 
        onOpenChange={setIsSearchOpen} 
        onSearchSubmit={handleLocationSearch} 
      />
    </header>
  );
}
