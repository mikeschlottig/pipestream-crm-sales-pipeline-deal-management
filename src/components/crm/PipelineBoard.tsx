import React, { useState, useCallback } from 'react';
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
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useStore } from '@/lib/store';
import { PipelineColumn } from './PipelineColumn';
import { DealCard } from './DealCard';
import type { Deal } from '@shared/types';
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
  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (event.active.data.current?.type === 'Deal') {
      setActiveDeal(event.active.data.current.deal);
    }
  }, []);
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveDeal(null);
      return;
    }
    const activeDealId = active.id as string;
    const overId = over.id as string;
    const dealToMove = deals.find(d => d.id === activeDealId);
    if (!dealToMove) {
      setActiveDeal(null);
      return;
    }
    // Determine target stage ID
    let targetStageId: string | null = null;
    const isOverColumn = columns.some(c => c.id === overId);
    if (isOverColumn) {
      targetStageId = overId;
    } else {
      // Over another deal card
      const overDeal = over.data.current?.deal as Deal | undefined;
      if (overDeal) {
        targetStageId = overDeal.stageId;
      } else {
        // Fallback search
        const foundDeal = deals.find(d => d.id === overId);
        if (foundDeal) targetStageId = foundDeal.stageId;
      }
    }
    // Only move if target is valid and different
    if (targetStageId && targetStageId !== dealToMove.stageId) {
      moveDeal(activeDealId, targetStageId);
    }
    setActiveDeal(null);
  }, [columns, deals, moveDeal]);
  return (
    <div className="h-full w-full overflow-x-auto overflow-y-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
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
          {activeDeal ? (
            <div className="w-72 shadow-2xl rotate-2">
               <DealCard deal={activeDeal} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}