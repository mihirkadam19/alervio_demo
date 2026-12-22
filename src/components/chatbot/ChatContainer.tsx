'use client';

import { useEffect, useRef, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage as ChatMessageType, UserProfile } from '@/types';
import RestaurantContainer from './RestaurantContainer';

const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  h1: ({ children }) => <h1 className="text-base font-bold mt-3 mb-1 first:mt-0">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-semibold mt-3 mb-1 first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-semibold mt-2 mb-1 first:mt-0">{children}</h3>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-0.5">{children}</ol>,
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-alervio-primary underline">
      {children}
    </a>
  ),
  hr: () => <hr className="my-2 border-gray-200" />,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-gray-300 pl-3 my-2 text-gray-600">{children}</blockquote>
  ),
  code: ({ children, className }) =>
    className ? (
      <code className={`${className} block bg-gray-100 rounded p-2 my-2 overflow-x-auto text-xs`}>{children}</code>
    ) : (
      <code className="bg-gray-100 rounded px-1 py-0.5 text-xs">{children}</code>
    ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="text-xs border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border border-gray-200 bg-gray-50 px-2 py-1 text-left font-semibold">{children}</th>,
  td: ({ children }) => <td className="border border-gray-200 px-2 py-1">{children}</td>,
};

function ThinkingIndicator() {
  return (
    <div className="flex flex-col items-start" role="status" aria-live="polite">
      <div className="bg-white text-gray-500 rounded-lg px-3 py-2 shadow-sm flex items-center gap-1 text-sm">
        <span>Thinking</span>
        {[0, 150, 300].map(delay => (
          <span
            key={delay}
            className="inline-block w-1 h-1 rounded-full bg-gray-400 animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

interface ChatBotProps {
  profile?: UserProfile | null;
}

export function ChatBot({ profile }: ChatBotProps) {
  const [messages, setMessages] = useState<ChatMessageType[]>([{
    id: 'welcome',
    type: 'assistant',
    content: 'Hi! Ask me about safe dining options, allergens, or menus.',
    timestamp: new Date()
  }]);

  
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  // Conversation id issued by the backend; sent back so it remembers earlier messages.
  const threadIdRef = useRef<string | null>(null);

  const scrollToBottom = () => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, isSending]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const userMessage: ChatMessageType = {
      id: 'msg-' + Date.now(),
      type: 'user',
      content: trimmed,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsSending(true);

    try {
      const res = await fetch('/proxy/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: trimmed,
          ...(profile ? { profile } : {}),
          ...(threadIdRef.current ? { threadId: threadIdRef.current } : {})
        })
      });
      const data = await res.json();
      if (data?.threadId) threadIdRef.current = data.threadId;
      console.log('Chat response data:', data);
      console.log('Restaurants in response:', data?.restaurants);
      const assistantMessage: ChatMessageType = {
        id: 'msg-' + (Date.now() + 1),
        type: 'assistant',
        content: data?.text || 'Sorry, I could not generate a response.',
        timestamp: new Date(),
        restaurants: data?.restaurants || undefined
      };
      console.log('Assistant message:', assistantMessage);
      setMessages(prev => [...prev, assistantMessage]);
    } catch (e: any) {
        console.log(e);
      const errorMessage: ChatMessageType = {
        id: 'msg-' + (Date.now() + 2),
        type: 'assistant',
        content: 'Error contacting the chat service.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full h-full max-w-2xl mx-auto">
      <Card className="h-[70vh] flex flex-col">
        <CardContent className="p-0 h-full flex flex-col">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map(m => (
              <div key={m.id} className={`flex flex-col ${m.type === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`${m.type === 'user' ? 'bg-alervio-primary text-white' : 'bg-white text-gray-800'} rounded-lg px-3 py-2 shadow-sm max-w-[80%]`}>
                  {m.type === 'user' ? (
                    <div className="text-sm whitespace-pre-wrap">{m.content}</div>
                  ) : (
                    <div className="text-sm break-words">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                        {m.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
                {m.restaurants && m.restaurants.length > 0 && (
                  <div className="mt-2 w-full max-w-[90%]">
                    <RestaurantContainer restaurants={m.restaurants} />
                  </div>
                )}
              </div>
            ))}
            {isSending && <ThinkingIndicator />}
            <div ref={endRef} />
          </div>

          {/* Input Area */}
          <div className="border-t bg-white p-3 flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              disabled={isSending}
            />
            <Button onClick={handleSend} disabled={isSending || input.trim().length === 0} className="bg-alervio-primary hover:bg-alervio-primary/90">
              {isSending ? 'Thinking...' : 'Send'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ChatBot;


