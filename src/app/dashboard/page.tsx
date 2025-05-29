
'use client';

import { useState, useEffect, useCallback } from 'react';
import { CurrentWeatherCard } from '@/components/weather/CurrentWeatherCard';
import { AiSummary } from '@/components/weather/AiSummary';
import { ForecastList } from '@/components/weather/ForecastList';
import WeatherBackground from '@/components/weather/WeatherBackground';
import { mockCurrentWeather, mockForecast, type CurrentWeather, type ForecastDay } from '@/lib/weather-utils';
import { fetchCurrentWeather, fetchForecast } from '@/services/weather-service';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';


export default function DashboardPage() {
  const [location, setLocation] = useState<string>("London, UK"); // Default location
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeatherData = useCallback(async (loc: string) => {
    setLoading(true);
    setError(null);
    setCurrentWeather(null);
    setForecast([]);

    const apiKey = process.env.NEXT_PUBLIC_OPENWEATHERMAP_API_KEY;
    // Note: Accessing process.env directly like this won't work on the client for keys not prefixed with NEXT_PUBLIC_
    // The API key should be handled by the server-side service or an API route if not using NEXT_PUBLIC_ prefix.
    // For this client-side fetch approach, we'd ideally use an API route to hide the key.
    // However, the service `weather-service.ts` is marked 'use server', so it will use the server-side env var.

    try {
      const current = await fetchCurrentWeather(loc);
      const forecastData = await fetchForecast(loc);

      if (current) {
        setCurrentWeather(current);
      } else {
        setError(`Could not fetch current weather for ${loc}.`);
        setCurrentWeather(mockCurrentWeather); // Fallback to mock
      }

      if (forecastData && forecastData.length > 0) {
        setForecast(forecastData);
      } else {
        // Don't set error if current weather succeeded but forecast failed, just use mock
        if (!current) setError(prev => prev ? `${prev} Also, c` : `C` + `ould not fetch forecast for ${loc}.`);
        setForecast(mockForecast); // Fallback to mock
      }

    } catch (err) {
      console.error("Error fetching weather data:", err);
      setError("Failed to fetch weather data. Displaying sample data.");
      setCurrentWeather(mockCurrentWeather); // Fallback to mock
      setForecast(mockForecast); // Fallback to mock
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (location) {
      fetchWeatherData(location);
    }
  }, [location, fetchWeatherData]);

  // The SearchOverlay will call this function to update the location
  // This function will be passed as a prop to AppHeader, then to SearchOverlay
  // For now, we'll assume AppHeader is updated to accept and pass onSearchLocation
  // and SearchOverlay is updated to call it.
  // Let's keep AppHeader modification for a follow-up if needed.
  // For now, we'll manage location state here and pass it down.
  // `handleSearch` in `SearchOverlay` should be updated to call `onSearchLocation(newLocation)`.
  // And `AppHeader` would need to pass `onSearchLocation` to `SearchOverlay`.
  // For this iteration, we are focused on getting data for the default location.
  // The search functionality requires prop drilling or a state management solution.

  const effectiveCurrentWeather = currentWeather || mockCurrentWeather;
  const effectiveForecast = forecast.length > 0 ? forecast : mockForecast;
  const backgroundCondition = effectiveCurrentWeather.condition || "clear";


  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-lg text-foreground">Fetching latest weather data...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen">
      <WeatherBackground condition={backgroundCondition} />
      <div className="container mx-auto px-4 py-8 relative z-10 space-y-8">
        {error && (
           <Card className="bg-destructive/10 border-destructive text-destructive-foreground">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Weather Data Error
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>{error}</p>
              <p className="text-sm mt-1">Displaying sample data as a fallback.</p>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="md:col-span-1">
            {effectiveCurrentWeather && <CurrentWeatherCard weather={effectiveCurrentWeather} />}
          </div>
          <div className="md:col-span-2">
            {effectiveCurrentWeather && effectiveForecast && (
              <AiSummary currentWeather={effectiveCurrentWeather} forecast={effectiveForecast} />
            )}
          </div>
        </div>
        {effectiveForecast && <ForecastList forecasts={effectiveForecast} />}
      </div>
    </div>
  );
}
