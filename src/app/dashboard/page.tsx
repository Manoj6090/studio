
'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { CurrentWeatherCard } from '@/components/weather/CurrentWeatherCard';
import { AiSummary } from '@/components/weather/AiSummary';
import { ForecastList } from '@/components/weather/ForecastList';
import WeatherBackground from '@/components/weather/WeatherBackground';
import { mockCurrentWeather, mockForecast, type CurrentWeather, type ForecastDay } from '@/lib/weather-utils';
import { fetchCurrentWeather, fetchForecast } from '@/services/weather-service';
import { Loader2, AlertTriangle, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

// Wrapper component to handle useSearchParams, as DashboardPage itself cannot be in Suspense directly
function DashboardPageContent() {
  const searchParams = useSearchParams();
  const queryLocation = searchParams.get('location');

  const [currentLocation, setCurrentLocation] = useState<string>(queryLocation || "Delhi, India");
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const newLocation = queryLocation || "Delhi, India";
    // Only update if queryLocation actually changed and is different from current
    if (queryLocation && newLocation !== currentLocation) {
      setCurrentLocation(newLocation);
    } else if (!queryLocation && currentLocation !== "Delhi, India") {
      // Handle case where query param is removed, reset to default
      setCurrentLocation("Delhi, India");
    }
  }, [queryLocation, currentLocation]);

  const fetchWeatherData = useCallback(async (loc: string) => {
    if (!loc) return;

    console.log(`[${new Date().toLocaleTimeString()}] Attempting to fetch weather data for: ${loc}`);
    setLoading(true);
    setError(null); 

    try {
      const [current, forecastData] = await Promise.all([
        fetchCurrentWeather(loc),
        fetchForecast(loc)
      ]);

      let currentErrorMessage: string | null = null;
      let forecastErrorMessage: string | null = null;

      if (current) {
        setCurrentWeather(current);
        console.log(`[${new Date().toLocaleTimeString()}] Successfully fetched current weather for ${loc}.`);
      } else {
        currentErrorMessage = `Could not fetch current weather for ${loc}.`;
        setCurrentWeather(mockCurrentWeather); 
        console.warn(`[${new Date().toLocaleTimeString()}] Failed to fetch current weather for ${loc}. Using mock data.`);
      }

      if (forecastData && forecastData.length > 0) {
        setForecast(forecastData);
        console.log(`[${new Date().toLocaleTimeString()}] Successfully fetched ${forecastData.length} forecast days for ${loc}.`);
      } else {
        forecastErrorMessage = `Could not fetch forecast for ${loc}.`;
        setForecast(mockForecast); 
        console.warn(`[${new Date().toLocaleTimeString()}] Failed to fetch forecast for ${loc}. Using mock data (mock has ${mockForecast.length} days).`);
      }

      const errorMessages = [currentErrorMessage, forecastErrorMessage].filter(Boolean);
      if (errorMessages.length > 0) {
         const fullErrorMsg = `${errorMessages.join(' ')} Displaying sample data as a fallback.`;
         setError(fullErrorMsg);
         console.error(`[${new Date().toLocaleTimeString()}] Error(s) during weather fetch: ${fullErrorMsg}`);
      } else {
        setError(null); 
        console.log(`[${new Date().toLocaleTimeString()}] All weather data fetched successfully for ${loc}.`);
      }

    } catch (err) {
      const errorMsg = `Failed to fetch weather data for ${loc}. Displaying sample data. Error: ${err instanceof Error ? err.message : String(err)}`;
      console.error(`[${new Date().toLocaleTimeString()}] Critical error in fetchWeatherData:`, err);
      setError(errorMsg);
      setCurrentWeather(mockCurrentWeather);
      setForecast(mockForecast);
    } finally {
      setLoading(false);
      console.log(`[${new Date().toLocaleTimeString()}] Finished weather data fetch attempt for ${loc}. Loading set to false.`);
    }
  }, [setCurrentWeather, setForecast, setLoading, setError]); 

  useEffect(() => {
    fetchWeatherData(currentLocation);
  }, [currentLocation, fetchWeatherData]);

  // Auto-refresh weather data every 60 seconds
  useEffect(() => {
    if (!currentLocation) return;

    console.log(`Setting up auto-refresh for ${currentLocation} every 60 seconds.`);
    const intervalId = setInterval(() => {
      console.log(`Auto-refreshing weather data for ${currentLocation}...`);
      fetchWeatherData(currentLocation);
    }, 60000); // 60000 milliseconds = 60 seconds

    return () => {
      console.log(`Clearing auto-refresh interval for ${currentLocation}.`);
      clearInterval(intervalId);
    };
  }, [currentLocation, fetchWeatherData]);


  const effectiveCurrentWeather = currentWeather || mockCurrentWeather;
  const effectiveForecast = forecast.length > 0 ? forecast : mockForecast;
  const backgroundCondition = (currentWeather?.condition || mockCurrentWeather.condition || "clear").toLowerCase();

  console.log(`[DashboardPageContent] Rendering with ${effectiveForecast.length} days for ForecastList. Location: ${currentLocation}.`);


  if (loading && !currentWeather && forecast.length === 0) {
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
           <Card className="bg-destructive/15 border-destructive text-destructive-foreground shadow-md">
            <CardHeader className="flex flex-row items-start justify-between pb-2 pt-3">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <CardTitle className="text-lg">
                  Weather Data Error
                </CardTitle>
              </div>
              <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 -mt-1 text-destructive hover:bg-destructive/20" onClick={() => setError(null)}>
                <X className="h-4 w-4" />
                <span className="sr-only">Close</span>
              </Button>
            </CardHeader>
            <CardContent className="pb-3">
              <p className="text-sm">{error}</p>
            </CardContent>
          </Card>
        )}
        
        {loading && (currentWeather || forecast.length > 0) && (
          <div className="flex items-center justify-center p-4 my-4 bg-card/70 backdrop-blur-sm rounded-lg shadow">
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
