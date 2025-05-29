
'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CurrentWeatherCard } from '@/components/weather/CurrentWeatherCard';
import { AiSummary } from '@/components/weather/AiSummary';
import { ForecastList } from '@/components/weather/ForecastList';
import WeatherBackground from '@/components/weather/WeatherBackground';
import { mockCurrentWeather, mockForecast, type CurrentWeather, type ForecastDay } from '@/lib/weather-utils';
import { fetchCurrentWeather, fetchForecast } from '@/services/weather-service';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Wrapper component to handle useSearchParams, as DashboardPage itself cannot be in Suspense directly
function DashboardPageContent() {
  const searchParams = useSearchParams();
  const queryLocation = searchParams.get('location');

  const [currentLocation, setCurrentLocation] = useState<string>(queryLocation || "London, UK");
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Update currentLocation when queryLocation changes
  useEffect(() => {
    const newLocation = queryLocation || "London, UK";
    if (newLocation !== currentLocation) {
      setCurrentLocation(newLocation);
    }
  }, [queryLocation, currentLocation]);

  const fetchWeatherData = useCallback(async (loc: string) => {
    if (!loc) return; // Don't fetch if location is empty

    console.log(`Fetching weather data for: ${loc}`);
    setLoading(true);
    setError(null);
    // Optimistically clear old data or show stale data until new arrives
    // setCurrentWeather(null); 
    // setForecast([]);

    try {
      const [current, forecastData] = await Promise.all([
        fetchCurrentWeather(loc),
        fetchForecast(loc)
      ]);

      if (current) {
        setCurrentWeather(current);
      } else {
        setError(prev => prev ? `${prev} Could not fetch current weather.` : `Could not fetch current weather for ${loc}.`);
        setCurrentWeather(mockCurrentWeather); // Fallback to mock
      }

      if (forecastData && forecastData.length > 0) {
        setForecast(forecastData);
      } else {
        setError(prev => prev ? `${prev} Could not fetch forecast.` : `Could not fetch forecast for ${loc}.`);
        setForecast(mockForecast); // Fallback to mock
      }

      if (!current && (!forecastData || forecastData.length === 0)) {
         setError(`Failed to fetch any weather data for ${loc}. Displaying sample data.`);
      }

    } catch (err) {
      console.error("Error fetching weather data:", err);
      setError(`Failed to fetch weather data for ${loc}. Displaying sample data.`);
      setCurrentWeather(mockCurrentWeather);
      setForecast(mockForecast);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeatherData(currentLocation);
  }, [currentLocation, fetchWeatherData]);

  const effectiveCurrentWeather = currentWeather || mockCurrentWeather;
  const effectiveForecast = forecast.length > 0 ? forecast : mockForecast;
  // Use condition from actual fetched data if available, otherwise from mock
  const backgroundCondition = (currentWeather?.condition || mockCurrentWeather.condition || "clear").toLowerCase();


  if (loading && !currentWeather && forecast.length === 0) { // Only show full page loader on initial load or if data is truly empty
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-lg text-foreground">Fetching latest weather data for {currentLocation}...</p>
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
        
        {/* Show loader inline if refreshing data */}
        {loading && (currentWeather || forecast.length > 0) && (
          <div className="flex items-center justify-center p-4 my-4 bg-card/50 rounded-lg shadow">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2 text-foreground">Refreshing weather data for {currentLocation}...</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="md:col-span-1">
            {effectiveCurrentWeather && <CurrentWeatherCard weather={effectiveCurrentWeather} />}
          </div>
          <div className="md:col-span-2">
            {effectiveCurrentWeather && effectiveForecast.length > 0 && (
              <AiSummary currentWeather={effectiveCurrentWeather} forecast={effectiveForecast} />
            )}
          </div>
        </div>
        {effectiveForecast.length > 0 && <ForecastList forecasts={effectiveForecast} />}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  // Suspense boundary is needed because DashboardPageContent uses useSearchParams
  return (
    <Suspense fallback={
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-lg text-foreground">Loading dashboard...</p>
      </div>
    }>
      <DashboardPageContent />
    </Suspense>
  );
}
