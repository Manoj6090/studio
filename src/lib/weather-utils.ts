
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
  day: string; // e.g., "Monday"
  icon: string; // Lucide icon name
  minTemp: number; // Celsius
  maxTemp: number; // Celsius
  wind: number; // km/h
  rainChance: number; // Percentage
  humidity: number; // Percentage
  conditionText: string; // e.g., "Sunny", "Cloudy", "scattered clouds"
  landscapeUrl: string; // URL for placeholder image
  dataAiHint: string; // hint for image search
}

// Mock data can be kept for fallback or testing
export const mockCurrentWeather: CurrentWeather = {
  temperature: 18,
  condition: "Clouds",
  description: "scattered clouds",
  feelsLike: 17,
  windSpeed: 15,
  humidity: 70,
  rainChance: 20,
  icon: "Cloud",
  location: "London, UK (Sample)",
};

export const mockForecast: ForecastDay[] = [
  { day: "Monday", icon: "CloudSun", minTemp: 15, maxTemp: 22, wind: 12, rainChance: 10, humidity: 65, conditionText: "Partly Cloudy", landscapeUrl: "https://placehold.co/300x200.png?text=Partly+Cloudy", dataAiHint: "partly cloudy" },
  { day: "Tuesday", icon: "Sun", minTemp: 16, maxTemp: 25, wind: 10, rainChance: 5, humidity: 60, conditionText: "Sunny", landscapeUrl: "https://placehold.co/300x200.png?text=Sunny+Day", dataAiHint: "sunny day" },
  { day: "Wednesday", icon: "CloudRain", minTemp: 14, maxTemp: 20, wind: 18, rainChance: 60, humidity: 75, conditionText: "Light Rain", landscapeUrl: "https://placehold.co/300x200.png?text=Light+Rain", dataAiHint: "light rain" },
  { day: "Thursday", icon: "Cloud", minTemp: 15, maxTemp: 21, wind: 14, rainChance: 30, humidity: 70, conditionText: "Cloudy", landscapeUrl: "https://placehold.co/300x200.png?text=Cloudy+Sky", dataAiHint: "cloudy sky" },
  { day: "Friday", icon: "CloudLightning", minTemp: 17, maxTemp: 24, wind: 20, rainChance: 40, humidity: 68, conditionText: "Thunderstorm", landscapeUrl: "https://placehold.co/300x200.png?text=Thunderstorm", dataAiHint: "thunderstorm" },
  { day: "Saturday", icon: "Sun", minTemp: 18, maxTemp: 26, wind: 12, rainChance: 10, humidity: 62, conditionText: "Mostly Sunny", landscapeUrl: "https://placehold.co/300x200.png?text=Mostly+Sunny", dataAiHint: "mostly sunny" },
  { day: "Sunday", icon: "CloudDrizzle", minTemp: 16, maxTemp: 23, wind: 15, rainChance: 50, humidity: 72, conditionText: "Drizzle", landscapeUrl: "https://placehold.co/300x200.png?text=Drizzle", dataAiHint: "drizzle" },
];


export function getAIDataInput(current: CurrentWeather, forecast: ForecastDay[]): GenerateWeatherSummaryInput {
  return {
    location: current.location,
    currentConditions: {
      temperature: current.temperature,
      condition: current.description, // Use more detailed description for AI
      feelsLike: current.feelsLike,
      windSpeed: current.windSpeed,
      humidity: current.humidity,
      rainChance: current.rainChance,
    },
    forecast: forecast.map(f => ({
      day: f.day,
      minTemperature: f.minTemp,
      maxTemperature: f.maxTemp,
      condition: f.conditionText, // Use the descriptive conditionText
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
    case '03d': // scattered clouds
    case '03n':
      return 'Cloud'; // Or 'Cloudy' if you have a distinct 'Cloudy' icon for more dense clouds
    case '04d': // broken clouds, overcast
    case '04n':
      return 'Cloudy'; // Assuming 'Cloudy' is available and distinct in WeatherIconPicker
    case '09d': // shower rain
    case '09n':
      return 'CloudDrizzle'; // Or CloudRain for heavier showers
    case '10d': // rain
    case '10n':
      return 'CloudRain';
    case '11d': // thunderstorm
    case '11n':
      return 'CloudLightning';
    case '13d': // snow
    case '13n':
      return 'Snowflake';
    case '50d': // mist, smoke, haze, dust, fog, sand, ash, squall, tornado
    case '50n':
      // Could use a more specific icon if available, e.g. 'CloudFog', 'Tornado'
      // 'Wind' can be a generic fallback for atmospheric conditions.
      return 'Wind'; 
    default:
      return 'Sun'; // Fallback for any unknown codes
  }
}
