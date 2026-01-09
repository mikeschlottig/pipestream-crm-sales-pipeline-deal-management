import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mail, CheckCircle2, User, Globe, Bell, Plus, Save } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { Separator } from '@/components/ui/separator';
export function SettingsPage() {
  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{ connectedEmails: string[] }>('/api/settings'),
  });
  const emails = settings?.connectedEmails ?? [];
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="max-w-4xl mx-auto space-y-12 py-8">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-2">Manage your account, pipeline preferences, and connections.</p>
        </div>
        <section className="space-y-6">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal details and how you appear to the team.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6 pb-6 border-b">
                <Avatar className="h-20 w-20">
                  <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&h=100&q=80" />
                  <AvatarFallback><User /></AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button variant="outline" size="sm">Change Avatar</Button>
                  <p className="text-xs text-muted-foreground">JPG, GIF or PNG. Max size of 800K</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input defaultValue="Alex Rivera" />
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input defaultValue="alex.rivera@pipestream.io" disabled />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input defaultValue="Head of Sales" />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Input defaultValue="PST (UTC-8)" />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button className="bg-primary"><Save className="h-4 w-4 mr-2" /> Save Changes</Button>
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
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
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-soft">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-blue-500" />
                  <CardTitle>Notifications</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="cursor-pointer">Daily Summary Email</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="cursor-pointer">Slack Alerts on Wins</Label>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="cursor-pointer">Activity Reminders</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
            <Card className="shadow-soft">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-green-500" />
                  <CardTitle>System</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Base Currency</Label>
                  <Badge variant="outline">USD ($)</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Language</Label>
                  <Badge variant="outline">English (US)</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <Label>Auto-Risk Detection</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}