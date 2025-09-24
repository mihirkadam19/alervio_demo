'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface AlervioIdSuccessProps {
  alervioId: string;
  userName: string;
  onContinue: () => void;
}

export function AlervioIdSuccess({ alervioId, userName, onContinue }: AlervioIdSuccessProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(alervioId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Success Animation/Icon */}
        <div className="mb-8">
          <div className="w-24 h-24 bg-alervio-safe rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-alervio-primary mb-2">
            Welcome to Alervio!
          </h1>
          <p className="text-lg text-gray-600">
            Your profile is complete, {userName}
          </p>
        </div>

        {/* Alervio ID Card */}
        <Card className="bg-white shadow-lg border-0 mb-8">
          <CardContent className="p-6">
            <div className="bg-gradient-to-r from-alervio-primary to-alervio-accent rounded-lg p-6 text-white mb-4">
              <div className="text-center">
                <div className="text-sm opacity-90 mb-2">Your Alervio ID</div>
                <div className="text-2xl font-mono font-bold tracking-wider mb-4">
                  {alervioId}
                </div>
                <div className="text-xs opacity-75">
                  Generated {new Date().toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Copy Button */}
            <Button
              onClick={handleCopy}
              variant="outline"
              className="w-full mb-4"
            >
              {copied ? (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy ID
                </>
              )}
            </Button>

            {/* What you can do */}
            <div className="text-left">
              <h3 className="font-medium text-gray-900 mb-3">What you can do with your ID:</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-alervio-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Share with restaurants to communicate your dietary needs instantly
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-alervio-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Get personalized menu recommendations at partner venues
                </li>
                <li className="flex items-start">
                  <span className="w-2 h-2 bg-alervio-primary rounded-full mt-2 mr-3 flex-shrink-0"></span>
                  Keep your preferences portable across all Alervio features
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Next Steps */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-alervio-primary">
            Ready to find safe restaurants?
          </h2>
          <p className="text-gray-600">
            Discover restaurants, scan menus, or chat with our AI assistant to find your perfect meal.
          </p>
          
          <Button 
            onClick={onContinue}
            className="w-full bg-alervio-primary hover:bg-alervio-primary/90 py-3 text-lg"
            size="lg"
          >
            Start Exploring
          </Button>
        </div>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-alervio-safe rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <p className="text-sm text-gray-600 font-medium">Discover</p>
            <p className="text-xs text-gray-500">Find safe restaurants</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-alervio-accent rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
            </div>
            <p className="text-sm text-gray-600 font-medium">Scan Menu</p>
            <p className="text-xs text-gray-500">Check any menu</p>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-alervio-primary rounded-lg flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="text-sm text-gray-600 font-medium">Chat</p>
            <p className="text-xs text-gray-500">Ask our AI assistant</p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-8">
          You can update your dietary preferences anytime in your profile
        </p>
      </div>
    </div>
  );
}
