import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Email } from '@shared/types';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Mail, Reply, Trash2, Link as LinkIcon, Cloud } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
export function MailPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ['emails'],
    queryFn: () => api<{ items: Email[] }>('/api/emails'),
  });
  const emails = data?.items ?? [];
  const selectedEmail = emails.find(e => e.id === selectedId) || emails[0];
  return (
    <AppLayout className="bg-slate-50 dark:bg-slate-950 h-screen overflow-hidden">
      <div className="flex h-full">
        {/* Email List */}
        <div className="w-1/3 border-r bg-card flex flex-col">
          <div className="p-6 border-b shrink-0">
            <h1 className="text-2xl font-bold">Inbox</h1>
            <p className="text-sm text-muted-foreground">{emails.length} messages</p>
          </div>
          <ScrollArea className="flex-1">
            <div className="divide-y">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading...</div>
              ) : (
                emails.map(email => (
                  <div
                    key={email.id}
                    onClick={() => setSelectedId(email.id)}
                    className={cn(
                      "p-4 cursor-pointer hover:bg-muted/50 transition-colors relative",
                      selectedId === email.id ? "bg-accent" : "",
                      !email.read && "font-semibold"
                    )}
                  >
                    {!email.read && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-600" />}
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-sm truncate pr-4">{email.sender}</span>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(email.timestamp, 'h:mm a')}
                      </span>
                    </div>
                    <div className="text-sm font-bold truncate mb-1">{email.subject}</div>
                    <div className="text-xs text-muted-foreground line-clamp-2">{email.body}</div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
        {/* Email Content */}
        <div className="flex-1 bg-background flex flex-col relative">
          {selectedEmail ? (
            <>
              <div className="p-6 border-b flex items-center justify-between shrink-0">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm"><Reply className="h-4 w-4 mr-2" /> Reply</Button>
                  <Button variant="outline" size="sm"><LinkIcon className="h-4 w-4 mr-2" /> Link to Deal</Button>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
              </div>
              <ScrollArea className="flex-1 p-8 pb-20">
                <div className="max-w-3xl mx-auto space-y-8">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                      {selectedEmail.sender[0].toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold mb-1">{selectedEmail.subject}</h2>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">{selectedEmail.sender}</span>
                        <span>&lt;{selectedEmail.sender}&gt;</span>
                        <span>•</span>
                        <span>{format(selectedEmail.timestamp, 'MMMM d, yyyy h:mm a')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-base leading-relaxed whitespace-pre-wrap text-foreground/90 font-sans">
                    {selectedEmail.body}
                  </div>
                </div>
              </ScrollArea>
              {/* Branded Attribution */}
              <div className="absolute bottom-6 right-8">
                <a 
                  href="https://cloudflare.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#F38020] to-[#E55A1B] text-white text-[10px] font-bold tracking-wider uppercase shadow-lg shadow-orange-500/20 hover:scale-105 transition-all duration-300"
                >
                  <Cloud className="h-3.5 w-3.5 fill-white" />
                  Powered by Cloudflare Workers
                </a>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4">
              <Mail className="h-12 w-12 opacity-20" />
              <p>Select an email to read</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}