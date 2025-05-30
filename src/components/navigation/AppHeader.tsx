
'use client';

import Link from 'next/link';
import { Mountain, Search, Settings, UserCircle, Sun, Moon, CloudFog, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


export function AppHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // useEffect only runs on the client, so now we can safely show the UI
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLocationSearch = (newLocation: string) => {
    if (!newLocation.trim()) return;

    const params = new URLSearchParams();
    params.set('location', newLocation.trim());
    
    // Always navigate to the dashboard page with the new location query
    router.push(`/dashboard?${params.toString()}`);
    
    setIsSearchOpen(false); // Close search overlay
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  if (!mounted) {
    // Return a placeholder or null to avoid rendering mismatch during hydration
    // This part of the header contains client-specific logic (theme toggle icon)
    return (
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
            <Mountain className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">WeatherWise</span>
          </Link>
          <nav className="flex items-center gap-3">
            {/* Placeholder for buttons to maintain layout consistency before mount */}
            <div className="h-10 w-10"></div> 
            <div className="h-10 w-10"></div>
            <div className="h-10 w-10"></div>
            <div className="h-10 w-10"></div>
          </nav>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
          <Mountain className="h-6 w-6 text-primary" /> {/* Consider changing this to CloudFog as well if it's the main app icon */}
          <span className="text-xl font-semibold">WeatherWise</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} aria-label="Search">
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Link href="/settings" passHref>
            <Button variant="ghost" size="icon" aria-label="Settings">
              <Settings className="h-5 w-5" />
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="User Menu">
                <CloudFog className="h-5 w-5 text-primary" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push('/')}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
