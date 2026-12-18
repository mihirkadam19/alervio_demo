'use client';

import { useState } from 'react';
import { EntryScreen } from './EntryScreen';
import { LoginForm } from './LoginForm';
import { SignupForm } from './SignupForm';
import { ProfileBuilder } from './ProfileBuilder';
import { AlervioIdSuccess } from './AlervioIdSuccess';
import ChatBot from './chatbot/ChatContainer';
import { DEMO_USER, DEMO_PROFILE } from '@/data/demoProfile';
import { User, LoginForm as LoginFormType, SignupForm as SignupFormType, ProfileForm, UserProfile } from '@/types';

type AppFlow = 'entry' | 'login' | 'signup' | 'profile' | 'success' | 'main' | 'chat';

export function App() {
  const [currentFlow, setCurrentFlow] = useState<AppFlow>('entry');
  const [isLoading, setIsLoading] = useState(false);
  // Seeded with demo data; login/signup and the profile builder overwrite these.
  const [user, setUser] = useState<User | null>(DEMO_USER);
  const [profile, setProfile] = useState<UserProfile | null>(DEMO_PROFILE);

  // Mock authentication functions
  const handleLogin = async (data: LoginFormType) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock successful login
    const mockUser: User = {
      id: 'user-123',
      email: data.email,
      name: 'John Doe', // In real app, this would come from the API
      createdAt: new Date()
    };
    
    setUser(mockUser);
    setIsLoading(false);
    
    // Check if user has a profile (in real app, fetch from API)
    // For demo, assume new users need to create profile
    setCurrentFlow('profile');
  };

  const handleSignup = async (data: Omit<SignupFormType, 'confirmPassword'>) => {
    setIsLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock successful signup
    const mockUser: User = {
      id: 'user-' + Date.now(),
      email: data.email,
      name: data.name,
      createdAt: new Date()
    };
    
    setUser(mockUser);
    setIsLoading(false);
    setCurrentFlow('profile');
  };

  const generateAlervioId = (): string => {
    // Generate a mock Alervio ID
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const segments = [
      Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''),
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''),
      Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''),
    ];
    return `ALV-${segments.join('-')}`;
  };

  const handleProfileSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    
    // Simulate API call to create profile
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const mockProfile: UserProfile = {
      userId: user!.id,
      allergens: data.allergens.map(id => ({ 
        id, 
        name: id, // In real app, would map from allergen options
        category: 'allergy' as const,
        severity: 'moderate' as const
      })),
      dietaryLifestyles: data.dietaryLifestyles.map(id => ({
        id,
        name: id, // In real app, would map from lifestyle options
        description: ''
      })),
      alervioId: generateAlervioId(),
      isComplete: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setProfile(mockProfile);
    setIsLoading(false);
    setCurrentFlow('success');
  };

  const handleContinueToApp = () => {
    setCurrentFlow('main');
  };

  const handleSkipProfile = () => {
    // Create minimal profile
    const mockProfile: UserProfile = {
      userId: user!.id,
      allergens: [],
      dietaryLifestyles: [],
      isComplete: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    setProfile(mockProfile);
    setCurrentFlow('main');
  };

  // Render current flow
  switch (currentFlow) {
    case 'entry':
      return (
        <EntryScreen 
          onLogin={() => setCurrentFlow('login')}
          onSignup={() => setCurrentFlow('signup')}
          onOpenChat={() => setCurrentFlow('chat')}
        />
      );

    case 'login':
      return (
        <LoginForm
          onSubmit={handleLogin}
          onBack={() => setCurrentFlow('entry')}
          onSwitchToSignup={() => setCurrentFlow('signup')}
          isLoading={isLoading}
        />
      );

    case 'signup':
      return (
        <SignupForm
          onSubmit={handleSignup}
          onBack={() => setCurrentFlow('entry')}
          onSwitchToLogin={() => setCurrentFlow('login')}
          isLoading={isLoading}
        />
      );

    case 'profile':
      return (
        <ProfileBuilder
          onSubmit={handleProfileSubmit}
          onSkip={handleSkipProfile}
          userName={user?.name || 'User'}
          isLoading={isLoading}
        />
      );

    case 'success':
      return (
        <AlervioIdSuccess
          alervioId={profile?.alervioId || 'ALV-XXXX-XXXX'}
          userName={user?.name || 'User'}
          onContinue={handleContinueToApp}
        />
      );

    case 'main':
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="text-center">
            <div className="w-16 h-16 bg-alervio-primary rounded-xl flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl text-white font-bold">A</span>
            </div>
            <h1 className="text-2xl font-bold text-alervio-primary mb-4">
              Welcome to Alervio, {user?.name}!
            </h1>
            <p className="text-gray-600 mb-6">
              Your entry flow is complete. The main app with Discover, Scan Menu, and Chat sections will be built next.
            </p>
            {profile?.alervioId && (
              <div className="bg-white rounded-lg p-4 max-w-sm mx-auto">
                <p className="text-sm text-gray-600 mb-2">Your Alervio ID:</p>
                <p className="font-mono font-bold text-alervio-primary">{profile.alervioId}</p>
              </div>
            )}
          </div>
        </div>
      );

    case 'chat':
      return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
          <ChatBot profile={profile} />
        </div>
      );

    default:
      return <div>Loading...</div>;
  }
}
