import React, { useState, useCallback } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Deal } from '@shared/types';
import { Building2, MoreHorizontal, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { DealDetailsSheet } from './DealDetailsSheet';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
interface DealCardProps {
  deal: Deal;
}
export function DealCard({ deal }: DealCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const queryClient = useQueryClient();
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
  const updateMutation = useMutation({
    mutationFn: (updates: Partial<Deal>) => api(`/api/deals/${deal.id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      toast.success("Deal updated");
    }
  });
  const deleteMutation = useMutation({
    mutationFn: () => api(`/api/deals/${deal.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
      setShowDetails(false);
      toast.success("Deal deleted");
    }
  });
  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: deal.currency || 'USD',
    maximumFractionDigits: 0,
  }).format(deal.value || 0);
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setShowDetails(true);
  }, []);
  return (
    <>
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <Card
          onClick={handleClick}
          className={cn(
            "p-4 mb-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-all border border-border group bg-card",
            isDragging && "opacity-50 ring-2 ring-primary border-primary"
          )}
        >
          <div className="flex flex-col gap-2 pointer-events-none">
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
              <span className="truncate">Organization</span>
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="text-sm font-bold text-green-600 dark:text-green-500">
                {formattedValue}
              </span>
              {deal.value > 10000 && (
                <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-normal bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300">
                  <AlertCircle className="h-3 w-3 mr-1" /> High Value
                </Badge>
              )}
            </div>
          </div>
        </Card>
      </div>
      <DealDetailsSheet
        deal={deal}
        open={showDetails}
        onOpenChange={setShowDetails}
        onUpdateStatus={(status) => updateMutation.mutate({ status })}
        onDelete={() => deleteMutation.mutate()}
      />
    </>
  );
}