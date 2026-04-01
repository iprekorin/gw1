import { useEffect, useRef, useState, useMemo } from 'react';
import Globe from 'react-globe.gl';
import { CityData } from '../api/weather';

interface GlobeViewProps {
  cities: CityData[];
  selectedCity: CityData | null;
  onCityClick: (city: CityData) => void;
}

export function GlobeView({ cities, selectedCity, onCityClick }: GlobeViewProps) {
  const globeEl = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (selectedCity && globeEl.current) {
      globeEl.current.pointOfView({
        lat: selectedCity.lat,
        lng: selectedCity.lng,
        altitude: 1.5,
      }, 1000);
    }
  }, [selectedCity]);

  useEffect(() => {
    if (globeEl.current) {
      const controls = globeEl.current.controls();
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.5;
    }
  }, []);

  const getTempColor = (temp: number) => {
    if (temp < 0) return '#3b82f6'; // Cold (Blue)
    if (temp < 15) return '#22c55e'; // Mild (Green)
    if (temp < 25) return '#eab308'; // Warm (Yellow)
    if (temp < 35) return '#f97316'; // Hot (Orange)
    return '#ef4444'; // Very Hot (Red)
  };

  const markers = useMemo(() => {
    return cities.map(city => {
      const temp = city.weather?.temp ?? 20;
      const isSelected = selectedCity?.id === city.id;
      return {
        lat: city.lat,
        lng: city.lng,
        size: isSelected ? 1.5 : 0.8,
        color: isSelected ? '#ffffff' : getTempColor(temp),
        label: city.name,
        original: city
      };
    });
  }, [cities, selectedCity]);

  return (
    <div className="absolute inset-0 bg-[#000814] overflow-hidden flex items-center justify-center pointer-events-auto">
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-day.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        pointsData={markers}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointAltitude={d => (d as any).size * 0.05}
        pointRadius="size"
        pointsMerge={false}
        pointResolution={32}
        onPointClick={(d: any) => onCityClick(d.original)}
        labelsData={markers}
        labelLat="lat"
        labelLng="lng"
        labelText="label"
        labelSize={1.5}
        labelDotRadius={0}
        labelColor={() => 'rgba(255, 255, 255, 0.7)'}
        labelResolution={2}
        labelAltitude={0.06}
        showAtmosphere={true}
        atmosphereColor="#3a86ff"
        atmosphereAltitude={0.15}
      />
    </div>
  );
}
