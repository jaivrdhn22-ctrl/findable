'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CreatePgSetupRequest,
  GenderType,
  PgPropertyType,
  RoomType,
} from '@findable/shared-types';
import { pgApi } from '@/lib/api';
import { usePgStore } from '@/stores/pg-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const STEPS = ['Basic info', 'Floors', 'Rooms', 'Beds', 'Layout', 'Review', 'Create'];

const defaultSetup: CreatePgSetupRequest = {
  pg: {
    name: '',
    description: '',
    address: '',
    contactPhone: '',
    contactEmail: '',
    pgType: PgPropertyType.OTHER,
    lat: 12.9716,
    lng: 77.5946,
    genderType: GenderType.BOYS,
    amenities: [],
    coverPhotos: [],
  },
  floors: [{ floorNumber: 1, label: 'Floor 1', rooms: [] }],
  applyAutoLayout: true,
};

export default function PgWizardPage() {
  const router = useRouter();
  const setActivePgId = usePgStore((s) => s.setActivePgId);
  const [step, setStep] = useState(0);
  const [setup, setSetup] = useState<CreatePgSetupRequest>(defaultSetup);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentFloor = setup.floors[0];

  async function handleCreate() {
    setLoading(true);
    setError(null);
    const res = await pgApi.setup(setup);
    setLoading(false);
    if (!res.success || !res.data) {
      setError(res.error || 'Failed to create PG');
      return;
    }
    setActivePgId(res.data.id);
    router.push('/owner/home');
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Create PG</h1>
        <p className="text-muted-foreground">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
      </div>

      <div className="flex gap-1">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`h-1 flex-1 rounded ${i <= step ? 'bg-primary' : 'bg-secondary'}`}
            title={label}
          />
        ))}
      </div>

      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Basic PG information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input placeholder="PG name *" value={setup.pg.name} onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, name: e.target.value } })} />
            <Input placeholder="Description" value={setup.pg.description} onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, description: e.target.value } })} />
            <Input placeholder="Address *" value={setup.pg.address} onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, address: e.target.value } })} />
            <Input placeholder="Contact phone" value={setup.pg.contactPhone} onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, contactPhone: e.target.value } })} />
            <Input placeholder="Contact email" value={setup.pg.contactEmail} onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, contactEmail: e.target.value } })} />
            <select
              value={setup.pg.genderType}
              onChange={(e) => setSetup({ ...setup, pg: { ...setup.pg, genderType: e.target.value as GenderType } })}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {Object.values(GenderType).map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </CardContent>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <CardHeader><CardTitle>Floors</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {setup.floors.map((floor, fi) => (
              <div key={fi} className="flex gap-2">
                <Input type="number" value={floor.floorNumber} onChange={(e) => {
                  const floors = [...setup.floors];
                  floors[fi] = { ...floor, floorNumber: Number(e.target.value) };
                  setSetup({ ...setup, floors });
                }} className="w-24" />
                <Input value={floor.label} onChange={(e) => {
                  const floors = [...setup.floors];
                  floors[fi] = { ...floor, label: e.target.value };
                  setSetup({ ...setup, floors });
                }} />
              </div>
            ))}
            <Button variant="outline" onClick={() => setSetup({
              ...setup,
              floors: [...setup.floors, { floorNumber: setup.floors.length + 1, label: `Floor ${setup.floors.length + 1}`, rooms: [] }],
            })}>+ Add floor</Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && (
        <Card>
          <CardHeader><CardTitle>Rooms (Floor 1)</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {currentFloor.rooms.map((room, ri) => (
              <div key={ri} className="grid gap-2 sm:grid-cols-3">
                <Input placeholder="Room number" value={room.roomNumber} onChange={(e) => {
                  const floors = [...setup.floors];
                  const rooms = [...currentFloor.rooms];
                  rooms[ri] = { ...room, roomNumber: e.target.value };
                  floors[0] = { ...currentFloor, rooms };
                  setSetup({ ...setup, floors });
                }} />
                <select value={room.roomType} onChange={(e) => {
                  const floors = [...setup.floors];
                  const rooms = [...currentFloor.rooms];
                  rooms[ri] = { ...room, roomType: e.target.value as RoomType };
                  floors[0] = { ...currentFloor, rooms };
                  setSetup({ ...setup, floors });
                }} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                  {Object.values(RoomType).map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <Input type="number" placeholder="Rent" value={room.baseRent} onChange={(e) => {
                  const floors = [...setup.floors];
                  const rooms = [...currentFloor.rooms];
                  rooms[ri] = { ...room, baseRent: Number(e.target.value) };
                  floors[0] = { ...currentFloor, rooms };
                  setSetup({ ...setup, floors });
                }} />
              </div>
            ))}
            <Button variant="outline" onClick={() => {
              const floors = [...setup.floors];
              floors[0] = {
                ...currentFloor,
                rooms: [...currentFloor.rooms, { roomNumber: `10${currentFloor.rooms.length + 1}`, roomType: RoomType.DOUBLE, baseRent: 8000, beds: [] }],
              };
              setSetup({ ...setup, floors });
            }}>+ Add room</Button>
          </CardContent>
        </Card>
      )}

      {step === 3 && (
        <Card>
          <CardHeader><CardTitle>Beds per room</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {currentFloor.rooms.map((room, ri) => (
              <div key={ri} className="rounded border border-border p-3">
                <p className="mb-2 font-medium">Room {room.roomNumber} ({room.roomType})</p>
                <div className="flex flex-wrap gap-2">
                  {room.beds.map((bed, bi) => (
                    <Input key={bi} value={bed.label} className="w-24" onChange={(e) => {
                      const floors = [...setup.floors];
                      const rooms = [...currentFloor.rooms];
                      const beds = [...room.beds];
                      beds[bi] = { label: e.target.value };
                      rooms[ri] = { ...room, beds };
                      floors[0] = { ...currentFloor, rooms };
                      setSetup({ ...setup, floors });
                    }} />
                  ))}
                  <Button size="sm" variant="outline" onClick={() => {
                    const floors = [...setup.floors];
                    const rooms = [...currentFloor.rooms];
                    const beds = [...room.beds, { label: `Bed ${room.beds.length + 1}` }];
                    rooms[ri] = { ...room, beds };
                    floors[0] = { ...currentFloor, rooms };
                    setSetup({ ...setup, floors });
                  }}>+ Bed</Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Layout</CardTitle>
            <CardDescription>Auto-layout will position rooms and beds after creation.</CardDescription>
          </CardHeader>
          <CardContent>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={setup.applyAutoLayout !== false}
                onChange={(e) => setSetup({ ...setup, applyAutoLayout: e.target.checked })}
              />
              Apply automatic layout on create
            </label>
          </CardContent>
        </Card>
      )}

      {step === 5 && (
        <Card>
          <CardHeader><CardTitle>Review</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p><strong>{setup.pg.name}</strong> · {setup.pg.address}</p>
            <p>{setup.floors.length} floor(s), {currentFloor.rooms.length} room(s), {currentFloor.rooms.reduce((n, r) => n + r.beds.length, 0)} bed(s)</p>
            <ul className="list-disc pl-5 text-muted-foreground">
              {currentFloor.rooms.map((r) => (
                <li key={r.roomNumber}>Room {r.roomNumber}: {r.beds.length} beds @ ₹{r.baseRent}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {step === 6 && (
        <Card>
          <CardHeader><CardTitle>Create PG</CardTitle></CardHeader>
          <CardContent>
            <p className="mb-4 text-muted-foreground">Everything will be created in a single transaction.</p>
            {error && <p className="mb-4 text-destructive">{error}</p>}
            <Button onClick={handleCreate} disabled={loading}>{loading ? 'Creating...' : 'Create PG'}</Button>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-between">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</Button>
        {step < 6 ? (
          <Button
            onClick={() => {
              if (step === 0 && (!setup.pg.name || !setup.pg.address)) {
                setError('Name and address are required');
                return;
              }
              setError(null);
              setStep((s) => s + 1);
            }}
          >
            Next
          </Button>
        ) : null}
      </div>
      {error && step !== 6 && <p className="text-destructive">{error}</p>}
    </div>
  );
}
