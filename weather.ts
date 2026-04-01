export interface WeatherData {
  temp: number;
  feelsLike: number;
  condition: string;
  windSpeed: number;
  humidity: number;
  pressure: number;
  uvIndex: number;
  precipitation: number;
  isDay: boolean;
  time: string;
  timezone: string;
}

export interface CityData {
  id: number;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  weather?: WeatherData;
}

export const getWeatherCondition = (code: number, isDay: boolean) => {
  const conditions: Record<number, { text: string; icon: string }> = {
    0: { text: 'Clear Sky', icon: isDay ? 'Sun' : 'Moon' },
    1: { text: 'Mainly Clear', icon: isDay ? 'Sun' : 'Moon' },
    2: { text: 'Partly Cloudy', icon: isDay ? 'CloudSun' : 'CloudMoon' },
    3: { text: 'Overcast', icon: 'Cloud' },
    45: { text: 'Fog', icon: 'CloudFog' },
    48: { text: 'Depositing Rime Fog', icon: 'CloudFog' },
    51: { text: 'Light Drizzle', icon: 'CloudDrizzle' },
    53: { text: 'Moderate Drizzle', icon: 'CloudDrizzle' },
    55: { text: 'Dense Drizzle', icon: 'CloudDrizzle' },
    61: { text: 'Slight Rain', icon: 'CloudRain' },
    63: { text: 'Moderate Rain', icon: 'CloudRain' },
    65: { text: 'Heavy Rain', icon: 'CloudRain' },
    71: { text: 'Slight Snow', icon: 'CloudSnow' },
    73: { text: 'Moderate Snow', icon: 'CloudSnow' },
    75: { text: 'Heavy Snow', icon: 'CloudSnow' },
    77: { text: 'Snow Grains', icon: 'CloudSnow' },
    80: { text: 'Slight Rain Showers', icon: 'CloudRain' },
    81: { text: 'Moderate Rain Showers', icon: 'CloudRain' },
    82: { text: 'Violent Rain Showers', icon: 'CloudLightning' },
    95: { text: 'Thunderstorm', icon: 'CloudLightning' },
    96: { text: 'Thunderstorm with Hail', icon: 'CloudLightning' },
    99: { text: 'Heavy Thunderstorm with Hail', icon: 'CloudLightning' },
  };

  return conditions[code] || { text: 'Unknown', icon: 'Cloud' };
};

export const fetchWeather = async (lat: number, lng: number): Promise<WeatherData> => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m&timezone=auto`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    const current = data.current;

    return {
      temp: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      condition: getWeatherCondition(current.weather_code, current.is_day === 1).text,
      windSpeed: current.wind_speed_10m,
      humidity: current.relative_humidity_2m,
      pressure: current.surface_pressure,
      uvIndex: 0,
      precipitation: current.precipitation,
      isDay: current.is_day === 1,
      time: current.time,
      timezone: data.timezone,
    };
  } catch (error) {
    console.error("Error fetching weather:", error);
    throw error;
  }
};

export const searchCity = async (query: string): Promise<CityData[]> => {
  if (!query) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    if (!data.results) return [];
    
    return data.results.map((r: any) => ({
      id: r.id,
      name: r.name,
      country: r.country,
      lat: r.latitude,
      lng: r.longitude,
      timezone: r.timezone,
    }));
  } catch (error) {
    console.error("Error searching city:", error);
    return [];
  }
};