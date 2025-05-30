
'use client';

import type { ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import { Wind, Droplets, CloudRain } from 'lucide-react';

interface ForecastCardProps {
  dayForecast: ForecastDay;
}

const getCardStyle = (condition: string): string => {
  const cond = condition.toLowerCase();
  if (cond.includes('sun') || cond.includes('clear')) {
    return 'bg-yellow-400/20 backdrop-blur-sm border-yellow-500/50';
  }
  if (cond.includes('rain') || cond.includes('drizzle')) {
    return 'bg-blue-400/20 backdrop-blur-sm border-blue-500/50';
  }
  if (cond.includes('cloud')) {
    return 'bg-slate-400/20 backdrop-blur-sm border-slate-500/50';
  }
  if (cond.includes('snow')) {
    return 'bg-sky-300/20 backdrop-blur-sm border-sky-400/50';
  }
  if (cond.includes('thunder')) {
    return 'bg-purple-400/20 backdrop-blur-sm border-purple-500/50';
  }
  return 'bg-card/80 backdrop-blur-sm border-border'; // Default
};


export function ForecastCard({ dayForecast }: ForecastCardProps) {
  const cardStyle = getCardStyle(dayForecast.conditionText);

  return (
    <div className="flip-card w-40 h-64 flex-shrink-0 group">
      <div className="flip-card-inner">
        {/* Front of the Card */}
        <div className={`flip-card-front flex flex-col justify-between text-center p-3 ${cardStyle}`}>
          <div>
            <p className="text-md font-semibold text-card-foreground mb-1">{dayForecast.day}</p>
            <WeatherIconPicker iconName={dayForecast.icon} className="w-12 h-12 text-primary mx-auto mb-1" />
            <p className="text-2xl font-bold text-card-foreground">
              {dayForecast.maxTemp}°
              <span className="text-base font-normal text-muted-foreground">/{dayForecast.minTemp}°</span>
            </p>
          </div>
          <p className="text-xs text-muted-foreground capitalize mt-1 truncate">{dayForecast.conditionText}</p>
        </div>

        {/* Back of the Card */}
        <div className={`flip-card-back flex flex-col justify-between p-3 ${cardStyle}`}>
          <h3 className="text-md font-semibold text-card-foreground mb-2 text-center">{dayForecast.day} Details</h3>
          <div className="space-y-1.5 text-xs text-left w-full text-card-foreground">
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <Droplets className="w-3 h-3 mr-1.5 text-primary" /> Humidity:
              </span>
              <span>{dayForecast.humidity}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <Wind className="w-3 h-3 mr-1.5 text-primary" /> Wind:
              </span>
              <span>{dayForecast.wind} km/h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                 <WeatherIconPicker iconName="CloudRain" className="w-3 h-3 mr-1.5 text-primary" /> Rain: 
              </span>
              <span>{dayForecast.rainChance}%</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2 capitalize text-center">{dayForecast.conditionText}</p>
        </div>
      </div>
    </div>
  );
}
