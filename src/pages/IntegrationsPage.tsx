import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { IntegrationLink } from '@shared/types';
import { Slack, Calendar, Cloud, Database, ExternalLink, Globe, ShieldCheck, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
export function IntegrationsPage() {
  const queryClient = useQueryClient();
  const [configOpen, setConfigOpen] = useState(false);
  const [activeProvider, setActiveProvider] = useState<any>(null);
  const [configValue, setConfigValue] = useState("");
  const { data: intData, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api<{ items: IntegrationLink[] }>('/api/integrations'),
  });
  const mutation = useMutation({
    mutationFn: (data: any) => api('/api/integrations', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      setConfigOpen(false);
      setConfigValue("");
      toast.success("Integration updated");
    },
    onError: () => {
      toast.error("Failed to update integration");
    }
  });
  const integrations = intData?.items ?? [];
  const providers = [
    { id: 'slack', name: 'Slack', description: 'Post deal updates and milestones to channels.', icon: Slack, color: 'text-purple-600' },
    { id: 'google-calendar', name: 'Google Calendar', description: 'Sync meetings and activities automatically.', icon: Calendar, color: 'text-blue-500' },
    { id: 'hubspot', name: 'HubSpot', description: 'Keep contacts in sync between both platforms.', icon: Cloud, color: 'text-orange-500' },
    { id: 'salesforce', name: 'Salesforce', description: 'Bi-directional enterprise data synchronization.', icon: Database, color: 'text-sky-600' },
    { id: 'zapier', name: 'Zapier', description: 'Connect PipeStream to 5000+ other applications.', icon: ExternalLink, color: 'text-orange-600' },
  ];
  const handleSaveConfig = () => {
    if (!activeProvider) return;
    mutation.mutate({
      provider: activeProvider.id,
      status: 'CONNECTED',
      config: { 
        [activeProvider.id === 'slack' ? 'webhook' : 'apiKey']: configValue 
      }
    });
  };
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Integrations Hub</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Supercharge your workflow by connecting your favorite enterprise tools.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map(provider => {
            const isConnected = integrations.some(i => i.provider === provider.id && i.status === 'CONNECTED');
            return (
              <Card key={provider.id} className="group hover:shadow-xl transition-all duration-300 border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div className={`p-3 rounded-xl bg-muted/50 ${provider.color}`}>
                    <provider.icon className="h-8 w-8" />
                  </div>
                  <Badge variant={isConnected ? "default" : "outline"} className={isConnected ? "bg-green-600 hover:bg-green-600" : "text-muted-foreground"}>
                    {isConnected ? "Connected" : "Not Connected"}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-2">
                  <CardTitle className="text-xl">{provider.name}</CardTitle>
                  <CardDescription className="text-sm leading-relaxed min-h-[40px]">
                    {provider.description}
                  </CardDescription>
                </CardContent>
                <CardFooter className="border-t pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Switch checked={isConnected} />
                    <span className="text-xs font-medium text-muted-foreground">Enabled</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary hover:bg-primary/5"
                    onClick={() => {
                      setActiveProvider(provider);
                      setConfigOpen(true);
                      const current = integrations.find(i => i.provider === provider.id);
                      setConfigValue(current?.config?.webhook || current?.config?.apiKey || "");
                    }}
                  >
                    Configure
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
        <section className="bg-primary/5 border border-primary/10 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
              <ShieldCheck className="h-7 w-7 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-foreground">Developer API</h3>
              <p className="text-muted-foreground">Build custom internal integrations using our REST API.</p>
            </div>
          </div>
          <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary/5">
            Documentation <Globe className="ml-2 h-4 w-4" />
          </Button>
        </section>
      </div>
      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure {activeProvider?.name}</DialogTitle>
            <DialogDescription>
              Provide the necessary credentials to link PipeStream with {activeProvider?.name}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                {activeProvider?.id === 'slack' ? 'Webhook URL' : 'API Key / Client ID'}
              </label>
              <Input 
                placeholder={activeProvider?.id === 'slack' ? "https://hooks.slack.com/services/..." : "Enter your key..."} 
                value={configValue}
                onChange={(e) => setConfigValue(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleSaveConfig}
              disabled={mutation.isPending}
            >
              {mutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Configuration
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}