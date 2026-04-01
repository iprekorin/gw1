import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, MapPin } from 'lucide-react';
import { searchCity, CityData } from '../api/weather';
import { getCityTime } from '../utils/time';

interface HeaderProps {
  onCitySelect: (city: CityData) => void;
}

export function Header({ onCitySelect }: HeaderProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [utcTime, setUtcTime] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setUtcTime(getCityTime('UTC').time + ' UTC');
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleSearch = async () => {
      if (query.length > 2) {
        setIsSearching(true);
        const cities = await searchCity(query);
        setResults(cities);
        setIsSearching(false);
      } else {
        setResults([]);
      }
    };
    const debounce = setTimeout(handleSearch, 400);
    return () => clearTimeout(debounce);
  }, [query]);

  // Click outside to close results
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setResults([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="absolute top-0 left-0 right-0 z-50 p-4 md:p-6 flex flex-col md:flex-row justify-between items-center gap-4 pointer-events-none">
      <div className="flex items-center gap-3 bg-black/40 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 pointer-events-auto shadow-xl">
        <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
          <MapPin className="text-blue-400 w-5 h-5" />
        </div>
        <div>
          <h1 className="text-white font-bold text-xl tracking-wide">GeoWeather</h1>
          <p className="text-blue-200 text-xs font-mono">{utcTime}</p>
        </div>
      </div>

      <div ref={searchRef} className="relative w-full max-w-md pointer-events-auto">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city..."
            className="w-full bg-black/40 backdrop-blur-md text-white px-12 py-3 rounded-full border border-white/20 outline-none focus:border-blue-400 transition-all placeholder:text-gray-400 shadow-xl"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          {isSearching && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-400 animate-spin" />
          )}
        </div>

        {results.length > 0 && (
          <div className="absolute top-full mt-2 w-full bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
            {results.map((city) => (
              <button
                key={city.id}
                onClick={() => {
                  onCitySelect(city);
                  setQuery('');
                  setResults([]);
                }}
                className="w-full text-left px-4 py-3 text-white hover:bg-white/10 transition-colors border-b border-white/5 last:border-0 flex justify-between items-center"
              >
                <div>
                  <div className="font-semibold">{city.name}</div>
                  <div className="text-xs text-gray-400">{city.country}</div>
                </div>
                <div className="text-xs font-mono bg-white/10 px-2 py-1 rounded">
                  {city.timezone}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
