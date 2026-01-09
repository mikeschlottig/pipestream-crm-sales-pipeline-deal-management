import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { WorkflowRule } from '@shared/types';
import { Zap, Plus, ArrowRight, Mail, Bell, CheckSquare, MoreHorizontal, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
export function WorkflowsPage() {
  const queryClient = useQueryClient();
  const [isNewOpen, setIsNewOpen] = useState(false);
  const { data: wfData, isLoading } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => api<{ items: WorkflowRule[] }>('/api/workflows'),
  });
  const createMutation = useMutation({
    mutationFn: (data: any) => api('/api/workflows', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      setIsNewOpen(false);
      toast.success("Workflow created");
    }
  });
  const workflows = wfData?.items ?? [];
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Zap className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Sales Automations</h1>
              <p className="text-muted-foreground">Trigger actions automatically based on pipeline events.</p>
            </div>
          </div>
          <Button onClick={() => setIsNewOpen(true)} className="bg-primary shadow-lg shadow-primary/20">
            <Plus className="h-4 w-4 mr-2" /> New Workflow
          </Button>
        </div>
        <div className="grid gap-6">
          {isLoading ? (
            <div className="p-20 text-center text-muted-foreground">Loading automations...</div>
          ) : workflows.length === 0 ? (
            <Card className="p-12 text-center flex flex-col items-center gap-4 bg-muted/20 border-dashed">
              <Zap className="h-12 w-12 text-muted-foreground/30" />
              <div className="space-y-1">
                <p className="font-semibold text-xl">No workflows yet</p>
                <p className="text-muted-foreground">Create your first "If This Then That" rule to save hours of manual entry.</p>
              </div>
              <Button variant="outline" className="mt-4" onClick={() => setIsNewOpen(true)}>Get Started</Button>
            </Card>
          ) : (
            workflows.map((wf, idx) => (
              <motion.div
                key={wf.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="hover:border-primary/50 transition-colors shadow-soft">
                  <CardHeader className="pb-3 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      <CardTitle className="text-lg">{wf.name}</CardTitle>
                      <Badge variant="secondary" className="text-[10px] h-5 px-1.5 uppercase tracking-wider">
                        Active
                      </Badge>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-foreground/80">
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-md border">
                        <Zap className="h-3.5 w-3.5 text-yellow-600" />
                        <span className="font-medium">WHEN</span>
                        <span className="text-muted-foreground">{wf.trigger.replace('_', ' ')}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      {wf.actions.map((action, aidx) => (
                        <div key={aidx} className="flex items-center gap-2 px-3 py-1.5 bg-primary/5 text-primary rounded-md border border-primary/10">
                          {action.type === 'SLACK_NOTIFY' ? <Bell className="h-3.5 w-3.5" /> :
                           action.type === 'SEND_EMAIL' ? <Mail className="h-3.5 w-3.5" /> :
                           <CheckSquare className="h-3.5 w-3.5" />}
                          <span className="font-medium">THEN</span>
                          <span>{action.type.replace('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>
        <section className="pt-8">
          <h2 className="text-xl font-bold mb-4">Recommended for you</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <TemplateCard title="Stale Deal Alert" description="If deal in Lead In for 7 days, create follow-up task." />
            <TemplateCard title="High-Value Slack Notify" description="If deal > $50,000 created, notify #leadership." />
          </div>
        </section>
      </div>
      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create Workflow</DialogTitle>
            <DialogDescription>Define an automated rule for your sales process.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input placeholder="e.g. Notify Slack on Win" id="wf-name" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Trigger Event</label>
              <Select defaultValue="STAGE_CHANGE">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="STAGE_CHANGE">Stage Change</SelectItem>
                  <SelectItem value="DEAL_CREATED">Deal Created</SelectItem>
                  <SelectItem value="CONTACT_ADDED">Contact Added</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Action</label>
              <Select defaultValue="SLACK_NOTIFY">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="SLACK_NOTIFY">Slack Notification</SelectItem>
                  <SelectItem value="SEND_EMAIL">Send Automated Email</SelectItem>
                  <SelectItem value="CREATE_TASK">Create Task</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => createMutation.mutate({
              name: (document.getElementById('wf-name') as HTMLInputElement).value,
              trigger: 'STAGE_CHANGE',
              actions: [{ type: 'SLACK_NOTIFY', params: {} }]
            })} disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Workflow
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
function TemplateCard({ title, description }: any) {
  return (
    <Card className="p-4 flex items-center justify-between hover:bg-muted/50 cursor-pointer transition-colors group">
      <div>
        <p className="font-bold text-sm">{title}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Plus className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
    </Card>
  );
}