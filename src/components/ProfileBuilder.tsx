'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ProfileForm } from '@/types';
import { allergenOptions, dietaryLifestyleOptions, getAllergensByCategory } from '@/data/profileOptions';

interface ProfileBuilderProps {
  onSubmit: (data: ProfileForm) => void;
  onSkip?: () => void;
  userName: string;
  isLoading?: boolean;
}

export function ProfileBuilder({ onSubmit, onSkip, userName, isLoading = false }: ProfileBuilderProps) {
  const [formData, setFormData] = useState<ProfileForm>({
    allergens: [],
    dietaryLifestyles: []
  });

  const [currentStep, setCurrentStep] = useState<'allergens' | 'lifestyles' | 'review'>('allergens');

  const handleAllergenToggle = (allergenId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      allergens: checked 
        ? [...prev.allergens, allergenId]
        : prev.allergens.filter(id => id !== allergenId)
    }));
  };

  const handleLifestyleToggle = (lifestyleId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      dietaryLifestyles: checked 
        ? [...prev.dietaryLifestyles, lifestyleId]
        : prev.dietaryLifestyles.filter(id => id !== lifestyleId)
    }));
  };

  const getSelectedAllergenNames = () => {
    return allergenOptions
      .filter(allergen => formData.allergens.includes(allergen.id))
      .map(allergen => allergen.name);
  };

  const getSelectedLifestyleNames = () => {
    return dietaryLifestyleOptions
      .filter(lifestyle => formData.dietaryLifestyles.includes(lifestyle.id))
      .map(lifestyle => lifestyle.name);
  };

  const handleNext = () => {
    if (currentStep === 'allergens') {
      setCurrentStep('lifestyles');
    } else if (currentStep === 'lifestyles') {
      setCurrentStep('review');
    }
  };

  const handleBack = () => {
    if (currentStep === 'lifestyles') {
      setCurrentStep('allergens');
    } else if (currentStep === 'review') {
      setCurrentStep('lifestyles');
    }
  };

  const handleSubmit = () => {
    onSubmit(formData);
  };

  const canProceed = () => {
    if (currentStep === 'allergens' || currentStep === 'lifestyles') {
      return true; // Allow proceeding even with no selections
    }
    return formData.allergens.length > 0 || formData.dietaryLifestyles.length > 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-alervio-primary rounded-xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-white font-bold">A</span>
          </div>
          <h1 className="text-2xl font-bold text-alervio-primary">Welcome, {userName}!</h1>
          <p className="text-gray-600 mt-2">Let's set up your dietary profile to find safe restaurants</p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`w-3 h-3 rounded-full ${currentStep === 'allergens' ? 'bg-alervio-primary' : 'bg-gray-300'}`}></div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`w-3 h-3 rounded-full ${currentStep === 'lifestyles' ? 'bg-alervio-primary' : currentStep === 'review' ? 'bg-alervio-primary' : 'bg-gray-300'}`}></div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`w-3 h-3 rounded-full ${currentStep === 'review' ? 'bg-alervio-primary' : 'bg-gray-300'}`}></div>
          </div>
        </div>

        {/* Step Content */}
        <Card className="bg-white shadow-lg border-0">
          {currentStep === 'allergens' && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </span>
                  Food Allergies & Intolerances
                </CardTitle>
                <CardDescription>
                  Select any allergies or intolerances you have. We'll help you avoid these ingredients.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Major Allergens */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Major Allergens (FDA Big 9)</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {getAllergensByCategory('allergy').slice(0, 9).map((allergen) => (
                      <div key={allergen.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={allergen.id}
                          checked={formData.allergens.includes(allergen.id)}
                          onCheckedChange={(checked) => handleAllergenToggle(allergen.id, checked as boolean)}
                        />
                        <label 
                          htmlFor={allergen.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {allergen.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Intolerances */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Common Intolerances</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {getAllergensByCategory('intolerance').map((allergen) => (
                      <div key={allergen.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={allergen.id}
                          checked={formData.allergens.includes(allergen.id)}
                          onCheckedChange={(checked) => handleAllergenToggle(allergen.id, checked as boolean)}
                        />
                        <label 
                          htmlFor={allergen.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          {allergen.name}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {currentStep === 'lifestyles' && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </span>
                  Dietary Lifestyles
                </CardTitle>
                <CardDescription>
                  Select any dietary preferences or lifestyles you follow.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dietaryLifestyleOptions.map((lifestyle) => (
                    <div key={lifestyle.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id={lifestyle.id}
                          checked={formData.dietaryLifestyles.includes(lifestyle.id)}
                          onCheckedChange={(checked) => handleLifestyleToggle(lifestyle.id, checked as boolean)}
                          className="mt-1"
                        />
                        <div className="flex-1">
                          <label 
                            htmlFor={lifestyle.id}
                            className="font-medium text-sm cursor-pointer"
                          >
                            {lifestyle.name}
                          </label>
                          <p className="text-xs text-gray-600 mt-1">{lifestyle.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </>
          )}

          {currentStep === 'review' && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <span className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  Review Your Profile
                </CardTitle>
                <CardDescription>
                  Review your dietary preferences. You can change these anytime in your profile.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Selected Allergens */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Food Allergies & Intolerances</h3>
                  {formData.allergens.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {getSelectedAllergenNames().map((name) => (
                        <span key={name} className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No allergies or intolerances selected</p>
                  )}
                </div>

                {/* Selected Lifestyles */}
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Dietary Lifestyles</h3>
                  {formData.dietaryLifestyles.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {getSelectedLifestyleNames().map((name) => (
                        <span key={name} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                          {name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">No dietary lifestyles selected</p>
                  )}
                </div>

                {/* Next Steps */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• We'll generate your unique Alervio ID</li>
                    <li>• Restaurants recommendations will be personalized for you</li>
                    <li>• Menu scans will highlight safe vs. unsafe dishes</li>
                    <li>• You can update your preferences anytime</li>
                  </ul>
                </div>
              </CardContent>
            </>
          )}
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <div>
            {currentStep !== 'allergens' && (
              <Button variant="outline" onClick={handleBack} disabled={isLoading}>
                Back
              </Button>
            )}
          </div>
          
          <div className="flex gap-3">
            {onSkip && currentStep === 'allergens' && (
              <Button variant="ghost" onClick={onSkip} disabled={isLoading}>
                Skip for now
              </Button>
            )}
            
            {currentStep !== 'review' ? (
              <Button 
                onClick={handleNext} 
                className="bg-alervio-primary hover:bg-alervio-primary/90"
                disabled={isLoading}
              >
                Continue
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                className="bg-alervio-primary hover:bg-alervio-primary/90"
                disabled={isLoading || !canProceed()}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Profile...
                  </>
                ) : (
                  'Complete Profile & Generate ID'
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
