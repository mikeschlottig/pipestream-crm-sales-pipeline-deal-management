import React, { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useStore } from '@/lib/store';
import { PipelineColumn } from './PipelineColumn';
import { DealCard } from './DealCard';
import { Deal } from '@/lib/store';
export function PipelineBoard() {
  const deals = useStore((s) => s.deals);
  const columns = useStore((s) => s.columns);
  const moveDeal = useStore((s) => s.moveDeal);
  const [activeDeal, setActiveDeal] = useState<Deal | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  function handleDragStart(event: DragStartEvent) {
    if (event.active.data.current?.type === 'Deal') {
      setActiveDeal(event.active.data.current.deal);
    }
  }
  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeId = active.id;
    const overId = over.id;
    if (activeId === overId) return;
  }
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) {
      setActiveDeal(null);
      return;
    }
    const dealId = active.id as string;
    const overId = over.id as string;
    // Check if dropping onto a column or another card
    const targetColumn = columns.find(c => c.id === overId);
    if (targetColumn) {
      moveDeal(dealId, targetColumn.id);
    } else {
      // Find the deal we dropped over to get its column
      const overDeal = deals.find(d => d.id === overId);
      if (overDeal) {
        moveDeal(dealId, overDeal.stageId);
      }
    }
    setActiveDeal(null);
  }
  return (
    <div className="h-full w-full overflow-x-auto overflow-y-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 p-4 min-h-[calc(100vh-12rem)] h-full">
          {columns.map((column) => (
            <PipelineColumn
              key={column.id}
              column={column}
              deals={deals.filter((d) => d.stageId === column.id)}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
          {activeDeal ? <DealCard deal={activeDeal} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}