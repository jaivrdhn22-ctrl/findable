'use client';

import Link from 'next/link';
import { useActivePg } from '@/hooks/use-active-pg';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const links = [
  { href: '/owner/pg/profile', title: 'Profile', desc: 'Name, address, contact, deposit defaults' },
  { href: '/owner/pg/structure', title: 'Structure', desc: 'Floors, rooms, and beds hierarchy' },
  { href: '/owner/pg/layout', title: 'Layout', desc: '2D floor plan editor' },
  { href: '/owner/pg/new', title: 'Create new PG', desc: 'Multi-step PG creation wizard' },
];

export default function PgHubPage() {
  useActivePg();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">PG Management</h1>
        <p className="text-muted-foreground">Configure your property structure and layout.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {links.map((link) => (
          <Card key={link.href}>
            <CardHeader>
              <CardTitle>{link.title}</CardTitle>
              <CardDescription>{link.desc}</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href={link.href}>
                <Button variant="outline">Open</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
