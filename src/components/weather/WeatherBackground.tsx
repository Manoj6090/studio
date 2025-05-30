
'use client';

import React, { useEffect, useState } from 'react';
import styles from './WeatherBackground.module.css';

interface WeatherBackgroundProps {
  condition: string; // e.g., "rain", "clear", "snow", "clouds" (should be lowercase)
}

const WeatherBackground: React.FC<WeatherBackgroundProps> = ({ condition }) => {
  const [currentCondition, setCurrentCondition] = useState('');

  useEffect(() => {
    // Ensure condition is always lowercase for reliable comparison
    setCurrentCondition(condition.toLowerCase());
  }, [condition]);

  const renderParticles = (count: number, className: string) => {
    return Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className={`${styles.particle} ${className}`}
        style={{
          left: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 5}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
          opacity: Math.random() * 0.5 + 0.3,
        }}
      />
    ));
  };

  const isRainy = currentCondition.includes('rain') || currentCondition.includes('drizzle'); // Thunderstorm handles rain + lightning separately
  const isCloudy = currentCondition.includes('clouds') || currentCondition.includes('cloudy') || currentCondition.includes('overcast');
  const isFoggy = currentCondition.includes('fog') || currentCondition.includes('mist') || currentCondition.includes('haze') || currentCondition.includes('smoke');
  const isThunderstorm = currentCondition.includes('thunderstorm');

  return (
    <div className={styles.weatherBackground}>
      {isRainy && renderParticles(50, styles.rainDrop)}
      {currentCondition.includes('snow') && renderParticles(50, styles.snowFlake)}
      {currentCondition.includes('clear') && <div className={styles.sunRay} />}
      
      {isCloudy && !isRainy && !isFoggy && !isThunderstorm && ( // Show default clouds if not other specific cloud-related conditions
        <>
          <div className={`${styles.cloud} ${styles.cloud1}`} data-ai-hint="cloud" />
          <div className={`${styles.cloud} ${styles.cloud2}`} data-ai-hint="cloud" />
          <div className={`${styles.cloud} ${styles.cloud3}`} data-ai-hint="cloud" />
        </>
      )}

      {isFoggy && <div className={styles.fogOverlay} />}

      {isThunderstorm && (
        <>
          {renderParticles(60, styles.rainDrop)} {/* More intense rain for thunderstorms */}
          <div className={styles.lightningFlash} />
          {/* Optionally, add more dynamic clouds for thunderstorms */}
          <div className={`${styles.cloud} ${styles.cloud1}`} style={{ animationDuration: '30s', opacity: 0.4 }} data-ai-hint="storm cloud"/>
          <div className={`${styles.cloud} ${styles.cloud2}`} style={{ animationDuration: '40s', opacity: 0.3 }} data-ai-hint="storm cloud"/>
        </>
      )}
    </div>
  );
};

export default WeatherBackground;
