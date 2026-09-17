'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface BedNode {
  id: string;
  label: string;
  status: string;
}

interface RoomNode {
  id: string;
  roomNumber: string;
  beds: BedNode[];
}

interface FloorNode {
  id: string;
  label: string;
  floorNumber: number;
  summary?: { roomCount: number; occupiedBeds: number; vacantBeds: number };
  rooms: RoomNode[];
}

export function StructureTree({ floors }: { floors: FloorNode[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  function toggle(id: string) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  if (floors.length === 0) {
    return <p className="text-muted-foreground">No structure yet. Create floors, rooms, and beds.</p>;
  }

  return (
    <div className="space-y-2">
      {floors.map((floor) => (
        <div key={floor.id} className="rounded-lg border border-border">
          <button
            type="button"
            onClick={() => toggle(floor.id)}
            className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-secondary/50"
          >
            <span className="font-medium">
              {floor.label} <span className="text-muted-foreground">(Floor {floor.floorNumber})</span>
            </span>
            <span className="text-sm text-muted-foreground">
              {floor.summary?.roomCount ?? floor.rooms.length} rooms · {floor.summary?.vacantBeds ?? 0} vacant beds
            </span>
          </button>
          {expanded[floor.id] !== false && (
            <div className="border-t border-border px-4 py-2">
              {floor.rooms.map((room) => (
                <div key={room.id} className="ml-2 border-l border-border pl-4 py-2">
                  <button type="button" onClick={() => toggle(room.id)} className="font-medium text-sm">
                    Room {room.roomNumber}
                  </button>
                  {expanded[room.id] && (
                    <ul className="mt-2 space-y-1">
                      {room.beds.map((bed) => (
                        <li
                          key={bed.id}
                          className={cn(
                            'rounded px-2 py-1 text-sm',
                            bed.status === 'OCCUPIED' && 'text-red-400',
                            bed.status === 'VACANT' && 'text-green-400',
                            bed.status === 'RESERVED' && 'text-amber-400',
                          )}
                        >
                          Bed {bed.label} · {bed.status.toLowerCase()}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
