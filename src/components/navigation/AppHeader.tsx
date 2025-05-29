
'use client';

import Link from 'next/link';
import { Mountain, Search, Settings, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
// Sheet components are not used for search, SearchOverlay is a Dialog
// import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'; 
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';


export function AppHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // This function will be called by SearchOverlay when a location is submitted
  const handleLocationSearch = (newLocation: string) => {
    // For a client-side fetched dashboard, we'd ideally update a shared state
    // or use query parameters to trigger a re-fetch on the dashboard page.
    // If DashboardPage is a Server Component, navigation with query params is a good way.
    // If DashboardPage fetches client-side, it needs to listen to this change.

    // For now, let's assume DashboardPage uses query params or a client-side state mechanism.
    // We can navigate to the dashboard with a query parameter.
    // Example: /dashboard?location=New+York
    // The DashboardPage would then need to read this query param.
    // This approach is a bit simplified as DashboardPage currently doesn't use query params for location.
    // A more robust solution would involve a shared state (Context API, Zustand, etc.) 
    // or ensuring DashboardPage `useEffect` depends on `searchParams`.

    // For now, we'll just log it, as DashboardPage's location state is internal.
    // To make this work, DashboardPage would need a prop like `onLocationChange`
    // or read from query params.
    console.log("New location selected in AppHeader:", newLocation);
    
    // If DashboardPage is set up to read location from URL query params:
    const params = new URLSearchParams();
    params.set('location', newLocation);
    if (pathname === '/dashboard') {
      router.push(`/dashboard?${params.toString()}`); // Triggers re-render if DashboardPage reads params
    } else {
      // If not on dashboard, navigate there with the new location
      router.push(`/dashboard?${params.toString()}`);
    }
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
          <Button variant="ghost" size="icon" aria-label="User Profile">
            <UserCircle className="h-5 w-5" />
          </Button>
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
