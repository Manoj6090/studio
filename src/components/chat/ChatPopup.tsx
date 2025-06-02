
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Send, Loader2, AlertTriangle, X } from 'lucide-react';
import { weatherChat, type WeatherChatInput, type WeatherChatOutput } from '@/ai/flows/weather-chat-flow';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

interface ChatPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatPopup({ open, onOpenChange }: ChatPopupProps) {
  const searchParams = useSearchParams();
  const queryLocation = searchParams.get('location');

  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentChatLocation = queryLocation || undefined;

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollableView = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
      if (scrollableView) {
        scrollableView.scrollTop = scrollableView.scrollHeight;
      }
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (open) {
      setMessages([
        {
          id: 'initial-bot-message',
          sender: 'bot',
          text: `Hello! I'm WeatherWise Bot. Ask me anything about the weather${currentChatLocation ? ` in ${currentChatLocation}` : ''}. If your question is about a specific place, please include it or ask me to set a location.`,
          timestamp: new Date(),
        },
      ]);
      setError(null);
      setInputValue('');
       // Focus input when dialog opens
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [open, currentChatLocation]);

  const handleSendMessage = useCallback(async () => {
    const userMessageText = inputValue.trim();
    if (!userMessageText) return;

    const newUserMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: userMessageText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, newUserMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      const chatInput: WeatherChatInput = {
        userMessage: userMessageText,
        location: currentChatLocation,
      };
      const result: WeatherChatOutput = await weatherChat(chatInput);
      
      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: result.botResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMessage]);

    } catch (err) {
      console.error("[ChatPopup] Error calling weatherChat flow:", err);
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(`Sorry, I couldn't get a response. ${errorMessage}`);
      const errorBotMessage: ChatMessage = {
        id: `bot-error-${Date.now()}`,
        sender: 'bot',
        text: `Oops! I ran into a problem: ${errorMessage}. Please try again.`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [inputValue, currentChatLocation]);


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] md:max-w-[550px] lg:max-w-[600px] h-[70vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="flex items-center">
            <Bot className="h-6 w-6 mr-2 text-primary" />
            WeatherWise Chat
          </DialogTitle>
          <DialogDescription>
            Ask about current weather, forecasts, or general weather questions.
            {currentChatLocation && <span className="block text-xs">Context: {currentChatLocation}</span>}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-grow p-4 space-y-4" ref={scrollAreaRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`flex items-end gap-2 mb-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'bot' && (
                <Avatar className="h-8 w-8">
                  <AvatarFallback><Bot className="h-5 w-5 text-primary" /></AvatarFallback>
                </Avatar>
              )}
              <div className={`max-w-[75%] p-3 rounded-xl shadow-md ${msg.sender === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-card text-card-foreground rounded-bl-none border'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-primary-foreground/70 text-right' : 'text-muted-foreground text-left'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              {msg.sender === 'user' && (
                 <Avatar className="h-8 w-8">
                  <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center justify-start gap-2 mb-3">
               <Avatar className="h-8 w-8">
                  <AvatarFallback><Bot className="h-5 w-5 text-primary" /></AvatarFallback>
                </Avatar>
              <div className="max-w-[75%] p-3 rounded-lg shadow-md bg-card text-card-foreground border rounded-bl-none">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            </div>
          )}
        </ScrollArea>
        
        {error && (
           <div className="p-4 border-t">
            <div className="flex items-center bg-destructive/10 p-2 rounded-md">
              <AlertTriangle className="h-5 w-5 text-destructive mr-2" />
              <p className="text-sm text-destructive">{error}</p>
               <Button variant="ghost" size="icon" onClick={() => setError(null)} className="ml-auto h-6 w-6">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        <DialogFooter className="p-4 border-t">
          <form
            className="flex w-full items-center space-x-2"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <Input
              ref={inputRef}
              placeholder="Ask about weather..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !inputValue.trim()} size="icon">
              <Send className="h-5 w-5" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
