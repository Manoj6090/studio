import { CurrentWeatherCard } from '@/components/weather/CurrentWeatherCard';
import { AiSummary } from '@/components/weather/AiSummary';
import { ForecastList } from '@/components/weather/ForecastList';
import WeatherBackground from '@/components/weather/WeatherBackground';
import { mockCurrentWeather, mockForecast } from '@/lib/weather-utils';

export default function DashboardPage() {
  // In a real app, this data would be fetched
  const currentWeather = mockCurrentWeather;
  const forecast = mockForecast;

  return (
    <div className="relative min-h-screen">
      <WeatherBackground condition={currentWeather.condition} />
      <div className="container mx-auto px-4 py-8 relative z-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div className="md:col-span-1">
            <CurrentWeatherCard weather={currentWeather} />
          </div>
          <div className="md:col-span-2">
            <AiSummary currentWeather={currentWeather} forecast={forecast} />
          </div>
        </div>
        <ForecastList forecasts={forecast} />
      </div>
    </div>
  );
}
