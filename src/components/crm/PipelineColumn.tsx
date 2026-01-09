import React from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { Column, Deal } from '@/lib/store';
import { DealCard } from './DealCard';
import { Badge } from '@/components/ui/badge';
interface PipelineColumnProps {
  column: Column;
  deals: Deal[];
}
export function PipelineColumn({ column, deals }: PipelineColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  });
  const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0);
  const formattedTotal = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(totalValue);
  return (
    <div className="flex flex-col w-72 shrink-0 bg-muted/30 rounded-lg h-full max-h-full border border-border/50">
      <div className="p-4 flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
            {column.title}
          </h3>
          <Badge variant="outline" className="bg-background text-xs font-medium">
            {deals.length}
          </Badge>
        </div>
        <p className="text-xs font-semibold text-foreground/70">
          {formattedTotal}
        </p>
      </div>
      <div 
        ref={setNodeRef}
        className="flex-1 overflow-y-auto px-2 pb-4 scrollbar-thin scrollbar-thumb-muted"
      >
        <SortableContext items={deals.map(d => d.id)} strategy={verticalListSortingStrategy}>
          {deals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}