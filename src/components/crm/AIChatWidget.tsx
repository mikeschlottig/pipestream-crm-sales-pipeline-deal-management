import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, Loader2, Minimize2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Deal } from '@shared/types';
import { cn } from '@/lib/utils';
interface Message {
  role: 'user' | 'assistant';
  content: string;
}
export function AIChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const initialMount = useRef(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  // Initialize once
  useEffect(() => {
    if (initialMount.current) {
      setMessages([{ role: 'assistant', content: "Hello! I'm your PipeStream Sales Assistant. How can I help you optimize your pipeline today?" }]);
      initialMount.current = false;
    }
  }, []);
  const { data: dealsData } = useQuery({
    queryKey: ['deals'],
    queryFn: () => api<{ items: Deal[] }>('/api/deals'),
    staleTime: 60000,
  });
  const chatMutation = useMutation({
    mutationFn: (msg: string) => api<{ message: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: msg,
        context: { deals: dealsData?.items ?? [] }
      })
    }),
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }]);
    },
    onError: (err) => {
      console.error("AI Chat Error:", err);
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to the sales brain right now. Please try again later." }]);
    }
  });
  // Smooth scroll with RAF to ensure layout is ready
  const scrollToBottom = useCallback(() => {
    if (bottomRef.current) {
      requestAnimationFrame(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }, []);
  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, chatMutation.isPending, isOpen, scrollToBottom]);
  const handleSend = useCallback(() => {
    const trimmedInput = input.trim();
    if (!trimmedInput || chatMutation.isPending) return;
    setMessages(prev => [...prev, { role: 'user', content: trimmedInput }]);
    setInput("");
    chatMutation.mutate(trimmedInput);
  }, [input, chatMutation]);
  const quickPrompts = [
    "Analyze pipeline risks",
    "Forecast Q4 wins",
    "Highest value deals",
    "Stale activity alert"
  ];
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-4">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-[380px] h-[520px] bg-card border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b bg-gradient-to-r from-indigo-600 to-purple-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 fill-white" />
                <span className="font-bold tracking-tight">AI Sales Assistant</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-white hover:bg-white/20 h-8 w-8 rounded-full"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
            </div>
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4 pb-4">
                {messages.map((m, i) => (
                  <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[85%] p-3 rounded-2xl text-sm shadow-sm leading-relaxed",
                      m.role === 'user' ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-muted text-foreground rounded-tl-none border border-border/50"
                    )}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {chatMutation.isPending && (
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-2xl flex items-center gap-2 text-sm rounded-tl-none border border-border/50">
                      <Loader2 className="h-4 w-4 animate-spin text-primary" /> Thinking...
                    </div>
                  </div>
                )}
                <div ref={bottomRef} className="h-px w-px" />
              </div>
            </ScrollArea>
            <div className="p-4 border-t bg-muted/30 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map(p => (
                  <button
                    key={p}
                    onClick={() => { setInput(p); setTimeout(() => handleSend(), 0); }}
                    className="text-[10px] px-2.5 py-1 bg-background border rounded-full hover:bg-accent hover:text-accent-foreground transition-all font-medium text-muted-foreground"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Ask about your pipeline..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                  className="bg-background rounded-xl h-10 border-muted-foreground/20 focus-visible:ring-primary"
                />
                <Button
                  size="icon"
                  onClick={handleSend}
                  disabled={chatMutation.isPending || !input.trim()}
                  className="rounded-xl shrink-0 h-10 w-10 bg-indigo-600 hover:bg-indigo-700 shadow-sm"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Button
        size="icon"
        className={cn(
          "h-14 w-14 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 z-50",
          isOpen ? "bg-destructive hover:bg-destructive rotate-90" : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:shadow-indigo-500/30"
        )}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="AI Assistant"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </Button>
    </div>
  );
}