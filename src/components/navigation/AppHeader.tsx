
'use client';

import Link from 'next/link';
import { Mountain, Search, Settings, Sun, Moon, CloudFog, LogOut, Bot as BotIcon } from 'lucide-react'; // Added BotIcon
import { Button } from '@/components/ui/button';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { ChatPopup } from '@/components/chat/ChatPopup'; // Added ChatPopup import
import { useState, useEffect, Suspense } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


// Wrapper to ensure ChatPopup (which uses useSearchParams) is within Suspense
function AppHeaderContent() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false); // State for chat popup
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLocationSearch = (newLocation: string) => {
    if (!newLocation.trim()) return;
    const params = new URLSearchParams();
    params.set('location', newLocation.trim());
    router.push(`/dashboard?${params.toString()}`);
    setIsSearchOpen(false); 
  };

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  if (!mounted) {
    return (
      <div className="container flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
          <Mountain className="h-6 w-6 text-primary" />
          <span className="text-xl font-semibold">WeatherWise</span>
        </Link>
        <nav className="flex items-center gap-3">
          <div className="h-10 w-10"></div> 
          <div className="h-10 w-10"></div>
          <div className="h-10 w-10"></div>
          <div className="h-10 w-10"></div>
          <div className="h-10 w-10"></div> {/* Placeholder for BotIcon */}
        </nav>
      </div>
    );
  }

  return (
    <>
      <div className="container flex h-16 items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
          <Mountain className="h-6 w-6 text-primary" />
          <span className="text-xl font-semibold">WeatherWise</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} aria-label="Search location">
            <Search className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setIsChatOpen(true)} aria-label="Open weather chat">
            <BotIcon className="h-5 w-5" />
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
      {/* ChatPopup is rendered here, its content uses useSearchParams */}
      <ChatPopup open={isChatOpen} onOpenChange={setIsChatOpen} />
    </>
  );
}


export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Suspense is needed because AppHeaderContent renders ChatPopup which uses useSearchParams */}
      <Suspense fallback={
        <div className="container flex h-16 items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2" prefetch={false}>
            <Mountain className="h-6 w-6 text-primary" />
            <span className="text-xl font-semibold">WeatherWise</span>
          </Link>
          <nav className="flex items-center gap-3">
            <div className="h-10 w-10"></div> <div className="h-10 w-10"></div> <div className="h-10 w-10"></div> <div className="h-10 w-10"></div> <div className="h-10 w-10"></div>
          </nav>
        </div>
      }>
        <AppHeaderContent />
      </Suspense>
    </header>
  );
}
