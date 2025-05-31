
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input'; // Added Input
import { Label } from '@/components/ui/label'; // Added Label import
import { generateWeatherSummary, type GenerateWeatherSummaryOutput } from '@/ai/flows/generate-weather-summary';
import { getAIDataInput, type CurrentWeather, type ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import { Loader2, Sparkles, Search } from 'lucide-react'; // Added Sparkles and Search
import { fetchCurrentWeather, fetchForecast } from '@/services/weather-service'; // Added weather service imports

interface AiSummaryProps {
  currentWeather: CurrentWeather;
  forecast: ForecastDay[];
}

export function AiSummary({ currentWeather, forecast }: AiSummaryProps) {
  const [summaryOutput, setSummaryOutput] = useState<GenerateWeatherSummaryOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [displayedSummary, setDisplayedSummary] = useState('');
  const [searchLocation, setSearchLocation] = useState(currentWeather.location);

  useEffect(() => {
    setSearchLocation(currentWeather.location);
  }, [currentWeather.location]);
  
  useEffect(() => {
    if (summaryOutput?.summary) {
      let i = 0;
      setDisplayedSummary(''); 
      const typingInterval = setInterval(() => {
        if (i < summaryOutput.summary.length) {
          setDisplayedSummary(prev => prev + summaryOutput.summary.charAt(i));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, 30); 
      return () => clearInterval(typingInterval);
    }
  }, [summaryOutput?.summary]);


  const handleGenerateSummary = async () => {
    const locationToProcess = searchLocation.trim();

    if (!locationToProcess) {
      setError("Please enter a location for the AI summary.");
      setLoading(false);
      setSummaryOutput(null);
      setDisplayedSummary('');
      return;
    }

    setLoading(true);
    setError(null);
    setSummaryOutput(null);
    setDisplayedSummary('');

    let activeWeatherData: CurrentWeather | null = null;
    let activeForecastData: ForecastDay[] = [];

    if (locationToProcess.toLowerCase() !== currentWeather.location.toLowerCase()) {
      try {
        console.log(`[AiSummary] Fetching new data for custom location: ${locationToProcess}`);
        const [newCurrent, newForecast] = await Promise.all([
          fetchCurrentWeather(locationToProcess),
          fetchForecast(locationToProcess)
        ]);

        if (!newCurrent || !newForecast || newForecast.length === 0) {
          setError(`Could not retrieve full weather details for "${locationToProcess}". Ensure the location is valid.`);
          setLoading(false);
          return;
        }
        activeWeatherData = newCurrent;
        activeForecastData = newForecast;
        console.log(`[AiSummary] Successfully fetched new data for ${locationToProcess}`);
      } catch (err) {
        console.error(`[AiSummary] Error fetching data for custom location "${locationToProcess}":`, err);
        setError(`Failed to fetch weather data for "${locationToProcess}". ${err instanceof Error ? err.message : 'Unknown error'}.`);
        setLoading(false);
        return;
      }
    } else {
      console.log(`[AiSummary] Using dashboard's current weather data for ${currentWeather.location}`);
      activeWeatherData = currentWeather;
      activeForecastData = forecast;
    }

    if (!activeWeatherData || activeForecastData.length === 0) {
      setError("Weather data is incomplete. Cannot generate summary.");
      setLoading(false);
      return;
    }

    const aiInput = getAIDataInput(activeWeatherData, activeForecastData);

    try {
      console.log(`[AiSummary] Generating summary for ${activeWeatherData.location}`);
      const result = await generateWeatherSummary(aiInput);
      setSummaryOutput(result);
    } catch (err) {
      console.error("[AiSummary] Error generating summary:", err);
      setError("Failed to generate AI summary. Please try again later.");
    }
    setLoading(false);
  };


  return (
    <Card className="w-full shadow-lg backdrop-blur-sm bg-card/80 transform transition-transform duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-accent" />
          AI Weather Wise-dom
        </CardTitle>
        <CardDescription>Get a smart summary for any location.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 space-y-1">
          <Label htmlFor="ai-location-search" className="text-sm font-medium text-muted-foreground">
            Location for AI Summary:
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="ai-location-search"
              type="text"
              placeholder="E.g., Paris, France or Zip Code"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="flex-grow"
            />
            <Button onClick={handleGenerateSummary} disabled={loading} variant="outline" size="icon" aria-label="Search for AI Summary">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {loading && (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2">Generating your summary...</p>
          </div>
        )}
        {error && <p className="text-destructive py-2">{error}</p>}
        
        {summaryOutput && !loading && (
          <div className="space-y-3 mt-4">
            <p className={`text-foreground ${summaryOutput.summary ? 'typewriter' : ''}`} style={{borderColor: 'hsl(var(--foreground))'}}>
              {displayedSummary}
            </p>
            {summaryOutput.umbrellaEmojiNeeded && (
              <span className="text-2xl" role="img" aria-label="umbrella">☔️</span>
            )}
          </div>
        )}
        {!summaryOutput && !loading && !error && (
           <p className="text-muted-foreground mt-4">Enter a location and click search or the button below to get your AI-powered weather summary!</p>
        )}
         <Button onClick={handleGenerateSummary} disabled={loading} className="mt-4 w-full sm:w-auto">
          {loading ? (summaryOutput ? 'Refreshing Summary...' : 'Fetching & Summarizing...') : 'Get AI Summary for Input Location'}
        </Button>
      </CardContent>
    </Card>
  );
}
