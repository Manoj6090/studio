import type { GenerateWeatherSummaryInput } from '@/ai/flows/generate-weather-summary';

export interface CurrentWeather {
  temperature: number;
  condition: string;
  description: string;
  feelsLike: number;
  windSpeed: number;
  humidity: number;
  rainChance: number;
  icon: string; // Lucide icon name compatible with WeatherIconPicker
  location: string;
}

export interface ForecastDay {
  day: string;
  icon: string;
  minTemp: number;
  maxTemp: number;
  wind: number;
  rainChance: number; // Percentage
  humidity: number; // Percentage
}

export const mockCurrentWeather: CurrentWeather = {
  temperature: 15,
  condition: "Rainy",
  description: "Light rain with occasional breaks",
  feelsLike: 13,
  windSpeed: 10,
  humidity: 85,
  rainChance: 70,
  icon: "CloudRain",
  location: "London, UK",
};

export const mockForecast: ForecastDay[] = [
  { day: "Mon", icon: "CloudSun", minTemp: 10, maxTemp: 18, wind: 12, rainChance: 30, humidity: 70 },
  { day: "Tue", icon: "Sun", minTemp: 12, maxTemp: 20, wind: 8, rainChance: 10, humidity: 65 },
  { day: "Wed", icon: "CloudDrizzle", minTemp: 9, maxTemp: 15, wind: 15, rainChance: 60, humidity: 80 },
  { day: "Thu", icon: "Cloud", minTemp: 11, maxTemp: 17, wind: 10, rainChance: 40, humidity: 75 },
  { day: "Fri", icon: "Wind", minTemp: 13, maxTemp: 19, wind: 20, rainChance: 20, humidity: 60 },
  { day: "Sat", icon: "Snowflake", minTemp: -2, maxTemp: 3, wind: 5, rainChance: 80, humidity: 90 },
  { day: "Sun", icon: "CloudLightning", minTemp: 8, maxTemp: 16, wind: 18, rainChance: 50, humidity: 82 },
];

export function getAIDataInput(current: CurrentWeather, forecast: ForecastDay[]): GenerateWeatherSummaryInput {
  return {
    location: current.location,
    currentConditions: {
      temperature: current.temperature,
      condition: current.condition,
      feelsLike: current.feelsLike,
      windSpeed: current.windSpeed,
      humidity: current.humidity,
      rainChance: current.rainChance,
    },
    forecast: forecast.map(f => ({
      day: f.day,
      minTemperature: f.minTemp,
      maxTemperature: f.maxTemp,
      condition: f.icon, // Assuming icon string is descriptive enough for condition
    })),
  };
}
