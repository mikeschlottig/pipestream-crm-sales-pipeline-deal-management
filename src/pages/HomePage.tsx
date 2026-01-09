import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PipelineBoard } from '@/components/crm/PipelineBoard';
import { AddDealDialog } from '@/components/crm/AddDealDialog';
import { Button } from '@/components/ui/button';
import { Plus, Filter, LayoutGrid, List } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
export function HomePage() {
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  return (
    <AppLayout className="bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <div className="flex flex-col h-screen overflow-hidden">
        {/* Header Section */}
        <header className="bg-background border-b px-6 py-4 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-foreground">Pipeline</h1>
              <div className="flex items-center bg-muted rounded-md p-1 border">
                <Button variant="ghost" size="sm" className="h-7 px-2 bg-background shadow-sm">
                  <LayoutGrid className="h-4 w-4 mr-2" />
                  Board
                </Button>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground">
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
              <span className="text-foreground font-semibold">$25,400</span>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div className="flex flex-col">
              <span className="text-xs uppercase font-medium">Total Deals</span>
              <span className="text-foreground font-semibold">3</span>
            </div>
          </div>
        </header>
        {/* Board Section */}
        <main className="flex-1 overflow-hidden">
          <PipelineBoard />
        </main>
        {/* Dialogs */}
        <AddDealDialog open={isAddDealOpen} onOpenChange={setIsAddDealOpen} />
      </div>
      <Toaster richColors />
    </AppLayout>
  );
}