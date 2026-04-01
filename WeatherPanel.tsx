import { useState, useEffect } from 'react';
import { 
  Cloud, CloudDrizzle, CloudFog, CloudLightning, 
  CloudMoon, CloudRain, CloudSnow, CloudSun, 
  Moon, Sun, Wind, Droplets, Gauge, Navigation, MapPin, X
} from 'lucide-react';
import { CityData } from '../api/weather';
import { getCityTime } from '../utils/time';

const iconMap: Record<string, any> = {
  Cloud, CloudDrizzle, CloudFog, CloudLightning,
  CloudMoon, CloudRain, CloudSnow, CloudSun,
  Moon, Sun
};

interface WeatherPanelProps {
  city: CityData | null;
  onClose: () => void;
}

export function WeatherPanel({ city, onClose }: WeatherPanelProps) {
  const [localTime, setLocalTime] = useState({ time: '', date: '' });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (city) {
      setIsOpen(true);
      const updateTime = () => setLocalTime(getCityTime(city.timezone));
      updateTime();
      const timer = setInterval(updateTime, 1000);
      return () => clearInterval(timer);
    } else {
      setIsOpen(false);
    }
  }, [city]);

  if (!city || !city.weather) return null;

  const WeatherIcon = iconMap[city.weather.condition] || Cloud;
  const isNight = !city.weather.isDay;
  
  const containerClass = `absolute top-1/2 left-4 md:left-8 -translate-y-1/2 z-40 transition-all duration-500 ease-in-out pointer-events-auto shadow-2xl ${isOpen ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`;
  
  const cardClass = `w-80 md:w-96 rounded-3xl overflow-hidden border border-white/20 backdrop-blur-2xl ${isNight ? 'bg-indigo-950/70 shadow-[0_0_50px_rgba(49,46,129,0.5)]' : 'bg-blue-950/70 shadow-[0_0_50px_rgba(29,78,216,0.3)]'}`;

  const iconContainerClass = `p-4 rounded-full bg-white/10 shadow-inner flex items-center justify-center ${isNight ? 'text-indigo-300' : 'text-yellow-400'}`;

  return (
    <div className={containerClass}>
      <div className={cardClass}>
        
        {/* Header */}
        <div className="p-6 pb-4 flex justify-between items-start border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="text-white w-4 h-4" />
              <h2 className="text-2xl font-bold text-white tracking-tight leading-none">{city.name}</h2>
            </div>
            <p className="text-gray-300 text-sm font-medium">{city.country}</p>
          </div>
          <button 
            onClick={() => { setIsOpen(false); setTimeout(onClose, 500); }}
            className="text-white/50 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Time and Condition */}
        <div className="px-6 py-6 flex flex-col items-center justify-center">
          <div className="text-5xl font-mono font-bold text-white mb-1 tracking-tighter drop-shadow-lg">{localTime.time}</div>
          <div className="text-sm font-medium text-white/70 tracking-wide uppercase">{localTime.date}</div>
          
          <div className="mt-8 flex items-center justify-center gap-6">
            <div className={iconContainerClass}>
              <WeatherIcon size={64} strokeWidth={1.5} />
            </div>
            <div className="flex flex-col">
              <div className="flex items-start">
                <span className="text-6xl font-black text-white leading-none">{Math.round(city.weather.temp)}</span>
                <span className="text-2xl font-bold text-white/50 mt-1">°C</span>
              </div>
              <span className="text-lg font-medium text-white/90 capitalize mt-2">{city.weather.condition}</span>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-[1px] bg-white/10 p-[1px]">
          <div className="bg-black/40 p-4 flex items-center gap-3 backdrop-blur-md">
            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400"><Wind size={20} /></div>
            <div>
              <p className="text-xs text-white/50 font-semibold uppercase">Wind</p>
              <p className="text-sm text-white font-medium">{city.weather.windSpeed} km/h</p>
            </div>
          </div>
          <div className="bg-black/40 p-4 flex items-center gap-3 backdrop-blur-md">
            <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400"><Droplets size={20} /></div>
            <div>
              <p className="text-xs text-white/50 font-semibold uppercase">Humidity</p>
              <p className="text-sm text-white font-medium">{city.weather.humidity}%</p>
            </div>
          </div>
          <div className="bg-black/40 p-4 flex items-center gap-3 backdrop-blur-md">
            <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400"><Gauge size={20} /></div>
            <div>
              <p className="text-xs text-white/50 font-semibold uppercase">Pressure</p>
              <p className="text-sm text-white font-medium">{city.weather.pressure} hPa</p>
            </div>
          </div>
          <div className="bg-black/40 p-4 flex items-center gap-3 backdrop-blur-md">
            <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400"><Navigation size={20} /></div>
            <div>
              <p className="text-xs text-white/50 font-semibold uppercase">Feels Like</p>
              <p className="text-sm text-white font-medium">{Math.round(city.weather.feelsLike)}°C</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
