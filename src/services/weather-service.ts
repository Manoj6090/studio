
'use server';

import type { CurrentWeather, ForecastDay } from '@/lib/weather-utils';
import { mapOpenWeatherIconToLucide } from '@/lib/weather-utils';

const OPENWEATHERMAP_API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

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
  rain?: { '1h'?: number };
  dt: number;
  sys: { type: number; id: number; country: string; sunrise: number; sunset: number };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

// Interfaces for 5-day/3-hour forecast
interface OpenWeather3HourItem {
  dt: number;
  main: {
    temp: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
    feels_like: number;
    pressure: number;
    sea_level?: number;
    grnd_level?: number;
    temp_kf?: number;
  };
  weather: { id: number; main: string; description: string; icon: string }[];
  clouds: { all: number };
  wind: { speed: number; deg: number; gust?: number };
  visibility: number;
  pop: number; // Probability of precipitation
  rain?: { '3h'?: number };
  snow?: { '3h'?: number };
  sys: { pod: 'd' | 'n' }; // Part of day (d = day, n = night)
  dt_txt: string;
}

interface OpenWeather5Day3HourResponse {
  city: {
    id: number;
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    population: number;
    timezone: number;
  };
  cod: string;
  message: number;
  cnt: number; // Number of 3-hour forecast periods
  list: OpenWeather3HourItem[];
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
    return null;
  }
  try {
    const response = await fetch(`${GEO_URL}/direct?q=${encodeURIComponent(locationQuery)}&limit=1&appid=${OPENWEATHERMAP_API_KEY}`);
    if (!response.ok) {
      console.error(`Geocoding API error for "${locationQuery}": ${response.status} ${response.statusText}`);
      const errorBody = await response.text();
      console.error('Geocoding error body:', errorBody);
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
        const errorBody = await response.text();
        console.error('Current weather error body (coords):', errorBody);
      }
    } catch (error) {
      console.error(`Error fetching current weather by coords for ${effectiveLocationName}:`, error);
    }
  }

  if (!apiResponse) {
    console.warn(`Falling back to city name search for current weather: "${locationQuery}"`);
    effectiveLocationName = locationQuery;
    try {
      const response = await fetch(`${BASE_URL}/weather?q=${encodeURIComponent(locationQuery)}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`);
      if (response.ok) {
        apiResponse = await response.json();
        effectiveLocationName = `${apiResponse.name}, ${apiResponse.sys.country}`;
      } else {
        if (response.status === 404) console.error(`Location "${locationQuery}" not found by name.`);
        else console.error(`Current weather API error for "${locationQuery}" (name): ${response.status} ${response.statusText}`);
        const errorBody = await response.text();
        console.error('Current weather error body (name):', errorBody);
        return null;
      }
    } catch (error) {
      console.error(`Error fetching current weather by name for "${locationQuery}":`, error);
      return null;
    }
  }

  if (!apiResponse) return null;

  let rainChance = 0;
  if (apiResponse.rain && apiResponse.rain['1h'] && apiResponse.rain['1h'] > 0) {
    rainChance = 100;
  } else if (apiResponse.weather[0]?.main === 'Rain' || apiResponse.weather[0]?.main === 'Drizzle' || apiResponse.weather[0]?.main === 'Thunderstorm') {
     rainChance = apiResponse.clouds?.all || 50;
  } else {
    rainChance = Math.round((apiResponse.clouds?.all || 0) * 0.5);
  }


  return {
    temperature: Math.round(apiResponse.main.temp),
    condition: apiResponse.weather[0]?.main || 'N/A',
    description: apiResponse.weather[0]?.description || 'N/A',
    feelsLike: Math.round(apiResponse.main.feels_like),
    windSpeed: Math.round(apiResponse.wind.speed * 3.6),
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
    return [];
  }

  try {
    const forecastResponse = await fetch(`${BASE_URL}/forecast?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric&cnt=40`); // cnt=40 for 5 days (8 * 3-hour intervals per day)

    if (!forecastResponse.ok) {
      console.error(`Forecast API error for ${coords.name}, ${coords.country}: ${forecastResponse.status} ${forecastResponse.statusText}`);
      const errorBody = await forecastResponse.text();
      console.error('Forecast error body:', errorBody);
      return [];
    }

    const forecastData: OpenWeather5Day3HourResponse = await forecastResponse.json();

    if (!forecastData.list || forecastData.list.length === 0) {
      console.warn("Forecast data list is empty or not in expected format. Raw data:", forecastData);
      return [];
    }

    const dailyDataAggregator: { [key: string]: {
        items: OpenWeather3HourItem[],
        minTemp: number,
        maxTemp: number,
        totalHumidity: number,
        maxWindSpeed: number,
        maxPop: number
    } } = {};

    forecastData.list.forEach(item => {
      const dateKey = item.dt_txt.split(' ')[0]; // Use YYYY-MM-DD as key
      if (!dailyDataAggregator[dateKey]) {
        dailyDataAggregator[dateKey] = {
          items: [],
          minTemp: item.main.temp_min,
          maxTemp: item.main.temp_max,
          totalHumidity: 0,
          maxWindSpeed: 0,
          maxPop: 0,
        };
      }
      dailyDataAggregator[dateKey].items.push(item);
      if (item.main.temp_min < dailyDataAggregator[dateKey].minTemp) dailyDataAggregator[dateKey].minTemp = item.main.temp_min;
      if (item.main.temp_max > dailyDataAggregator[dateKey].maxTemp) dailyDataAggregator[dateKey].maxTemp = item.main.temp_max;
      dailyDataAggregator[dateKey].totalHumidity += item.main.humidity;
      if (item.wind.speed > dailyDataAggregator[dateKey].maxWindSpeed) dailyDataAggregator[dateKey].maxWindSpeed = item.wind.speed;
      if (item.pop > dailyDataAggregator[dateKey].maxPop) dailyDataAggregator[dateKey].maxPop = item.pop;
    });

    const processedForecast: ForecastDay[] = Object.keys(dailyDataAggregator).map(dateKey => {
      const dayAggregates = dailyDataAggregator[dateKey];
      const dayItems = dayAggregates.items;
      if (!dayItems || dayItems.length === 0) return null;

      // Find a representative item for icon and condition text (prefer midday, 'd' pod if available)
      let representativeItem = dayItems.find(item => item.sys.pod === 'd' && new Date(item.dt_txt).getUTCHours() >= 12 && new Date(item.dt_txt).getUTCHours() < 15) ||
                               dayItems.find(item => item.sys.pod === 'd') || // any daytime item
                               dayItems[Math.floor(dayItems.length / 2)] || // middle item
                               dayItems[0];


      const avgHumidity = dayAggregates.totalHumidity / dayItems.length;
      const conditionText = representativeItem.weather[0]?.description || 'N/A';
      const aiHint = conditionText.toLowerCase().split(' ').slice(0, 2).join(' ') || 'weather';
      const dayName = new Date(dayItems[0].dt * 1000).toLocaleDateString('en-US', { weekday: 'long' });

      return {
        day: dayName,
        icon: mapOpenWeatherIconToLucide(representativeItem.weather[0]?.icon),
        minTemp: Math.round(dayAggregates.minTemp),
        maxTemp: Math.round(dayAggregates.maxTemp),
        wind: Math.round(dayAggregates.maxWindSpeed * 3.6), // m/s to km/h
        rainChance: Math.round(dayAggregates.maxPop * 100),
        humidity: Math.round(avgHumidity),
        conditionText: conditionText,
        landscapeUrl: `https://placehold.co/300x200.png?text=${encodeURIComponent(conditionText.replace(/\s/g, '+'))}`,
        dataAiHint: aiHint,
      };
    }).filter(item => item !== null) as ForecastDay[];

    return processedForecast.slice(0, 7); // Ensure we return at most 7 days

  } catch (error) {
    console.error('Error fetching or processing forecast:', error);
    return [];
  }
}
