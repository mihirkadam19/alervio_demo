import { AllergenProfile, DietaryLifestyle, User, UserProfile } from '@/types';
import { allergenOptions, dietaryLifestyleOptions } from './profileOptions';

// Demo data for presentations and local testing. The person is fictional.

const allergen = (id: string, severity: AllergenProfile['severity']): AllergenProfile => {
  const option = allergenOptions.find(a => a.id === id);
  if (!option) throw new Error(`Unknown allergen id: ${id}`);
  return { ...option, severity };
};

const lifestyle = (id: string): DietaryLifestyle => {
  const option = dietaryLifestyleOptions.find(l => l.id === id);
  if (!option) throw new Error(`Unknown dietary lifestyle id: ${id}`);
  return { ...option };
};

export const DEMO_USER: User = {
  id: 'user-demo-001',
  email: 'sarah.chen@example.com',
  name: 'Sarah Chen',
  createdAt: new Date('2025-09-14T10:30:00Z'),
};

export const DEMO_PROFILE: UserProfile = {
  userId: DEMO_USER.id,
  allergens: [
    allergen('peanuts', 'severe'),   // carries an EpiPen
    allergen('tree-nuts', 'severe'),
    allergen('sesame', 'moderate'),
    allergen('lactose', 'mild'),     // intolerance: small amounts OK
  ],
  dietaryLifestyles: [lifestyle('pescatarian')],
  healthConditions: [
    { id: 'type-2-diabetes', name: 'Type 2 diabetes', notes: 'watches carbs and added sugar' },
    { id: 'hypertension', name: 'High blood pressure', notes: 'limits sodium' },
  ],
  alervioId: 'ALV-7KQ-M3XP-2N8D',
  isComplete: true,
  createdAt: new Date('2025-09-14T10:35:00Z'),
  updatedAt: new Date('2025-11-02T18:12:00Z'),
};
