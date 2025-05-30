
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { CurrentWeather } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
}

export function CurrentWeatherCard({ weather }: CurrentWeatherCardProps) {
  return (
    <Card className="w-full max-w-md shadow-lg backdrop-blur-sm bg-card/80 transform transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">{weather.location}</CardTitle>
            <CardDescription className="text-sm">{weather.description}</CardDescription>
          </div>
          <WeatherIconPicker iconName={weather.icon} className="w-16 h-16 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-6xl font-bold text-foreground mb-4">{weather.temperature}°C</div>
        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex justify-between">
            <span>Feels like</span>
            <span>{weather.feelsLike}°C</span>
          </div>
          <div className="flex justify-between">
            <WeatherIconPicker iconName="wind" className="w-4 h-4 inline mr-1" /> Wind
            <span>{weather.windSpeed} km/h</span>
          </div>
          <div className="flex justify-between">
            <WeatherIconPicker iconName="humidity" className="w-4 h-4 inline mr-1" /> Humidity
            <span>{weather.humidity}%</span>
          </div>
          <div className="flex justify-between">
            <WeatherIconPicker iconName="umbrella" className="w-4 h-4 inline mr-1" /> Rain Chance
            <span>{weather.rainChance}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
