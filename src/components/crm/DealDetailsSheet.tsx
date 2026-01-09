import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Deal } from "@shared/types";
import { Building2, User, Mail, Calendar, Trash2, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
interface DealDetailsSheetProps {
  deal: Deal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateStatus: (status: 'won' | 'lost') => void;
  onDelete: () => void;
}
export function DealDetailsSheet({ deal, open, onOpenChange, onUpdateStatus, onDelete }: DealDetailsSheetProps) {
  if (!deal) return null;
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: deal.currency || 'USD',
  }).format(deal.value || 0);
  const statusText = (deal.status || 'open').toUpperCase();
  const getBadgeVariant = (status: string) => {
    if (status === 'won') return 'default';
    if (status === 'lost') return 'destructive';
    return 'outline';
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl overflow-y-auto">
        <SheetHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge variant={getBadgeVariant(deal.status)}>
              {statusText}
            </Badge>
            <Button variant="ghost" size="icon" onClick={onDelete} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <SheetTitle className="text-2xl font-bold leading-tight">{deal.title}</SheetTitle>
          <div className="text-3xl font-bold text-green-600 dark:text-green-500">
            {formattedValue}
          </div>
        </SheetHeader>
        <div className="py-8 space-y-8">
          <section className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Context</h4>
            <div className="grid gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">Organization</p>
                  <p className="text-sm text-muted-foreground">Internal Org</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">Contact Person</p>
                  <p className="text-sm text-muted-foreground">Assigned Contact</p>
                </div>
              </div>
            </div>
          </section>
          <Separator />
          <section className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Timeline</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Created: {format(deal.createdAt || Date.now(), 'MMM d, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>Updated: {format(deal.updatedAt || Date.now(), 'MMM d, yyyy')}</span>
              </div>
            </div>
          </section>
        </div>
        <SheetFooter className="mt-8 p-6 bg-background border-t">
          <div className="flex gap-3 w-full">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => onUpdateStatus('won')}
              disabled={deal.status !== 'open'}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Won
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={() => onUpdateStatus('lost')}
              disabled={deal.status !== 'open'}
            >
              <XCircle className="mr-2 h-4 w-4" /> Lost
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}