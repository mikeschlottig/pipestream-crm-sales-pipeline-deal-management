import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Deal } from '@/lib/store';
import { Building2, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
interface DealCardProps {
  deal: Deal;
}
export function DealCard({ deal }: DealCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: deal.id,
    data: {
      type: 'Deal',
      deal,
    },
  });
  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(deal.value);
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card className={cn(
        "p-4 mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all border border-border group",
        isDragging && "opacity-50 ring-2 ring-primary border-primary"
      )}>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-start">
            <h4 className="font-semibold text-sm text-foreground line-clamp-2 leading-tight">
              {deal.title}
            </h4>
            <button className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" />
            <span className="truncate">{deal.company}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="text-sm font-bold text-green-600 dark:text-green-500">
              {formattedValue}
            </span>
            <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-normal">
              Hot
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}