'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthGate } from '@/components/auth/auth-gate';
import { PgSelector } from '@/components/owner/pg-selector';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/owner/home', label: 'Home' },
  { href: '/owner/pg', label: 'PG' },
  { href: '/owner/pg/structure', label: 'Structure' },
  { href: '/owner/pg/layout', label: 'Layout' },
];

export function OwnerShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AuthGate requiredRole="OWNER">
      <div className="min-h-screen bg-background">
        <header className="border-b border-border">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-6">
              <Link href="/owner/home" className="text-lg font-semibold tracking-tight">
                Findable
              </Link>
              <nav className="hidden gap-1 md:flex">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-md px-3 py-2 text-sm transition-colors',
                      pathname === item.href || pathname.startsWith(item.href + '/')
                        ? 'bg-secondary text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
            <PgSelector />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </div>
    </AuthGate>
  );
}
