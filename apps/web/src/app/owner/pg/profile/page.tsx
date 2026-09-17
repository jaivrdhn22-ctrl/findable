'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GenderType, PgPropertyType } from '@findable/shared-types';
import { pgApi } from '@/lib/api';
import { useActivePg } from '@/hooks/use-active-pg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function PgProfilePage() {
  const { activePgId } = useActivePg();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    description: '',
    address: '',
    contactPhone: '',
    contactEmail: '',
    pgType: PgPropertyType.OTHER,
    securityDepositDefault: '',
    genderType: GenderType.BOYS,
  });
  const [message, setMessage] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['pg-detail', activePgId],
    queryFn: () => pgApi.get(activePgId!),
    enabled: !!activePgId,
  });

  useEffect(() => {
    if (data?.success && data.data) {
      const pg = data.data;
      setForm({
        name: pg.name,
        description: pg.description ?? '',
        address: pg.address,
        contactPhone: pg.contactPhone ?? '',
        contactEmail: pg.contactEmail ?? '',
        pgType: (pg.pgType as PgPropertyType) ?? PgPropertyType.OTHER,
        securityDepositDefault: pg.securityDepositDefault?.toString() ?? '',
        genderType: pg.genderType,
      });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      pgApi.update(activePgId!, {
        ...form,
        securityDepositDefault: form.securityDepositDefault ? Number(form.securityDepositDefault) : undefined,
        amenities: data?.data?.amenities ?? [],
        coverPhotos: data?.data?.coverPhotos ?? [],
        lat: data?.data?.lat ?? 0,
        lng: data?.data?.lng ?? 0,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-pgs'] });
      queryClient.invalidateQueries({ queryKey: ['pg-detail', activePgId] });
      setMessage('Profile saved.');
    },
    onError: () => setMessage('Failed to save profile.'),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    mutation.mutate();
  }

  if (isLoading) return <p className="text-muted-foreground">Loading...</p>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>PG Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="mx-auto max-w-lg space-y-4">
          <Input placeholder="PG name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <Input placeholder="Contact phone" value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
          <Input placeholder="Contact email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
          <Input placeholder="Security deposit default" type="number" value={form.securityDepositDefault} onChange={(e) => setForm({ ...form, securityDepositDefault: e.target.value })} />
          <select
            value={form.pgType}
            onChange={(e) => setForm({ ...form, pgType: e.target.value as PgPropertyType })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {Object.values(PgPropertyType).map((t) => (
              <option key={t} value={t}>{t.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            value={form.genderType}
            onChange={(e) => setForm({ ...form, genderType: e.target.value as GenderType })}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            {Object.values(GenderType).map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
          {message && <p className="text-sm text-muted-foreground">{message}</p>}
          <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Saving...' : 'Save profile'}</Button>
        </form>
      </CardContent>
    </Card>
  );
}
