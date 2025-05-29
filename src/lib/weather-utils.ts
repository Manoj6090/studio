
import type { GenerateWeatherSummaryInput } from '@/ai/flows/generate-weather-summary';

export interface CurrentWeather {
  temperature: number;
  condition: string; // e.g. "Clouds", "Rain" - from OpenWeatherMap main
  description: string; // e.g. "scattered clouds" - from OpenWeatherMap description
  feelsLike: number;
  windSpeed: number; // in km/h
  humidity: number; // percentage
  rainChance: number; // percentage
  icon: string; // Lucide icon name compatible with WeatherIconPicker
  location: string;
}

export interface ForecastDay {
  day: string; // e.g., "Mon"
  icon: string; // Lucide icon name
  minTemp: number; // Celsius
  maxTemp: number; // Celsius
  wind: number; // km/h
  rainChance: number; // Percentage
  humidity: number; // Percentage
  conditionText: string; // e.g., "Sunny", "Cloudy"
  landscapeUrl: string; // URL for placeholder image
  dataAiHint: string; // hint for image search
}

// Mock data can be kept for fallback or testing
export const mockCurrentWeather: CurrentWeather = {
  temperature: 22,
  condition: "Clear",
  description: "clear sky",
  feelsLike: 21,
  windSpeed: 10,
  humidity: 60,
  rainChance: 5,
  icon: "Sun",
  location: "Paris, FR",
};

export const mockForecast: ForecastDay[] = [
  { day: "Monday", icon: "Sun", minTemp: 18, maxTemp: 28, wind: 12, rainChance: 10, humidity: 55, conditionText: "Sunny", landscapeUrl: "https://placehold.co/300x200.png?text=Sunny+Landscape", dataAiHint: "sunny landscape" },
  { day: "Tuesday", icon: "CloudSun", minTemp: 19, maxTemp: 26, wind: 15, rainChance: 20, humidity: 60, conditionText: "Partly Cloudy", landscapeUrl: "https://placehold.co/300x200.png?text=Cloudy+Sky", dataAiHint: "cloudy sky" },
  { day: "Wednesday", icon: "Cloud", minTemp: 17, maxTemp: 24, wind: 10, rainChance: 30, humidity: 65, conditionText: "Cloudy", landscapeUrl: "https://placehold.co/300x200.png?text=Overcast+Weather", dataAiHint: "overcast weather" },
  { day: "Thursday", icon: "CloudRain", minTemp: 16, maxTemp: 22, wind: 18, rainChance: 70, humidity: 75, conditionText: "Rainy", landscapeUrl: "https://placehold.co/300x200.png?text=Rainy+Day", dataAiHint: "rainy day" },
  { day: "Friday", icon: "CloudLightning", minTemp: 18, maxTemp: 25, wind: 20, rainChance: 50, humidity: 70, conditionText: "Thunderstorm", landscapeUrl: "https://placehold.co/300x200.png?text=Stormy+Weather", dataAiHint: "stormy weather" },
  { day: "Saturday", icon: "Wind", minTemp: 20, maxTemp: 29, wind: 25, rainChance: 5, humidity: 50, conditionText: "Windy", landscapeUrl: "https://placehold.co/300x200.png?text=Windy+Hills", dataAiHint: "windy hills" },
  { day: "Sunday", icon: "Snowflake", minTemp: -1, maxTemp: 5, wind: 8, rainChance: 60, humidity: 80, conditionText: "Snowy", landscapeUrl: "https://placehold.co/300x200.png?text=Snowy+Mountains", dataAiHint: "snowy mountains" },
];


export function getAIDataInput(current: CurrentWeather, forecast: ForecastDay[]): GenerateWeatherSummaryInput {
  return {
    location: current.location,
    currentConditions: {
      temperature: current.temperature,
      condition: current.condition, // Use the main condition string
      feelsLike: current.feelsLike,
      windSpeed: current.windSpeed,
      humidity: current.humidity,
      rainChance: current.rainChance,
    },
    forecast: forecast.map(f => ({
      day: f.day,
      minTemperature: f.minTemp,
      maxTemperature: f.maxTemp,
      condition: f.conditionText, // Use the more descriptive conditionText
    })),
  };
}

export function mapOpenWeatherIconToLucide(iconCode: string | undefined): string {
  if (!iconCode) return 'Sun'; // Default icon

  // Mapping based on OpenWeatherMap icon codes
  // https://openweathermap.org/weather-conditions
  switch (iconCode) {
    case '01d': return 'Sun';
    case '01n': return 'Moon';
    case '02d': return 'CloudSun';
    case '02n': return 'CloudMoon';
    case '03d':
    case '03n':
      return 'Cloud';
    case '04d':
    case '04n': // broken clouds (often depicted as more cloudy than scattered)
      return 'Cloudy'; // Using 'Cloudy' from lucide-react if available, else 'Cloud'
    case '09d':
    case '09n': // shower rain
      return 'CloudDrizzle'; // Or CloudRain if more intense
    case '10d':
    case '10n': // rain
      return 'CloudRain';
    case '11d':
    case '11n': // thunderstorm
      return 'CloudLightning';
    case '13d':
    case '13n': // snow
      return 'Snowflake';
    case '50d':
    case '50n': // mist, haze, etc.
      return 'Wind'; // No direct 'Mist' or 'Haze', 'Wind' or 'CloudFog' could be alternatives
    default:
      return 'Sun';
  }
}
