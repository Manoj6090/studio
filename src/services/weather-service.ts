
'use server';

import type { CurrentWeather, ForecastDay } from '@/lib/weather-utils';
import { mapOpenWeatherIconToLucide } from '@/lib/weather-utils';

const OPENWEATHERMAP_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'http://api.openweathermap.org/geo/1.0';

interface OpenWeatherCurrentResponse {
  coord: { lon: number; lat: number };
  weather: { id: number; main: string; description: string; icon: string }[];
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: { speed: number; deg: number; gust?: number };
  clouds: { all: number };
  dt: number;
  sys: { type: number; id: number; country: string; sunrise: number; sunset: number };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

interface OpenWeatherForecastResponse {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  daily: OpenWeatherDailyForecast[];
}

interface OpenWeatherDailyForecast {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise: number;
  moonset: number;
  moon_phase: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: { day: number; night: number; eve: number; morn: number };
  pressure: number;
  humidity: number;
  dew_point: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: { id: number; main: string; description: string; icon: string }[];
  clouds: number;
  pop: number; // Probability of precipitation
  rain?: number;
  uvi: number;
}

interface GeoDirectResponse {
  name: string;
  local_names?: { [key: string]: string };
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

async function getCoordinates(location: string): Promise<{ lat: number; lon: number; name: string } | null> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set.');
    throw new Error('OpenWeatherMap API key is not configured.');
  }
  try {
    const response = await fetch(`${GEO_URL}/direct?q=${encodeURIComponent(location)}&limit=1&appid=${OPENWEATHERMAP_API_KEY}`);
    if (!response.ok) {
      console.error(`Geocoding API error: ${response.status} ${response.statusText}`);
      return null;
    }
    const data: GeoDirectResponse[] = await response.json();
    if (data && data.length > 0) {
      return { lat: data[0].lat, lon: data[0].lon, name: data[0].name };
    }
    return null;
  } catch (error) {
    console.error('Error fetching coordinates:', error);
    return null;
  }
}

export async function fetchCurrentWeather(location: string): Promise<CurrentWeather | null> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set.');
    return null; // Or throw an error
  }

  const coords = await getCoordinates(location);
  if (!coords) {
    console.warn(`Could not find coordinates for ${location}`);
     // Fallback to city name search if geocoding fails or for more direct search
    try {
        const response = await fetch(`${BASE_URL}/weather?q=${encodeURIComponent(location)}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
        if (!response.ok) {
          if (response.status === 404) console.error(`Location ${location} not found by name.`);
          else console.error(`Current weather API error for ${location} (name): ${response.status} ${response.statusText}`);
          return null;
        }
        const data: OpenWeatherCurrentResponse = await response.json();
         return {
          temperature: Math.round(data.main.temp),
          condition: data.weather[0]?.main || 'N/A',
          description: data.weather[0]?.description || 'N/A',
          feelsLike: Math.round(data.main.feels_like),
          windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
          humidity: data.main.humidity,
          rainChance: data.clouds?.all || 0, // OpenWeather free tier doesn't directly give rain chance for current weather, using cloudiness as a proxy or will be improved by forecast
          icon: mapOpenWeatherIconToLucide(data.weather[0]?.icon),
          location: data.name || location,
        };
    } catch (error) {
        console.error('Error fetching current weather by name:', error);
        return null;
    }
  }

  try {
    const response = await fetch(`${BASE_URL}/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
    if (!response.ok) {
      console.error(`Current weather API error for ${coords.name}: ${response.status} ${response.statusText}`);
      return null;
    }
    const data: OpenWeatherCurrentResponse = await response.json();
    return {
      temperature: Math.round(data.main.temp),
      condition: data.weather[0]?.main || 'N/A',
      description: data.weather[0]?.description || 'N/A',
      feelsLike: Math.round(data.main.feels_like),
      windSpeed: Math.round(data.wind.speed * 3.6), // m/s to km/h
      humidity: data.main.humidity,
      rainChance: data.clouds?.all || 0, 
      icon: mapOpenWeatherIconToLucide(data.weather[0]?.icon),
      location: data.name || coords.name,
    };
  } catch (error) {
    console.error('Error fetching current weather by coords:', error);
    return null;
  }
}

export async function fetchForecast(location: string): Promise<ForecastDay[]> {
   if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set.');
    return [];
  }
  const coords = await getCoordinates(location);
  if (!coords) {
    console.warn(`Could not find coordinates for ${location} for forecast.`);
    return [];
  }

  try {
    // Using One Call API 3.0 (requires subscription, but /forecast/daily for 5 days is free with q= query param and cnt=7)
    // Or use the 5 day / 3 hour forecast if OneCall is not available for free tier for daily.
    // For simplicity, we'll try the daily forecast endpoint if available, or adapt.
    // The One Call API (`/onecall`) is generally better for daily forecasts.
    const forecastResponse = await fetch(`${BASE_URL}/forecast/daily?lat=${coords.lat}&lon=${coords.lon}&cnt=7&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
    // If using OpenWeatherMap One Call API 3.0 (paid, but has a free tier with limited calls):
    // const forecastResponse = await fetch(`${BASE_URL}/onecall?lat=${coords.lat}&lon=${coords.lon}&exclude=current,minutely,hourly,alerts&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);

    if (!forecastResponse.ok) {
      console.error(`Forecast API error for ${coords.name}: ${forecastResponse.status} ${forecastResponse.statusText}`);
      return [];
    }
    
    // Adjusting for the structure of /forecast/daily
    const forecastData = await forecastResponse.json();
    if (!forecastData.list || forecastData.list.length === 0) {
        // Fallback or alternative parsing if using OneCall API structure
        if(forecastData.daily) { // OneCall API structure
            return forecastData.daily.slice(0, 7).map((day: OpenWeatherDailyForecast) => {
                const date = new Date(day.dt * 1000);
                return {
                day: date.toLocaleDateString('en-US', { weekday: 'short' }),
                icon: mapOpenWeatherIconToLucide(day.weather[0]?.icon),
                minTemp: Math.round(day.temp.min),
                maxTemp: Math.round(day.temp.max),
                wind: Math.round(day.wind_speed * 3.6), // m/s to km/h
                rainChance: Math.round((day.pop || 0) * 100),
                humidity: day.humidity,
                conditionText: day.weather[0]?.main || 'N/A',
                landscapeUrl: `https://placehold.co/300x200.png?text=${day.weather[0]?.main.replace(/\s/g, '+') || 'Weather'}`,
                dataAiHint: day.weather[0]?.main.toLowerCase().split(' ')[0] || 'weather',
                };
            });
        }
        console.warn("Forecast data list is empty or not in expected format.");
        return [];
    }

    // Processing for /forecast/daily structure
    return forecastData.list.map((dayData: any) => { // `dayData` structure is different from OneCall's `daily`
      const date = new Date(dayData.dt * 1000);
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        icon: mapOpenWeatherIconToLucide(dayData.weather[0]?.icon),
        minTemp: Math.round(dayData.temp.min),
        maxTemp: Math.round(dayData.temp.max),
        wind: Math.round(dayData.speed * 3.6), // wind speed is often 'speed' in this endpoint, not wind_speed
        rainChance: Math.round((dayData.pop || 0) * 100), // pop is probability of precipitation
        humidity: dayData.humidity,
        conditionText: dayData.weather[0]?.main || 'N/A',
        landscapeUrl: `https://placehold.co/300x200.png?text=${dayData.weather[0]?.main.replace(/\s/g, '+') || 'Weather'}`,
        dataAiHint: dayData.weather[0]?.main.toLowerCase().split(' ')[0] || 'weather',
      };
    }).slice(0, 7); // Ensure only 7 days

  } catch (error) {
    console.error('Error fetching forecast:', error);
    return [];
  }
}
