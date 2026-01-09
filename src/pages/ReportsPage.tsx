import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Deal } from '@shared/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Download, FileText, TrendingUp, BarChart3, PieChart } from 'lucide-react';
import { toast } from 'sonner';
export function ReportsPage() {
  const { data: dealsData } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
  });
  const deals = dealsData?.items ?? [];
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
  const handleExportCSV = () => {
    if (deals.length === 0) return toast.error("No data to export");
    const headers = "ID,Title,Value,Currency,Stage,Status,CreatedAt\n";
    const rows = deals.map(d => `${d.id},"${d.title}",${d.value},${d.currency},${d.stageId},${d.status},${new Date(d.createdAt).toISOString()}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pipestream_deals_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success("CSV Export started");
  };
  const trendData = [
    { name: 'Mon', value: 4000 },
    { name: 'Tue', value: 3000 },
    { name: 'Wed', value: 2000 },
    { name: 'Thu', value: 2780 },
    { name: 'Fri', value: 1890 },
    { name: 'Sat', value: 2390 },
    { name: 'Sun', value: 3490 },
  ];
  return (
    <AppLayout container className="bg-slate-50 dark:bg-slate-950">
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Performance Reports</h1>
            <p className="text-muted-foreground">Deep dive into your sales funnel and revenue trends.</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
            <Button className="bg-primary">
              <FileText className="h-4 w-4 mr-2" /> Schedule Report
            </Button>
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <ReportCard title="Revenue Velocity" value={`$${(totalValue / 30).toFixed(0)}/day`} icon={TrendingUp} label="Last 30 days" />
          <ReportCard title="Closing Ratio" value="64%" icon={PieChart} label="+2% from Q3" />
          <ReportCard title="Pipeline Aging" value="14 Days" icon={BarChart3} label="Avg time to close" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-soft overflow-hidden">
            <CardHeader>
              <CardTitle>Pipeline Growth</CardTitle>
              <CardDescription>Value added to the funnel over time</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px] p-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="value" stroke="#22c55e" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-soft">
            <CardHeader>
              <CardTitle>Forecast Accuracy</CardTitle>
              <CardDescription>Actual vs Predicted revenue</CardDescription>
            </CardHeader>
            <CardContent className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                  <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="value" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
function ReportCard({ title, value, icon: Icon, label }: any) {
  return (
    <Card className="shadow-soft">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <Icon className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="text-3xl font-bold text-foreground">{value}</div>
        <p className="text-xs text-green-600 font-medium mt-1">{label}</p>
      </CardContent>
    </Card>
  );
}