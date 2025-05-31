
'use client';

import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import type { ForecastDay } from '@/lib/weather-utils';
import { ForecastCard } from './ForecastCard';

interface ForecastListProps {
  forecasts: ForecastDay[];
}

export function ForecastList({ forecasts }: ForecastListProps) {
  return (
    <div className="w-full py-4">
      <h2 className="text-2xl font-semibold mb-4 px-4 md:px-0">Daily Forecast</h2>
      <ScrollArea className="w-full whitespace-nowrap rounded-md">
        <div className="flex w-max space-x-4 p-4">
          {forecasts.map((forecast, index) => (
            <ForecastCard key={index} dayForecast={forecast} />
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
