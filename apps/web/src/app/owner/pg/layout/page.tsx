'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PgLayoutData } from '@findable/shared-types';
import { pgApi } from '@/lib/api';
import { useActivePg } from '@/hooks/use-active-pg';
import { FloorPlanEditor } from '@/components/layout/floor-plan-editor';
import { Button } from '@/components/ui/button';

export default function LayoutPage() {
  const { activePgId } = useActivePg();
  const queryClient = useQueryClient();
  const [layout, setLayout] = useState<PgLayoutData | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['pg-layout', activePgId],
    queryFn: () => pgApi.getLayout(activePgId!),
    enabled: !!activePgId,
  });

  useEffect(() => {
    if (data?.success && data.data) {
      setLayout(data.data);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () => pgApi.updateLayout(activePgId!, layout!),
    onSuccess: (res) => {
      if (res.success && res.data) setLayout(res.data);
      setMessage('Layout saved.');
      queryClient.invalidateQueries({ queryKey: ['pg-layout', activePgId] });
    },
    onError: () => setMessage('Failed to save layout.'),
  });

  const autoMutation = useMutation({
    mutationFn: () => pgApi.applyAutoLayout(activePgId!),
    onSuccess: (res) => {
      if (res.success && res.data) setLayout(res.data);
      setMessage('Auto-layout applied.');
    },
    onError: () => setMessage('Failed to apply auto-layout.'),
  });

  if (isLoading) return <p className="text-muted-foreground">Loading layout...</p>;
  if (!layout) return <p className="text-muted-foreground">No layout data. Add structure first.</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Layout Editor</h1>
          <p className="text-muted-foreground">Drag rooms and beds. Changes persist to PostgreSQL.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => autoMutation.mutate()} disabled={autoMutation.isPending}>
            Reset to auto-layout
          </Button>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Saving...' : 'Save layout'}
          </Button>
        </div>
      </div>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
      <FloorPlanEditor layout={layout} onChange={setLayout} />
    </div>
  );
}
