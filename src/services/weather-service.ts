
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
  cod: number; // Condition code, 200 for success
}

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
  sys: { pod: 'd' | 'n' };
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
  cod: string; // Condition code, "200" for success
  message: number | string; // Can be number (internal) or string message
  cnt: number;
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
    console.error('[WeatherService] OpenWeatherMap API key is NOT SET in .env file.');
    return null;
  }
  console.log(`[WeatherService] API Key loaded (first 5 chars): ${OPENWEATHERMAP_API_KEY.substring(0, 5)}...`);

  const geoApiUrl = `${GEO_URL}/direct?q=${encodeURIComponent(locationQuery)}&limit=1&appid=${OPENWEATHERMAP_API_KEY}`;
  console.log(`[WeatherService] Fetching coordinates for "${locationQuery}" from URL: ${geoApiUrl}`);

  try {
    const response = await fetch(geoApiUrl);
    const responseText = await response.text(); // Read text first for better error logging

    if (!response.ok) {
      console.error(`[WeatherService] Geocoding API error for "${locationQuery}": ${response.status} ${response.statusText}`);
      console.error('[WeatherService] Geocoding error body:', responseText);
      return null;
    }

    const data: GeoDirectResponse[] = JSON.parse(responseText);
    if (data && data.length > 0) {
      console.log(`[WeatherService] Geocoding successful for "${locationQuery}": Lat ${data[0].lat}, Lon ${data[0].lon}`);
      return { lat: data[0].lat, lon: data[0].lon, name: data[0].name, country: data[0].country };
    }
    console.warn(`[WeatherService] No coordinates found for "${locationQuery}". Response data:`, data);
    return null;
  } catch (error) {
    console.error(`[WeatherService] Exception during geocoding fetch for "${locationQuery}":`, error);
    return null;
  }
}

export async function fetchCurrentWeather(locationQuery: string): Promise<CurrentWeather | null> {
  if (!OPENWEATHERMAP_API_KEY) {
    // Already logged in getCoordinates, but good to have a check here too.
    console.error('[WeatherService] fetchCurrentWeather: API key not set.');
    return null;
  }

  let apiResponse: OpenWeatherCurrentResponse | null = null;
  let effectiveLocationName = locationQuery;

  const coords = await getCoordinates(locationQuery);

  if (coords) {
    effectiveLocationName = `${coords.name}, ${coords.country}`;
    const currentWeatherDataUrl = `${BASE_URL}/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`;
    console.log(`[WeatherService] Fetching current weather for ${effectiveLocationName} (coords) from URL: ${currentWeatherDataUrl}`);
    try {
      const response = await fetch(currentWeatherDataUrl);
      const responseText = await response.text(); // Read text first

      if (response.ok) {
        const parsedData = JSON.parse(responseText) as OpenWeatherCurrentResponse;
        if (parsedData.cod === 200) {
          apiResponse = parsedData;
          console.log(`[WeatherService] Current weather fetched successfully for ${effectiveLocationName} (coords).`);
        } else {
          console.error(`[WeatherService] Current weather API returned error code ${parsedData.cod} for ${effectiveLocationName} (coords). Response:`, parsedData);
        }
      } else {
        console.error(`[WeatherService] Current weather API HTTP error for ${effectiveLocationName} (coords): ${response.status} ${response.statusText}`);
        console.error('[WeatherService] Current weather error body (coords):', responseText);
      }
    } catch (error) {
      console.error(`[WeatherService] Exception fetching current weather by coords for ${effectiveLocationName}:`, error);
    }
  } else {
     console.warn(`[WeatherService] Could not get coordinates for "${locationQuery}", cannot fetch current weather.`);
     return null; // If geocoding fails, don't attempt city name search as it's less reliable
  }


  if (!apiResponse) {
    console.warn(`[WeatherService] Failed to fetch current weather for "${locationQuery}".`);
    return null;
  }

  let rainChance = 0;
  // Simplified rain chance logic, POP from forecast is more reliable
  if (apiResponse.weather[0]?.main === 'Rain' || apiResponse.weather[0]?.main === 'Drizzle' || apiResponse.weather[0]?.main === 'Thunderstorm') {
     rainChance = apiResponse.clouds?.all || 50; // Estimate based on cloud cover
  } else {
    rainChance = Math.round((apiResponse.clouds?.all || 0) * 0.2); // Lower chance if not actively raining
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
    location: effectiveLocationName, // Use the name from geocoding if available
  };
}

export async function fetchForecast(locationQuery: string): Promise<ForecastDay[]> {
  if (!OPENWEATHERMAP_API_KEY) {
    console.error('[WeatherService] fetchForecast: API key not set.');
    return [];
  }
  const coords = await getCoordinates(locationQuery);
  if (!coords) {
    console.warn(`[WeatherService] Could not find coordinates for "${locationQuery}" for forecast fetch.`);
    return [];
  }

  const forecastApiUrl = `${BASE_URL}/forecast?lat=${coords.lat}&lon=${coords.lon}&appid=${OPENWEATHERMAP_API_KEY}&units=metric`; // Fetches 5-day/3-hour data
  console.log(`[WeatherService] Fetching forecast for ${coords.name}, ${coords.country} from URL: ${forecastApiUrl}`);

  try {
    const forecastResponse = await fetch(forecastApiUrl);
    const forecastResponseText = await forecastResponse.text();

    if (!forecastResponse.ok) {
      console.error(`[WeatherService] Forecast API HTTP error for ${coords.name}, ${coords.country}: ${forecastResponse.status} ${forecastResponse.statusText}`);
      console.error('[WeatherService] Forecast error body:', forecastResponseText);
      return [];
    }

    const forecastData: OpenWeather5Day3HourResponse = JSON.parse(forecastResponseText);

    if (forecastData.cod !== "200") {
      console.error(`[WeatherService] Forecast API returned error code ${forecastData.cod} for ${coords.name}, ${coords.country}. Message: ${forecastData.message}`);
      console.error('[WeatherService] Forecast error data:', forecastData);
      return [];
    }
    
    console.log(`[WeatherService] Forecast data fetched successfully for ${coords.name}, ${coords.country}. Processing...`);

    if (!forecastData.list || forecastData.list.length === 0) {
      console.warn("[WeatherService] Forecast data list is empty. Raw data:", forecastData);
      return [];
    }

    const dailyDataAggregator: { [key: string]: {
        items: OpenWeather3HourItem[],
        minTemp: number,
        maxTemp: number,
        totalHumidity: number,
        maxWindSpeed: number,
        maxPop: number // Max probability of precipitation for the day
    } } = {};

    forecastData.list.forEach(item => {
      const dateKey = item.dt_txt.split(' ')[0]; 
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

      let representativeItem = dayItems.find(item => item.sys.pod === 'd' && new Date(item.dt_txt).getUTCHours() >= 12 && new Date(item.dt_txt).getUTCHours() < 15) ||
                               dayItems.find(item => item.sys.pod === 'd') || 
                               dayItems[Math.floor(dayItems.length / 2)] || 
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
        wind: Math.round(dayAggregates.maxWindSpeed * 3.6), 
        rainChance: Math.round(dayAggregates.maxPop * 100), // Use PoP for rain chance
        humidity: Math.round(avgHumidity),
        conditionText: conditionText,
        landscapeUrl: `https://placehold.co/300x200.png`, // Removed text from placeholder
        dataAiHint: aiHint,
      };
    }).filter(item => item !== null) as ForecastDay[];
    
    console.log(`[WeatherService] Processed ${processedForecast.length} forecast days for ${coords.name}, ${coords.country}.`);
    return processedForecast.slice(0, 7);

  } catch (error) {
    console.error('[WeatherService] Exception during forecast fetching or processing:', error);
    return [];
  }
}
    
