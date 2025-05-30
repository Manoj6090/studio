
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
          // '--translate-y': `${Math.random() * 10}px`, // For swaySnow if needed
          opacity: Math.random() * 0.5 + 0.3,
        }}
      />
    ));
  };

  const isRainy = currentCondition.includes('rain') || currentCondition.includes('drizzle') || currentCondition.includes('thunderstorm');

  return (
    <div className={styles.weatherBackground}>
      {isRainy && renderParticles(50, styles.rainDrop)}
      {currentCondition === 'snow' && renderParticles(50, styles.snowFlake)}
      {currentCondition === 'clear' && <div className={styles.sunRay} />}
      {(currentCondition === 'clouds' || currentCondition === 'partly cloudy' || currentCondition.includes('cloud')) && !isRainy && ( // Ensure clouds don't show if it's also rainy
        <>
          <div className={`${styles.cloud} ${styles.cloud1}`} data-ai-hint="cloud" />
          <div className={`${styles.cloud} ${styles.cloud2}`} data-ai-hint="cloud" />
          <div className={`${styles.cloud} ${styles.cloud3}`} data-ai-hint="cloud" />
        </>
      )}
    </div>
  );
};

export default WeatherBackground;
