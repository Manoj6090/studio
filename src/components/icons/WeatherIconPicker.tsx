'use client';
    
import type { LucideProps } from 'lucide-react';
import { Sun, Moon, Cloud, CloudSun, CloudMoon, CloudRain, CloudDrizzle, CloudLightning, Snowflake, Wind, Thermometer, Droplets, Umbrella, Navigation, Settings as SettingsIconLucide, UserCircle, Search as SearchIconLucide, MapPin } from 'lucide-react';

interface WeatherIconPickerProps extends Omit<LucideProps, 'name'> {
  iconName: string;
  isNight?: boolean;
}

const WeatherIconPicker: React.FC<WeatherIconPickerProps> = ({ iconName, isNight = false, className, ...props }) => {
  const defaultClassName = "h-6 w-6";
  const combinedClassName = cn(defaultClassName, className);

  switch (iconName?.toLowerCase()) {
    case 'clear':
    case 'sun':
    case 'sunny':
      return isNight ? <Moon className={combinedClassName} {...props} /> : <Sun className={combinedClassName} {...props} />;
    case 'moon':
      return <Moon className={combinedClassName} {...props} />;
    case 'cloud':
    case 'cloudy':
    case 'clouds':
      return <Cloud className={combinedClassName} {...props} />;
    case 'partly cloudy':
    case 'cloud-sun':
      return isNight ? <CloudMoon className={combinedClassName} {...props} /> : <CloudSun className={combinedClassName} {...props} />;
    case 'cloud-moon':
      return <CloudMoon className={combinedClassName} {...props} />;
    case 'rain':
    case 'rainy':
    case 'cloud-rain':
      return <CloudRain className={combinedClassName} {...props} />;
    case 'drizzle':
    case 'cloud-drizzle':
      return <CloudDrizzle className={combinedClassName} {...props} />;
    case 'thunderstorm':
    case 'cloud-lightning':
      return <CloudLightning className={combinedClassName} {...props} />;
    case 'snow':
    case 'snowy':
    case 'snowflake':
      return <Snowflake className={combinedClassName} {...props} />;
    case 'wind':
    case 'windy':
      return <Wind className={combinedClassName} {...props} />;
    case 'thermometer':
      return <Thermometer className={combinedClassName} {...props} />;
    case 'humidity':
    case 'droplets':
      return <Droplets className={combinedClassName} {...props} />;
    case 'umbrella':
      return <Umbrella className={combinedClassName} {...props} />;
    case 'search':
      return <SearchIconLucide className={combinedClassName} {...props} />;
    case 'settings':
      return <SettingsIconLucide className={combinedClassName} {...props} />;
    case 'user':
      return <UserCircle className={combinedClassName} {...props} />;
    case 'location':
      return <Navigation className={combinedClassName} {...props} />;
    case 'map-pin':
      return <MapPin className={combinedClassName} {...props} />;  
    default:
      return <Sun className={combinedClassName} {...props} />; // Default to Sun icon
  }
};

// cn utility function, assuming it's in lib/utils
function cn(...inputs: (string | undefined | null | boolean)[]) {
  return inputs.filter(Boolean).join(' ');
}


export default WeatherIconPicker;
