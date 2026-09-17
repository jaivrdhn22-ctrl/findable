'use client';

import { useMemo, useState } from 'react';
import { PgLayoutData, PgLayoutFloor, SeatStatus } from '@findable/shared-types';
import { cn } from '@/lib/utils';

const STATUS_COLORS: Record<SeatStatus, string> = {
  [SeatStatus.VACANT]: '#22c55e',
  [SeatStatus.OCCUPIED]: '#ef4444',
  [SeatStatus.RESERVED]: '#f59e0b',
};

interface FloorPlanEditorProps {
  layout: PgLayoutData;
  onChange: (layout: PgLayoutData) => void;
}

export function FloorPlanEditor({ layout, onChange }: FloorPlanEditorProps) {
  const [activeFloorId, setActiveFloorId] = useState(layout.floors[0]?.id ?? '');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ type: 'room' | 'bed'; id: string; offsetX: number; offsetY: number } | null>(null);

  const activeFloor = layout.floors.find((f) => f.id === activeFloorId) ?? layout.floors[0];

  const canvasSize = useMemo(() => {
    if (!activeFloor) return { width: 800, height: 600 };
    let maxX = 400;
    let maxY = 300;
    for (const room of activeFloor.rooms) {
      maxX = Math.max(maxX, room.x + room.width + 40);
      maxY = Math.max(maxY, room.y + room.height + 40);
    }
    return { width: maxX, height: maxY };
  }, [activeFloor]);

  function updateFloor(nextFloor: PgLayoutFloor) {
    onChange({
      ...layout,
      floors: layout.floors.map((f) => (f.id === nextFloor.id ? nextFloor : f)),
    });
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!drag || !activeFloor) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const cursor = pt.matrixTransform(svg.getScreenCTM()?.inverse());

    if (drag.type === 'room') {
      updateFloor({
        ...activeFloor,
        rooms: activeFloor.rooms.map((room) =>
          room.id === drag.id
            ? { ...room, x: Math.max(0, cursor.x - drag.offsetX), y: Math.max(0, cursor.y - drag.offsetY) }
            : room,
        ),
      });
    } else {
      updateFloor({
        ...activeFloor,
        rooms: activeFloor.rooms.map((room) => ({
          ...room,
          beds: room.beds.map((bed) =>
            bed.id === drag.id
              ? {
                  ...bed,
                  x: Math.max(0, Math.min(room.width - 20, cursor.x - room.x - drag.offsetX)),
                  y: Math.max(0, Math.min(room.height - 20, cursor.y - room.y - drag.offsetY)),
                }
              : bed,
          ),
        })),
      });
    }
  }

  if (!activeFloor) {
    return <p className="text-muted-foreground">No floors to edit. Add structure first.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {layout.floors.map((floor) => (
          <button
            key={floor.id}
            type="button"
            onClick={() => {
              setActiveFloorId(floor.id);
              setSelectedRoomId(null);
            }}
            className={cn(
              'rounded-md px-3 py-1.5 text-sm',
              floor.id === activeFloor.id ? 'bg-primary text-primary-foreground' : 'bg-secondary',
            )}
          >
            {floor.label}
          </button>
        ))}
      </div>

      <div className="overflow-auto rounded-lg border border-border bg-card p-4">
        <svg
          width={canvasSize.width}
          height={canvasSize.height}
          className="touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDrag(null)}
          onPointerLeave={() => setDrag(null)}
        >
          {activeFloor.rooms.map((room) => (
            <g key={room.id}>
              <rect
                x={room.x}
                y={room.y}
                width={room.width}
                height={room.height}
                rx={6}
                fill={selectedRoomId === room.id ? '#1e3a5f' : '#1e293b'}
                stroke={selectedRoomId === room.id ? '#60a5fa' : '#334155'}
                strokeWidth={2}
                className="cursor-move"
                onPointerDown={(e) => {
                  setSelectedRoomId(room.id);
                  const svg = e.currentTarget.ownerSVGElement!;
                  const pt = svg.createSVGPoint();
                  pt.x = e.clientX;
                  pt.y = e.clientY;
                  const cursor = pt.matrixTransform(svg.getScreenCTM()?.inverse());
                  setDrag({ type: 'room', id: room.id, offsetX: cursor.x - room.x, offsetY: cursor.y - room.y });
                }}
              />
              <text x={room.x + 8} y={room.y + 18} fill="#e2e8f0" fontSize={12} fontWeight={600}>
                {room.roomNumber}
              </text>
              {room.beds.map((bed) => (
                <g key={bed.id}>
                  <circle
                    cx={room.x + bed.x + 10}
                    cy={room.y + bed.y + 10}
                    r={10}
                    fill={STATUS_COLORS[bed.status]}
                    stroke="#0f172a"
                    className="cursor-move"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedRoomId(room.id);
                      const svg = e.currentTarget.ownerSVGElement!;
                      const pt = svg.createSVGPoint();
                      pt.x = e.clientX;
                      pt.y = e.clientY;
                      const cursor = pt.matrixTransform(svg.getScreenCTM()?.inverse());
                      setDrag({
                        type: 'bed',
                        id: bed.id,
                        offsetX: cursor.x - (room.x + bed.x),
                        offsetY: cursor.y - (room.y + bed.y),
                      });
                    }}
                  />
                  <text
                    x={room.x + bed.x + 10}
                    y={room.y + bed.y + 14}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize={8}
                    fontWeight={700}
                  >
                    {bed.label.replace(/Bed\s*/i, '').slice(0, 2)}
                  </text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <p className="text-sm text-muted-foreground">
        Drag rooms and beds to adjust layout. Green = vacant, red = occupied, amber = reserved.
      </p>
    </div>
  );
}
