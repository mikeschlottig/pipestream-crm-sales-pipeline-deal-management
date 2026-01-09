import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Deal } from '@shared/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Target, Users, Sparkles, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
export function InsightsPage() {
  const { data: dealsData } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
  });
  const aiMutation = useMutation({
    mutationFn: () => api<{ insights: string }>('/api/ai/insights', { method: 'POST' }),
  });
  const deals = dealsData?.items ?? [];
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
  const avgValue = deals.length > 0 ? totalValue / deals.length : 0;
  const wonDeals = deals.filter(d => d.status === 'won').length;
  const winRate = deals.length > 0 ? (wonDeals / deals.length) * 100 : 0;
  const stageData = deals.reduce((acc, deal) => {
    const existing = acc.find(item => item.name === deal.stageId);
    if (existing) {
      existing.value += deal.value;
    } else {
      acc.push({ name: deal.stageId, value: deal.value });
    }
    return acc;
  }, [] as { name: string, value: number }[]);
  const COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#f59e0b', '#8b5cf6'];
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Insights</h1>
            <p className="text-muted-foreground">Performance metrics and pipeline analytics.</p>
          </div>
          <Button 
            onClick={() => aiMutation.mutate()}
            disabled={aiMutation.isPending}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/20"
          >
            {aiMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            AI Analysis
          </Button>
        </div>
        {aiMutation.data && (
          <Card className="border-indigo-200 dark:border-indigo-900 bg-indigo-50/30 dark:bg-indigo-950/20 overflow-hidden animate-in fade-in slide-in-from-top-4">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-5 w-5" />
                <CardTitle className="text-lg">AI Pipeline Analysis</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm dark:prose-invert max-w-none text-foreground/90 whitespace-pre-wrap leading-relaxed">
                {aiMutation.data.insights}
              </div>
            </CardContent>
          </Card>
        )}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Pipeline Value" value={`$${totalValue.toLocaleString()}`} icon={DollarSign} sub="+20.1% vs last month" />
          <StatCard title="Win Rate" value={`${winRate.toFixed(1)}%`} icon={Target} sub="+4% from average" />
          <StatCard title="Avg Deal Size" value={`$${Math.round(avgValue).toLocaleString()}`} icon={TrendingUp} sub="Healthy deal mix" />
          <StatCard title="Total Deals" value={deals.length.toString()} icon={Users} sub="Active opportunities" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Value per Stage</CardTitle>
              <CardDescription>Visualizing revenue distribution across your funnel</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                  <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} />
                  <Bar dataKey="value" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Opportunity Velocity</CardTitle>
              <CardDescription>Deals created over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent className="h-[300px] flex items-center justify-center">
              <div className="text-center space-y-2">
                <TrendingUp className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                <p className="text-muted-foreground">Trend data will appear as more deals are added.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
function StatCard({ title, value, icon: Icon, sub }: any) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground mt-1">{sub}</p>
      </CardContent>
    </Card>
  );
}