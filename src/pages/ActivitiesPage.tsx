import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AddActivityDialog } from '@/components/crm/AddActivityDialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Activity } from '@shared/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, CheckCircle2, Phone, Mail, Clock, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
export function ActivitiesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => api<{ items: Activity[] }>('/api/activities'),
  });
  const toggleMutation = useMutation({
    mutationFn: (activity: Activity) => api(`/api/activities/${activity.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: !activity.completed })
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });
  const activities = data?.items ?? [];
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'meeting': return <Calendar className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Activities</h1>
            <p className="text-muted-foreground">Stay on top of your sales tasks and meetings.</p>
          </div>
          <Button className="bg-primary" onClick={() => setIsOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Task
          </Button>
        </div>
        <div className="bg-card rounded-lg border shadow-sm divide-y">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">Loading activities...</div>
          ) : activities.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center gap-4">
              <CheckCircle2 className="h-12 w-12 text-muted-foreground/50" />
              <div className="space-y-1">
                <p className="font-medium text-lg">No activities scheduled</p>
                <p className="text-muted-foreground">Everything is caught up. Time to prospect!</p>
              </div>
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-4">
                  <Checkbox 
                    checked={activity.completed} 
                    onCheckedChange={() => toggleMutation.mutate(activity)}
                  />
                  <div className="space-y-1">
                    <p className={`font-medium ${activity.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {activity.title}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        {getTypeIcon(activity.type)}
                        {activity.type.toUpperCase()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {format(activity.dueDate, 'MMM d, h:mm a')}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant={activity.completed ? 'secondary' : 'outline'}>
                  {activity.completed ? 'Done' : 'Pending'}
                </Badge>
              </div>
            ))
          )}
        </div>
      </div>
      <AddActivityDialog open={isOpen} onOpenChange={setIsOpen} />
    </AppLayout>
  );
}
  