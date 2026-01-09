import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Mail, CheckCircle2, AlertCircle, RefreshCw, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
export function SettingsPage() {
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{ connectedEmails: string[] }>('/api/settings'),
  });
  const emails = settings?.connectedEmails ?? [];
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Configure your CRM and sales channels.</p>
        </div>
        <section className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sales Channels</CardTitle>
              <CardDescription>
                Connect your email accounts to automatically track leads and communication.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                {emails.map(email => (
                  <div key={email} className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Mail className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{email}</p>
                        <div className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
                          <CheckCircle2 className="h-3 w-3" /> Connected
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">Test Sync</Button>
                      <Button variant="ghost" size="sm" className="text-destructive">Disconnect</Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4 border-t space-y-4">
                <Label>Add Sales Email</Label>
                <div className="flex gap-2">
                  <Input placeholder="e.g. hello@acme.com" className="max-w-sm" />
                  <Button className="bg-primary"><Plus className="h-4 w-4 mr-2" /> Connect</Button>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>AI Preferences</CardTitle>
              <CardDescription>Control how the AI Assistant analyzes your data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Automatic Insights</Label>
                  <p className="text-xs text-muted-foreground">Generate pipeline summaries every morning.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Deal Risk Detection</Label>
                  <p className="text-xs text-muted-foreground">Flag deals with no activity for 7+ days.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </AppLayout>
  );
}