
'use client';

import type { ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

interface ForecastCardProps {
  dayForecast: ForecastDay;
}

export function ForecastCard({ dayForecast }: ForecastCardProps) {
  return (
    <Card className="w-40 h-64 flex flex-col flex-shrink-0 shadow-md overflow-hidden bg-card/80 backdrop-blur-sm">
      <CardHeader className="p-3 flex-shrink-0">
        <div className="flex flex-col items-center text-center">
          <WeatherIconPicker iconName={dayForecast.icon} className="w-10 h-10 text-primary" />
          <p className="text-2xl font-bold mt-1 text-card-foreground">
            {dayForecast.maxTemp}°
            <span className="text-base font-normal text-muted-foreground">/{dayForecast.minTemp}°</span>
          </p>
          <p className="text-xs text-muted-foreground capitalize">{dayForecast.conditionText}</p>
        </div>
      </CardHeader>
      <div className="flex-grow relative w-full">
        <Image
          src={dayForecast.landscapeUrl}
          alt={`${dayForecast.conditionText} landscape`}
          layout="fill"
          objectFit="cover"
          data-ai-hint={dayForecast.dataAiHint}
          className="opacity-80 group-hover:opacity-100 transition-opacity duration-300"
        />
      </div>
      <CardFooter className="p-2 flex-shrink-0 bg-accent/90 text-accent-foreground rounded-b-lg">
        <p className="text-sm font-medium w-full text-center">{dayForecast.day}</p>
      </CardFooter>
    </Card>
  );
}
