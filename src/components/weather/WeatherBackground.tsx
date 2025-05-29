'use client';

import React, { useEffect, useState } from 'react';
import styles from './WeatherBackground.module.css';

interface WeatherBackgroundProps {
  condition: string; // e.g., "Rainy", "Clear", "Snowy", "Cloudy"
}

const WeatherBackground: React.FC<WeatherBackgroundProps> = ({ condition }) => {
  const [currentCondition, setCurrentCondition] = useState('');

  useEffect(() => {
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

  return (
    <div className={styles.weatherBackground}>
      {currentCondition === 'rainy' && renderParticles(50, styles.rainDrop)}
      {currentCondition === 'snowy' && renderParticles(50, styles.snowFlake)}
      {currentCondition === 'clear' && <div className={styles.sunRay} />}
      {(currentCondition === 'cloudy' || currentCondition === 'partly cloudy') && (
        <>
          <div className={`${styles.cloud} ${styles.cloud1}`} />
          <div className={`${styles.cloud} ${styles.cloud2}`} />
          <div className={`${styles.cloud} ${styles.cloud3}`} />
        </>
      )}
    </div>
  );
};

export default WeatherBackground;
