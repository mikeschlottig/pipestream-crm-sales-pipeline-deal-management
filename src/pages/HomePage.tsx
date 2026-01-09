import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PipelineBoard } from '@/components/crm/PipelineBoard';
import { AddDealDialog } from '@/components/crm/AddDealDialog';
import { Button } from '@/components/ui/button';
import { Plus, Filter, LayoutGrid, List } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Deal } from '@shared/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
export function HomePage() {
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');
  const { data: dealsData } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
  });
  const deals = dealsData?.items ?? [];
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
  return (
    <AppLayout className="bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex flex-col h-screen overflow-hidden">
        {/* Header Section */}
        <header className="bg-background border-b px-6 py-4 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-foreground">Pipeline</h1>
              <div className="flex items-center bg-muted rounded-md p-1 border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('board')}
                  className={cn("h-7 px-2", viewMode === 'board' ? "bg-background shadow-sm" : "text-muted-foreground")}
                >
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  Board
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={cn("h-7 px-2", viewMode === 'list' ? "bg-background shadow-sm" : "text-muted-foreground")}
                >
                  <List className="h-4 w-4 mr-2" />
                  List
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
              <Button
                onClick={() => setIsAddDealOpen(true)}
                className="bg-green-600 hover:bg-green-700 text-white shadow-sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Deal
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex flex-col">
              <span className="text-xs uppercase font-medium">Pipeline Value</span>
              <span className="text-foreground font-semibold">${totalValue.toLocaleString()}</span>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div className="flex flex-col">
              <span className="text-xs uppercase font-medium">Total Deals</span>
              <span className="text-foreground font-semibold">{deals.length}</span>
            </div>
          </div>
        </header>
        {/* Content Section */}
        <main className="flex-1 overflow-hidden">
          {viewMode === 'board' ? (
            <PipelineBoard />
          ) : (
            <div className="p-6 overflow-auto h-full">
              <Card className="bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[300px]">Deal Title</TableHead>
                      <TableHead>Value</TableHead>
                      <TableHead>Stage</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deals.map((deal) => (
                      <TableRow key={deal.id} className="cursor-pointer hover:bg-muted/50">
                        <TableCell className="font-semibold">{deal.title}</TableCell>
                        <TableCell className="text-green-600 font-bold">${deal.value.toLocaleString()}</TableCell>
                        <TableCell><Badge variant="outline">{deal.stageId}</Badge></TableCell>
                        <TableCell>
                          <Badge className={cn(
                            deal.status === 'won' ? "bg-green-100 text-green-700 hover:bg-green-200" :
                            deal.status === 'lost' ? "bg-red-100 text-red-700 hover:bg-red-200" : ""
                          )} variant="secondary">
                            {deal.status.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {new Date(deal.createdAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </div>
          )}
        </main>
        <AddDealDialog open={isAddDealOpen} onOpenChange={setIsAddDealOpen} />
      </div>
      <Toaster richColors />
    </AppLayout>
  );
}
function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-lg border bg-card shadow-sm", className)}>{children}</div>;
}