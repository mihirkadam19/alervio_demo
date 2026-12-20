// Core types for Alervio v2 - Based on updated PRD

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface AllergenProfile {
  id: string;
  name: string;
  category: 'allergy' | 'intolerance' | 'lifestyle';
  severity?: 'mild' | 'moderate' | 'severe';
}

export interface DietaryLifestyle {
  id: string;
  name: string;
  description: string;
}

export interface HealthCondition {
  id: string;
  name: string; // e.g. "Type 2 diabetes"
  notes?: string; // e.g. "limit carbs to 45g per meal"
}

export interface UserProfile {
  userId: string;
  allergens: AllergenProfile[];
  dietaryLifestyles: DietaryLifestyle[];
  healthConditions?: HealthCondition[];
  alervioId?: string;
  isComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  distance: number; // in miles
  address: string;
  isPartner: boolean;
  safetyFit: 'safe' | 'avoid' | 'danger';
  imageUrl?: string;
  phone?: string;
  website?: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  safetyLevel: 'safe' | 'avoid' | 'danger';
  rationale: string;
  ingredients?: string[];
  allergenWarnings: string[];
  crossContactNotes?: string[];
}

export interface ScanResult {
  id: string;
  uploadedAt: Date;
  confidence: number;
  items: {
    safe: MenuItem[];
    avoid: MenuItem[];
    danger: MenuItem[];
  };
  source: 'camera' | 'file' | 'qr';
}

export interface Feedback {
  id: string;
  userId: string;
  targetType: 'restaurant' | 'menuItem' | 'scanResult';
  targetId: string;
  rating: 'like' | 'dislike';
  comment?: string;
  issueType?: 'accuracy' | 'missing_info' | 'wrong_classification' | 'other';
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  restaurants?: RestaurantData[];
}

export interface RestaurantData {
  name: string;
  address: string;
  rating: number;
  reviews: number;
  openNow: string;
  location: string;
  imageSrc: string;
  placeId: string;
}

// UI State types
export interface AppState {
  currentSection: 'discover' | 'scan' | 'chat';
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
}

// Form types
export interface LoginForm {
  email: string;
  password: string;
}

export interface SignupForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface ProfileForm {
  allergens: string[];
  dietaryLifestyles: string[];
}
