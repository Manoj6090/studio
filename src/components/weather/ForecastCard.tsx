'use client';

import { useState } from 'react';
import type { ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import { Card, CardContent } from '@/components/ui/card'; // Re-using Card for styling consistency on front/back

interface ForecastCardProps {
  dayForecast: ForecastDay;
}

export function ForecastCard({ dayForecast }: ForecastCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="flip-card w-32 h-48 flex-shrink-0 cursor-pointer" 
      onClick={() => setIsFlipped(!isFlipped)}
      onTouchStart={() => setIsFlipped(!isFlipped)} // Basic touch support
    >
      <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
        <div className="flip-card-front">
          <h3 className="text-lg font-semibold">{dayForecast.day}</h3>
          <WeatherIconPicker iconName={dayForecast.icon} className="w-12 h-12 my-2 text-primary" />
          <p className="text-sm">
            {dayForecast.maxTemp}° / {dayForecast.minTemp}°C
          </p>
        </div>
        <div className="flip-card-back text-xs">
          <h4 className="font-semibold mb-1">{dayForecast.day} Details</h4>
          <p><WeatherIconPicker iconName="wind" className="w-3 h-3 inline mr-1" /> Wind: {dayForecast.wind} km/h</p>
          <p><WeatherIconPicker iconName="umbrella" className="w-3 h-3 inline mr-1" /> Rain: {dayForecast.rainChance}%</p>
          <p><WeatherIconPicker iconName="humidity" className="w-3 h-3 inline mr-1" /> Humidity: {dayForecast.humidity}%</p>
        </div>
      </div>
    </div>
  );
}
