import React, { useState, useCallback, useMemo } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { AddActivityDialog } from '@/components/crm/AddActivityDialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Activity } from '@shared/types';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarIcon, CheckCircle2, Phone, Mail, Clock, Plus, LayoutList, CalendarDays, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
// FullCalendar Imports
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin, { EventResizeDoneArg } from '@fullcalendar/interaction';
import { EventDropArg, EventClickArg } from '@fullcalendar/index';
export function ActivitiesPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: () => api<{ items: Activity[] }>('/api/activities'),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Activity> }) => 
      api(`/api/activities/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    },
    onError: () => {
      toast.error("Failed to update activity");
    }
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
  const activities = useMemo(() => data?.items ?? [], [data]);
  const calendarEvents = useMemo(() => activities.map(a => ({
    id: a.id,
    title: a.title,
    start: a.dueDate,
    allDay: a.type === 'task',
    backgroundColor: a.completed ? '#94a3b8' : 
      a.type === 'call' ? '#22c55e' : 
      a.type === 'meeting' ? '#3b82f6' : 
      a.type === 'email' ? '#f59e0b' : '#8b5cf6',
    borderColor: 'transparent',
    extendedProps: { ...a }
  })), [activities]);
  const handleEventDrop = useCallback((info: EventDropArg) => {
    const id = info.event.id;
    const newDate = info.event.start?.getTime();
    if (newDate) {
      updateMutation.mutate({ id, updates: { dueDate: newDate } });
      toast.info(`Moved "${info.event.title}" to ${format(newDate, 'MMM d')}`);
    }
  }, [updateMutation]);
  const handleEventResize = useCallback((info: EventResizeDoneArg) => {
    const id = info.event.id;
    const newDate = info.event.start?.getTime();
    if (newDate) {
      updateMutation.mutate({ id, updates: { dueDate: newDate } });
    }
  }, [updateMutation]);
  const handleEventClick = useCallback((info: EventClickArg) => {
    // Logic for opening edit could go here, for now just show title
    toast.info(`Task: ${info.event.title}`);
  }, []);
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="h-4 w-4" />;
      case 'meeting': return <CalendarIcon className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex flex-col gap-6 h-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Activities</h1>
            <p className="text-muted-foreground">Stay on top of your sales tasks and meetings.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-muted p-1 rounded-lg border">
              <Button 
                variant={viewMode === 'calendar' ? 'secondary' : 'ghost'} 
                size="sm" 
                className="h-8 px-3"
                onClick={() => setViewMode('calendar')}
              >
                <CalendarDays className="h-4 w-4 mr-2" /> Calendar
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'secondary' : 'ghost'} 
                size="sm" 
                className="h-8 px-3"
                onClick={() => setViewMode('list')}
              >
                <LayoutList className="h-4 w-4 mr-2" /> List
              </Button>
            </div>
            <Button className="bg-primary shadow-lg shadow-primary/20" onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Task
            </Button>
          </div>
        </div>
        <div className="flex-1 bg-card rounded-xl border shadow-sm overflow-hidden min-h-0 flex flex-col">
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center text-muted-foreground gap-2">
              <Loader2 className="h-5 w-5 animate-spin" /> Loading activities...
            </div>
          ) : viewMode === 'list' ? (
            <div className="divide-y overflow-y-auto">
              {activities.length === 0 ? (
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
                        <p className={cn("font-medium", activity.completed && "line-through text-muted-foreground")}>
                          {activity.title}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            {getTypeIcon(activity.type)}
                            {activity.type.toUpperCase()}
                          </span>
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="h-3 w-3" />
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
          ) : (
            <div className="flex-1 p-4 overflow-hidden fc-crm-theme">
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                  left: 'prev,next today',
                  center: 'title',
                  right: 'dayGridMonth,timeGridWeek,timeGridDay'
                }}
                events={calendarEvents}
                editable={true}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
                weekends={true}
                eventDrop={handleEventDrop}
                eventResize={handleEventResize}
                eventClick={handleEventClick}
                height="100%"
                eventTimeFormat={{
                  hour: 'numeric',
                  minute: '2-digit',
                  meridiem: 'short'
                }}
              />
            </div>
          )}
        </div>
      </div>
      <AddActivityDialog open={isOpen} onOpenChange={setIsOpen} />
    </AppLayout>
  );
}