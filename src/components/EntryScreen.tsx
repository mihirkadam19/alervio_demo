'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChatBot } from './chatbot/ChatContainer';

interface EntryScreenProps {
  onLogin: () => void;
  onSignup: () => void;
  onOpenChat?: () => void;
}

export function EntryScreen({ onLogin, onSignup, onOpenChat }: EntryScreenProps) {
  const [showChat, setShowChat] = useState(false);
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Logo and Branding */}
        <div className="text-center">
          <div className="w-20 h-20 bg-alervio-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <span className="text-3xl text-white font-bold">A</span>
          </div>
          <h1 className="text-4xl font-bold text-alervio-primary mb-2">
            Alervio
          </h1>
          <p className="text-xl text-gray-600 font-medium">
            Scan a menu or ask questions!
          </p>
          <p className="text-gray-500 mt-2">
            Find restaurants that accommodate your dietary restrictions safely
          </p>
        </div>

        {/* Visual Cue - Chatbot Illustration */}
        <Card className="bg-white/70 backdrop-blur-sm border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-alervio-accent rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div className="flex-1">
                <div className="bg-gray-100 rounded-lg p-3 text-sm text-gray-700">
                  "Find gluten-free restaurants near me"
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4 mt-3">
              <div className="w-12 h-12"> {/* Spacer */} </div>
              <div className="flex-1">
                <div className="bg-alervio-primary rounded-lg p-3 text-sm text-white">
                  I found 5 safe options within 2 miles! 🍽️
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-4">
          <Button 
            onClick={onSignup}
            className="w-full bg-alervio-primary hover:bg-alervio-primary/90 text-white py-3 text-lg font-medium rounded-lg shadow-lg"
            size="lg"
          >
            Get Started
          </Button>
          
          <Button 
            onClick={onLogin}
            variant="outline"
            className="w-full border-alervio-primary text-alervio-primary hover:bg-alervio-primary hover:text-white py-3 text-lg font-medium rounded-lg"
            size="lg"
          >
            I Have an Account
          </Button>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="text-center">
            <div className="w-10 h-10 bg-alervio-safe rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-xs text-gray-600">Discover</p>
          </div>
          
          <div className="text-center">
            <div className="w-10 h-10 bg-alervio-accent rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
            </div>
            <p className="text-xs text-gray-600">Scan Menu</p>
          </div>
          
          <button type="button" onClick={() => onOpenChat?.()} className="text-center focus:outline-none">
            <div className="w-10 h-10 bg-alervio-primary rounded-lg flex items-center justify-center mx-auto mb-2 cursor-pointer hover:opacity-90 transition">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-xs text-gray-600">Chat</p>
          </button>
        </div>


        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          Safe dining made simple for everyone
        </p>
      </div>
    </div>
  );
}
