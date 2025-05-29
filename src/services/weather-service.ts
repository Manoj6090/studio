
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
  clouds: { all: number }; // Cloudiness percentage
  rain?: { '1h'?: number }; // Rain volume for the last 1 hour, mm
  dt: number;
  sys: { type: number; id: number; country: string; sunrise: number; sunset: number };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

interface OpenWeatherDailyForecastItem {
  dt: number;
  sunrise: number;
  sunset: number;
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
  weather: { id: number; main: string; description: string; icon: string }[];
  clouds: number; // Cloudiness percentage
  pop: number; // Probability of precipitation
  rain?: number; // Rain volume, mm
  uvi: number;
}

interface OpenWeatherDailyForecastResponse {
  city: {
    id: number;
    name: string;
    coord: { lat: number; lon: number; };
    country: string;
    population: number;
    timezone: number;
  };
  cod: string;
  message: number;
  cnt: number;
  list: OpenWeatherDailyForecastItem[];
}


interface GeoDirectResponse {
  name: string;
  local_names?: { [key: string]: string };
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

async function getCoordinates(locationQuery: string): Promise<{ lat: number; lon: number; name: string; country: string } | null> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set in .env file.');
    // Consider throwing an error or returning a specific status
    return null;
  }
  try {
    const response = await fetch(`${GEO_URL}/direct?q=${encodeURIComponent(locationQuery)}&limit=1&appid=${OPENWEATHERMAP_API_KEY}`);
    if (!response.ok) {
      console.error(`Geocoding API error for "${locationQuery}": ${response.status} ${response.statusText}`);
      return null;
    }
    const data: GeoDirectResponse[] = await response.json();
    if (data && data.length > 0) {
      return { lat: data[0].lat, lon: data[0].lon, name: data[0].name, country: data[0].country };
    }
    console.warn(`No coordinates found for "${locationQuery}".`);
    return null;
  } catch (error) {
    console.error(`Error fetching coordinates for "${locationQuery}":`, error);
    return null;
  }
}

export async function fetchCurrentWeather(locationQuery: string): Promise<CurrentWeather | null> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set.');
    return null;
  }

  let apiResponse: OpenWeatherCurrentResponse | null = null;
  let effectiveLocationName = locationQuery;

  const coords = await getCoordinates(locationQuery);

  if (coords) {
    effectiveLocationName = `${coords.name}, ${coords.country}`;
    try {
      const response = await fetch(`${BASE_URL}/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
      if (response.ok) {
        apiResponse = await response.json();
      } else {
        console.error(`Current weather API error for ${effectiveLocationName} (coords): ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      console.error(`Error fetching current weather by coords for ${effectiveLocationName}:`, error);
    }
  }

  // Fallback to city name search if coords search failed or coords not found
  if (!apiResponse) {
    console.warn(`Falling back to city name search for current weather: "${locationQuery}"`);
    effectiveLocationName = locationQuery; // Use original query for name search
    try {
      const response = await fetch(`${BASE_URL}/weather?q=${encodeURIComponent(locationQuery)}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
      if (response.ok) {
        apiResponse = await response.json();
        effectiveLocationName = `${apiResponse.name}, ${apiResponse.sys.country}`; // Update location name from response
      } else {
        if (response.status === 404) console.error(`Location "${locationQuery}" not found by name.`);
        else console.error(`Current weather API error for "${locationQuery}" (name): ${response.status} ${response.statusText}`);
        return null; // Critical failure if name search also fails
      }
    } catch (error) {
      console.error(`Error fetching current weather by name for "${locationQuery}":`, error);
      return null;
    }
  }
  
  if (!apiResponse) return null;

  // Calculate rain chance: if rain data for last hour is present, high chance. Otherwise, use cloudiness.
  // OpenWeatherMap free tier 'pop' (probability of precipitation) is only in forecast, not current.
  // For current weather, we can infer. If `apiResponse.rain?.['1h']` > 0, it's raining.
  // Otherwise, `apiResponse.clouds.all` (cloudiness %) can be a proxy.
  // This is a simplification. For more accuracy, forecast `pop` is better.
  let rainChance = 0;
  if (apiResponse.rain && apiResponse.rain['1h'] && apiResponse.rain['1h'] > 0) {
    rainChance = 100; // It's currently raining
  } else if (apiResponse.weather[0]?.main === 'Rain' || apiResponse.weather[0]?.main === 'Drizzle' || apiResponse.weather[0]?.main === 'Thunderstorm') {
     rainChance = apiResponse.clouds?.all || 50; // If condition is rain/drizzle, use cloudiness or a default highish value
  } else {
    rainChance = Math.round((apiResponse.clouds?.all || 0) * 0.5); // Crude: 50% of cloudiness as rain chance
  }


  return {
    temperature: Math.round(apiResponse.main.temp),
    condition: apiResponse.weather[0]?.main || 'N/A',
    description: apiResponse.weather[0]?.description || 'N/A',
    feelsLike: Math.round(apiResponse.main.feels_like),
    windSpeed: Math.round(apiResponse.wind.speed * 3.6), // m/s to km/h
    humidity: apiResponse.main.humidity,
    rainChance: rainChance,
    icon: mapOpenWeatherIconToLucide(apiResponse.weather[0]?.icon),
    location: effectiveLocationName,
  };
}

export async function fetchForecast(locationQuery: string): Promise<ForecastDay[]> {
   if (!OPENWEATHERMAP_API_KEY) {
    console.error('OpenWeatherMap API key is not set.');
    return [];
  }
  const coords = await getCoordinates(locationQuery);
  if (!coords) {
    console.warn(`Could not find coordinates for "${locationQuery}" for forecast.`);
    return []; // Forecast requires coordinates for the daily API
  }

  try {
    // Using /forecast/daily endpoint (available on free tier, requires lat/lon, cnt for days)
    const forecastResponse = await fetch(`${BASE_URL}/forecast/daily?lat=${coords.lat}&lon=${coords.lon}&cnt=7&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);

    if (!forecastResponse.ok) {
      console.error(`Forecast API error for ${coords.name}, ${coords.country}: ${forecastResponse.status} ${forecastResponse.statusText}`);
      return [];
    }
    
    const forecastData: OpenWeatherDailyForecastResponse = await forecastResponse.json();
    
    if (!forecastData.list || forecastData.list.length === 0) {
        console.warn("Forecast data list is empty or not in expected format.");
        return [];
    }

    return forecastData.list.map((dayData) => {
      const date = new Date(dayData.dt * 1000);
      const conditionText = dayData.weather[0]?.main || 'N/A';
      const aiHint = conditionText.toLowerCase().split(' ').slice(0, 2).join(' ') || 'weather';

      return {
        day: date.toLocaleDateString('en-US', { weekday: 'long' }), // Full day name
        icon: mapOpenWeatherIconToLucide(dayData.weather[0]?.icon),
        minTemp: Math.round(dayData.temp.min),
        maxTemp: Math.round(dayData.temp.max),
        wind: Math.round(dayData.wind_speed * 3.6), // m/s to km/h
        rainChance: Math.round((dayData.pop || 0) * 100), // pop is Probability of Precipitation
        humidity: dayData.humidity,
        conditionText: dayData.weather[0]?.description || conditionText, // Use description if available, else main
        landscapeUrl: `https://placehold.co/300x200.png?text=${encodeURIComponent(conditionText.replace(/\s/g, '+'))}`,
        dataAiHint: aiHint,
      };
    }).slice(0, 7); // Ensure only 7 days

  } catch (error) {
    console.error('Error fetching forecast:', error);
    return [];
  }
}
