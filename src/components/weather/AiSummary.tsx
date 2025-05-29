'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { generateWeatherSummary, type GenerateWeatherSummaryOutput } from '@/ai/flows/generate-weather-summary';
import { getAIDataInput, type CurrentWeather, type ForecastDay } from '@/lib/weather-utils';
import WeatherIconPicker from '@/components/icons/WeatherIconPicker';
import { Loader2 } from 'lucide-react';

interface AiSummaryProps {
  currentWeather: CurrentWeather;
  forecast: ForecastDay[];
}

export function AiSummary({ currentWeather, forecast }: AiSummaryProps) {
  const [summaryOutput, setSummaryOutput] = useState<GenerateWeatherSummaryOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [displayedSummary, setDisplayedSummary] = useState('');

  const handleGenerateSummary = async () => {
    setLoading(true);
    setError(null);
    setSummaryOutput(null);
    setDisplayedSummary('');

    const aiInput = getAIDataInput(currentWeather, forecast);

    try {
      const result = await generateWeatherSummary(aiInput);
      setSummaryOutput(result);
    } catch (err) {
      console.error("Error generating summary:", err);
      setError("Failed to generate summary. Please try again.");
    }
    setLoading(false);
  };
  
  useEffect(() => {
    if (summaryOutput?.summary) {
      let i = 0;
      setDisplayedSummary(''); // Reset before typing
      const typingInterval = setInterval(() => {
        if (i < summaryOutput.summary.length) {
          setDisplayedSummary(prev => prev + summaryOutput.summary.charAt(i));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, 30); // Adjust speed of typing here
      return () => clearInterval(typingInterval);
    }
  }, [summaryOutput?.summary]);


  return (
    <Card className="w-full shadow-lg backdrop-blur-sm bg-card/80">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <WeatherIconPicker iconName="sparkles" className="w-6 h-6 text-accent" /> {/* Assuming you add 'sparkles' to WeatherIconPicker or use an existing one */}
          AI Weather Wise-dom
        </CardTitle>
        <CardDescription>A smart summary of your weather.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="ml-2">Generating your summary...</p>
          </div>
        )}
        {error && <p className="text-destructive">{error}</p>}
        {summaryOutput && !loading && (
          <div className="space-y-3">
            <p className={`text-foreground ${summaryOutput.summary ? 'typewriter' : ''}`} style={{borderColor: 'hsl(var(--foreground))'}}>
              {displayedSummary}
            </p>
            {summaryOutput.umbrellaEmojiNeeded && (
              <span className="text-2xl" role="img" aria-label="umbrella">☔️</span>
            )}
          </div>
        )}
        {!summaryOutput && !loading && (
           <p className="text-muted-foreground">Click below to get your AI-powered weather summary!</p>
        )}
         <Button onClick={handleGenerateSummary} disabled={loading} className="mt-4 w-full sm:w-auto">
          {loading ? 'Generating...' : 'Get AI Summary'}
        </Button>
      </CardContent>
    </Card>
  );
}

// Helper for WeatherIconPicker to have 'sparkles' or similar
// Add to WeatherIconPicker.tsx:
// case 'sparkles': return <Sparkles className={combinedClassName} {...props} />; // (Import Sparkles from lucide-react)
// For now, it will default to Sun.
