import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/providers';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Header } from '@/components/layout/header';
import { CommandPalette } from '@/components/layout/command-palette';
import { Skeleton } from '@/components/ui/skeleton';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'DockNext — Docker Dashboard',
  description: 'Monitor and manage Docker containers',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <SidebarProvider>
            <Suspense fallback={<div className="w-[16rem]"><Skeleton className="h-full w-full rounded-none" /></div>}>
              <AppSidebar />
            </Suspense>
            <div className="flex flex-1 flex-col">
              <Header />
              <main className="flex-1 overflow-y-auto overflow-x-clip">{children}</main>
            </div>
            <Suspense fallback={null}>
              <CommandPalette />
            </Suspense>
          </SidebarProvider>
        </Providers>
      </body>
    </html>
  );
}
