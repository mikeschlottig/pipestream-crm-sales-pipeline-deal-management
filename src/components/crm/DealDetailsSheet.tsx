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
import type { Deal, Organization, Contact, Activity } from "@shared/types";
import { Building2, User, Mail, Calendar, Trash2, CheckCircle2, XCircle, Clock, Info } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Skeleton } from '@/components/ui/skeleton';
interface DealDetailsSheetProps {
  deal: Deal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateStatus: (status: 'won' | 'lost') => void;
  onDelete: () => void;
}
export function DealDetailsSheet({ deal, open, onOpenChange, onUpdateStatus, onDelete }: DealDetailsSheetProps) {
  const { data: orgsData, isLoading: loadingOrgs } = useQuery({
    queryKey: ['organizations'],
    queryFn: () => api<{ items: Organization[] }>('/api/organizations'),
    enabled: !!deal?.orgId,
    retry: 1,
  });
  const { data: contactsData, isLoading: loadingContacts } = useQuery({
    queryKey: ['contacts'],
    queryFn: () => api<{ items: Contact[] }>('/api/contacts'),
    enabled: !!deal?.contactId,
    retry: 1,
  });
  const { data: activitiesData, isLoading: loadingActivities } = useQuery({
    queryKey: ['activities', deal?.id],
    queryFn: () => api<{ items: Activity[] }>('/api/activities'),
    enabled: !!deal?.id,
    retry: 1,
  });
  if (!deal) return null;
  const organization = orgsData?.items?.find(o => o.id === deal.orgId);
  const contact = contactsData?.items?.find(c => c.id === deal.contactId);
  const activities = (activitiesData?.items ?? []).filter(a => a.dealId === deal.id);
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: deal.currency || 'USD',
    maximumFractionDigits: 0,
  }).format(deal.value || 0);
  const getBadgeVariant = (status: string) => {
    if (status === 'won') return 'default';
    if (status === 'lost') return 'destructive';
    return 'outline';
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl overflow-y-auto p-0">
        <div className="p-6 md:p-8">
          <SheetHeader className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge variant={getBadgeVariant(deal.status)}>
                {(deal.status || 'open').toUpperCase()}
              </Badge>
              <Button variant="ghost" size="icon" onClick={onDelete} className="text-muted-foreground hover:text-destructive transition-colors">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <SheetTitle className="text-2xl font-bold leading-tight text-foreground">{deal.title}</SheetTitle>
            <div className="text-3xl font-bold text-green-600 dark:text-green-500">
              {formattedValue}
            </div>
          </SheetHeader>
          <div className="py-8 space-y-8">
            <section className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Sales Context</h4>
              <div className="grid gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    {loadingOrgs ? (
                      <Skeleton className="h-4 w-24 mb-1" />
                    ) : (
                      <>
                        <p className="text-sm font-semibold truncate text-foreground">{organization?.name || 'No Organization Linked'}</p>
                        <p className="text-xs text-muted-foreground truncate">{organization?.industry || 'Industry unspecified'}</p>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50">
                  <Avatar className="h-10 w-10 ring-2 ring-background">
                    <AvatarFallback className="bg-primary/5"><User className="h-5 w-5 text-primary" /></AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    {loadingContacts ? (
                      <Skeleton className="h-4 w-32 mb-1" />
                    ) : (
                      <>
                        <p className="text-sm font-semibold truncate text-foreground">{contact?.name || 'No Contact Assigned'}</p>
                        <p className="text-xs text-muted-foreground truncate">{contact?.email || 'No contact email available'}</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>
            <Separator />
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Planned Activities</h4>
                <Badge variant="outline" className="text-[10px]">{activities.length}</Badge>
              </div>
              <div className="space-y-3">
                {loadingActivities ? (
                  Array(2).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-md" />)
                ) : activities.length === 0 ? (
                  <div className="text-center py-6 px-4 border rounded-lg bg-muted/10 border-dashed">
                    <Info className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No upcoming tasks for this deal.</p>
                  </div>
                ) : (
                  activities.map(activity => (
                    <div key={activity.id} className="flex items-center justify-between p-3 rounded-md bg-card border shadow-sm transition-hover hover:bg-muted/10">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded bg-muted/50 flex items-center justify-center">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{activity.title}</p>
                          <p className="text-[10px] text-muted-foreground">Due {format(activity.dueDate, 'MMM d')}</p>
                        </div>
                      </div>
                      <Badge variant={activity.completed ? 'secondary' : 'outline'} className="text-[10px]">
                        {activity.completed ? 'Done' : 'Pending'}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </section>
            <Separator />
            <section className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Timeline History</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-muted-foreground">CREATED</span>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    {format(deal.createdAt || Date.now(), 'MMM d, yyyy')}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-muted-foreground">LAST UPDATED</span>
                  <div className="flex items-center gap-2 text-sm text-foreground">
                    <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                    {format(deal.updatedAt || Date.now(), 'MMM d, yyyy')}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
        <SheetFooter className="sticky bottom-0 p-6 bg-background border-t">
          <div className="flex gap-3 w-full">
            <Button
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
              onClick={() => onUpdateStatus('won')}
              disabled={deal.status !== 'open'}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Won
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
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