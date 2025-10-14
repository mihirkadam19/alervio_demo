import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MapPin, Globe, Clock, ThumbsUp, ThumbsDown } from "lucide-react";
import { RestaurantData } from "@/types";

interface RestaurantCardProps {
  name: string;
  address: string;
  rating: number;
  reviews: number;
  openNow: string;
  location: string;
  imageSrc: string;
}

export function RestaurantCard({
  name,
  address,
  rating,
  reviews,
  openNow,
  location,
  imageSrc,
}: RestaurantCardProps) {
  return (
    <Card className="w-120 rounded-2xl shadow-lg overflow-hidden">
      {/* Image */}
      <div className="relative h-40 w-full bg-gray-100 overflow-hidden">
        <img
          src={imageSrc}
          alt={name + " Restaurant"}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            const t = e.currentTarget;
            t.onerror = null;
            t.src =
              "https://via.placeholder.com/600x240?text=No+image+available";
          }}
        />
      </div>

      <CardContent className="p-4 space-y-2">
        {/* Name & Rating */}
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{name}</h2>
          <div className="flex items-center text-sm text-gray-600">
            <Star className="w-4 h-4 text-blue-500 mr-1" />
            <span className="font-medium">{rating.toFixed(1)}</span>
            <span className="ml-1 text-gray-400">({reviews})</span>
          </div>
        </div>

        {/* Address */}
        <p className="text-sm text-gray-700">{address}</p>

        {/* Extra Info */}
        <div className="text-sm space-y-1 text-gray-600">
          <p className="flex items-center">
            <Clock className="w-4 h-4 mr-1 text-green-600" /> {openNow}
          </p>
          <p className="flex items-center">
            <MapPin className="w-4 h-4 mr-1" /> {location}
          </p>
          <a href="#" className="hover:underline flex items-center text-blue-600">
            <Globe className="w-4 h-4 mr-1" /> Website
          </a>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RestaurantContainer({ restaurants }: { restaurants: RestaurantData[] }) {
  console.log('RestaurantContainer received:', restaurants);
  if (!restaurants || restaurants.length === 0) {
    console.log('No restaurants to display');
    return null;
  }

  // State to track feedback for each restaurant
  const [feedback, setFeedback] = useState<Record<string, 'up' | 'down' | null>>({});

  const handleFeedback = (restaurantId: string, type: 'up' | 'down') => {
    setFeedback(prev => ({
      ...prev,
      [restaurantId]: prev[restaurantId] === type ? null : type
    }));
  };

  return (
    <div className="space-y-4 mt-4">
      <h3 className="text-lg font-semibold text-gray-800">Restaurant Recommendations</h3>
      <div className="grid grid-cols-1 gap-4">
        {restaurants.map((restaurant, index) => {
          const restaurantId = restaurant.placeId || `restaurant-${index}`;
          const currentFeedback = feedback[restaurantId];
          
          return (
            <div className="flex flex-row items-center" key={restaurantId}>
              <RestaurantCard
                name={restaurant.name}
                address={restaurant.address}
                rating={restaurant.rating}
                reviews={restaurant.reviews}
                openNow={restaurant.openNow}
                location={restaurant.location}
                imageSrc={restaurant.imageSrc}
              />
              <div className="flex items-center ml-4 space-x-2">
                <button
                  onClick={() => handleFeedback(restaurantId, 'up')}
                  className={`p-2 rounded-full transition-colors ${
                    currentFeedback === 'up' 
                      ? 'bg-green-100 text-green-600' 
                      : 'text-gray-400 hover:text-green-600 hover:bg-gray-100'
                  }`}
                >
                  <ThumbsUp className="w-5 h-5" />
                </button>
                <button
                  onClick={() => handleFeedback(restaurantId, 'down')}
                  className={`p-2 rounded-full transition-colors ${
                    currentFeedback === 'down' 
                      ? 'bg-red-100 text-red-600' 
                      : 'text-gray-400 hover:text-red-600 hover:bg-gray-100'
                  }`}
                >
                  <ThumbsDown className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
