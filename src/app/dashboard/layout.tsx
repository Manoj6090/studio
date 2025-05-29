
'use client'; // This layout is now client-side to manage location state or pass setters

import { AppHeader } from '@/components/navigation/AppHeader';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { Suspense } from 'react';

// A wrapper component to use searchParams within a client component
function DashboardLayoutContent({ children }: { children: React.ReactNode; }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Example: If you were to pass down a location setter from a global state
  // const { setLocation } = useWeatherLocation(); // Fictional global state hook

  // Or, AppHeader can handle its own search and navigation via query params
  // which DashboardPage can then read.

  return (
    <div className="flex min-h-screen flex-col">
      {/* AppHeader will now internally handle location search submission */}
      {/* and navigate with query params. DashboardPage will read these. */}
      <AppHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Suspense is needed because DashboardLayoutContent uses useSearchParams
  return (
    <Suspense fallback={<div>Loading navigation...</div>}>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </Suspense>
  );
}
