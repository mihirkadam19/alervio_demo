import { AllergenProfile, DietaryLifestyle } from '@/types';

// Common allergens based on FDA's Big 9 + additional common ones
export const allergenOptions: AllergenProfile[] = [
  // Major Allergens (FDA Big 9)
  {
    id: 'milk',
    name: 'Milk/Dairy',
    category: 'allergy',
    severity: 'moderate'
  },
  {
    id: 'eggs',
    name: 'Eggs',
    category: 'allergy',
    severity: 'moderate'
  },
  {
    id: 'fish',
    name: 'Fish',
    category: 'allergy',
    severity: 'severe'
  },
  {
    id: 'shellfish',
    name: 'Shellfish',
    category: 'allergy',
    severity: 'severe'
  },
  {
    id: 'tree-nuts',
    name: 'Tree Nuts',
    category: 'allergy',
    severity: 'severe'
  },
  {
    id: 'peanuts',
    name: 'Peanuts',
    category: 'allergy',
    severity: 'severe'
  },
  {
    id: 'wheat',
    name: 'Wheat',
    category: 'allergy',
    severity: 'moderate'
  },
  {
    id: 'soybeans',
    name: 'Soy',
    category: 'allergy',
    severity: 'mild'
  },
  {
    id: 'sesame',
    name: 'Sesame',
    category: 'allergy',
    severity: 'moderate'
  },

  // Common Intolerances
  {
    id: 'gluten',
    name: 'Gluten',
    category: 'intolerance',
    severity: 'severe'
  },
  {
    id: 'lactose',
    name: 'Lactose',
    category: 'intolerance',
    severity: 'moderate'
  },
  {
    id: 'fructose',
    name: 'Fructose',
    category: 'intolerance',
    severity: 'mild'
  },

  // Additional Common Allergens
  {
    id: 'sulfites',
    name: 'Sulfites',
    category: 'allergy',
    severity: 'moderate'
  },
  {
    id: 'msg',
    name: 'MSG',
    category: 'intolerance',
    severity: 'mild'
  },
  {
    id: 'nightshades',
    name: 'Nightshades',
    category: 'intolerance',
    severity: 'mild'
  }
];

// Dietary lifestyle options
export const dietaryLifestyleOptions: DietaryLifestyle[] = [
  {
    id: 'vegetarian',
    name: 'Vegetarian',
    description: 'No meat, poultry, or fish'
  },
  {
    id: 'vegan',
    name: 'Vegan',
    description: 'No animal products'
  },
  {
    id: 'pescatarian',
    name: 'Pescatarian',
    description: 'Vegetarian + fish/seafood'
  },
  {
    id: 'keto',
    name: 'Ketogenic',
    description: 'Very low carb, high fat'
  },
  {
    id: 'paleo',
    name: 'Paleo',
    description: 'Whole foods, no grains/legumes'
  },
  {
    id: 'mediterranean',
    name: 'Mediterranean',
    description: 'Fish, olive oil, vegetables'
  },
  {
    id: 'kosher',
    name: 'Kosher',
    description: 'Jewish dietary laws'
  },
  {
    id: 'halal',
    name: 'Halal',
    description: 'Islamic dietary laws'
  },
  {
    id: 'low-sodium',
    name: 'Low Sodium',
    description: 'Reduced salt intake'
  },
  {
    id: 'diabetic',
    name: 'Diabetic-Friendly',
    description: 'Low sugar, controlled carbs'
  },
  {
    id: 'whole30',
    name: 'Whole30',
    description: '30-day elimination diet'
  },
  {
    id: 'raw',
    name: 'Raw Food',
    description: 'Uncooked, unprocessed foods'
  }
];

// Helper functions
export const getAllergensByCategory = (category: AllergenProfile['category']) => {
  return allergenOptions.filter(allergen => allergen.category === category);
};

export const getMajorAllergens = () => {
  return allergenOptions.filter(allergen => 
    ['milk', 'eggs', 'fish', 'shellfish', 'tree-nuts', 'peanuts', 'wheat', 'soybeans', 'sesame'].includes(allergen.id)
  );
};

export const getCommonLifestyles = () => {
  return dietaryLifestyleOptions.filter(lifestyle => 
    ['vegetarian', 'vegan', 'keto', 'kosher', 'halal'].includes(lifestyle.id)
  );
};
