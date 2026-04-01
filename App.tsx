import { useState, useEffect } from 'react';
import { GlobeView } from './components/GlobeView';
import { Header } from './components/Header';
import { WeatherPanel } from './components/WeatherPanel';
import { fetchWeather, CityData } from './api/weather';
import { INITIAL_CITIES } from './data/cities';
import { Loader2 } from 'lucide-react';

export default function App() {
  const [cities, setCities] = useState<CityData[]>([]);
  const [selectedCity, setSelectedCity] = useState<CityData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize globe with cities
  useEffect(() => {
    const loadInitialCities = async () => {
      try {
        const loadedCities = await Promise.all(
          INITIAL_CITIES.map(async (city) => {
            const weather = await fetchWeather(city.lat, city.lng);
            return { ...city, weather };
          })
        );
        setCities(loadedCities);
      } catch (error) {
        console.error("Failed to load initial cities", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialCities();
  }, []);

  // Handle selecting a city (from map click or search)
  const handleCitySelect = async (city: CityData) => {
    // If we don't have weather for it yet (e.g. from search), fetch it
    let fullCity = city;
    if (!fullCity.weather) {
      const weather = await fetchWeather(city.lat, city.lng);
      fullCity = { ...city, weather };
      
      // Add to list if not already there
      setCities(prev => {
        if (!prev.find(c => c.id === fullCity.id)) {
          return [...prev, fullCity];
        }
        return prev;
      });
    }
    
    setSelectedCity(fullCity);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#000814] flex flex-col items-center justify-center text-white font-mono">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <p className="tracking-widest">INITIALIZING GLOBAL WEATHER...</p>
      </div>
    );
  }

  return (
    <main className="relative w-full h-screen overflow-hidden bg-[#000814]">
      {/* 3D Earth Background */}
      <GlobeView 
        cities={cities} 
        selectedCity={selectedCity} 
        onCityClick={handleCitySelect} 
      />

      {/* Top Search & Navigation */}
      <Header onCitySelect={handleCitySelect} />

      {/* Selected City Details Panel */}
      <WeatherPanel 
        city={selectedCity} 
        onClose={() => setSelectedCity(null)} 
      />
    </main>
  );
}
