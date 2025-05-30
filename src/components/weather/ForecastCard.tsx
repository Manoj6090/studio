
'use client';

import type { ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import Image from 'next/image';
import { Wind, Droplets, CloudRain } from 'lucide-react'; // Import specific icons if needed

interface ForecastCardProps {
  dayForecast: ForecastDay;
}

export function ForecastCard({ dayForecast }: ForecastCardProps) {
  return (
    <div className="flip-card w-40 h-64 flex-shrink-0">
      <div className="flip-card-inner">
        {/* Front of the Card */}
        <div className="flip-card-front bg-card/80 backdrop-blur-sm flex flex-col">
          <div className="p-3 flex-shrink-0 flex flex-col items-center text-center">
            <WeatherIconPicker iconName={dayForecast.icon} className="w-10 h-10 text-primary" />
            <p className="text-2xl font-bold mt-1 text-card-foreground">
              {dayForecast.maxTemp}°
              <span className="text-base font-normal text-muted-foreground">/{dayForecast.minTemp}°</span>
            </p>
            <p className="text-xs text-muted-foreground capitalize">{dayForecast.conditionText}</p>
          </div>
          <div className="flex-grow relative w-full min-h-[80px]"> {/* Ensure image has space */}
            <Image
              src={dayForecast.landscapeUrl}
              alt={`${dayForecast.conditionText} landscape`}
              layout="fill"
              objectFit="cover"
              data-ai-hint={dayForecast.dataAiHint}
              className="opacity-80 group-hover:opacity-100 transition-opacity duration-300"
            />
          </div>
          <div className="p-2 flex-shrink-0 bg-accent/90 text-accent-foreground rounded-b-lg">
            <p className="text-sm font-medium w-full text-center">{dayForecast.day}</p>
          </div>
        </div>

        {/* Back of the Card */}
        <div className="flip-card-back bg-card/80 backdrop-blur-sm flex flex-col justify-between p-4">
          <h3 className="text-lg font-semibold text-card-foreground mb-2">{dayForecast.day}</h3>
          <div className="space-y-2 text-sm text-left w-full">
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <Droplets className="w-4 h-4 mr-2 text-primary" /> Humidity:
              </span>
              <span>{dayForecast.humidity}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <Wind className="w-4 h-4 mr-2 text-primary" /> Wind:
              </span>
              <span>{dayForecast.wind} km/h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                 <WeatherIconPicker iconName="CloudRain" className="w-4 h-4 mr-2 text-primary" /> Rain: 
              </span>
              <span>{dayForecast.rainChance}%</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-3 capitalize text-center">{dayForecast.conditionText}</p>
        </div>
      </div>
    </div>
  );
}
