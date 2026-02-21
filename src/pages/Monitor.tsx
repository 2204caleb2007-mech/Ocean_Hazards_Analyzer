import React, { useState } from 'react';
import { esriCities } from '../components/map/EsriMap';
import {
    Wind,
    Droplets,
    Sunrise,
    Sunset,
    MapPin,
    AlertTriangle,
    Info,
    Gauge,
    Eye,
    CloudRain,
    Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EsriMap from '../components/map/EsriMap';

// Mock data for cities based on existing Monitor.html and Monitor2.html
const generate24hForecast = (base: number) =>
    Array.from({ length: 24 }, () => base + Math.floor(Math.random() * 5) - 2);

const cityWeatherData: Record<string, any> = {
    Chennai: {
        city: 'Chennai',
        temperature: 32,
        feels_like: 34,
        weather_description: 'Clear skies',
        wind_speed: 15,
        humidity: 65,
        pressure: 1013,
        visibility: 10,
        temp_min: 28,
        temp_max: 35,
        sunrise: '06:05',
        sunset: '18:25',
        rainfall: 0,
        rain_probability: 5,
        uv_index: 'High',
        hazards: ['Low tide advisory', 'Beach erosion watch'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(32)
    },
    Mumbai: {
        city: 'Mumbai',
        temperature: 29,
        feels_like: 31,
        weather_description: 'Partly cloudy',
        wind_speed: 20,
        humidity: 78,
        pressure: 1009,
        visibility: 8,
        temp_min: 26,
        temp_max: 31,
        sunrise: '07:05',
        sunset: '18:55',
        rainfall: 2.5,
        rain_probability: 45,
        uv_index: 'Moderate',
        hazards: ['High tide warning', 'Urban flooding risk'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(29)
    },
    'Visakhapatnam': {
        city: 'Visakhapatnam',
        temperature: 28,
        feels_like: 30,
        weather_description: 'Heavy showers',
        wind_speed: 25,
        humidity: 85,
        pressure: 1005,
        visibility: 5,
        temp_min: 25,
        temp_max: 29,
        sunrise: '06:15',
        sunset: '17:45',
        rainfall: 15.2,
        rain_probability: 85,
        uv_index: 'Low',
        hazards: ['Cyclone watch', 'Coastal flooding', 'High waves alert'],
        severity: 'high',
        weekly_stat: 'red',
        forecast: generate24hForecast(28)
    },
    Kochi: {
        city: 'Kochi',
        temperature: 30,
        feels_like: 32,
        weather_description: 'Hot and humid',
        wind_speed: 12,
        humidity: 70,
        pressure: 1010,
        visibility: 12,
        temp_min: 27,
        temp_max: 33,
        sunrise: '06:35',
        sunset: '18:15',
        rainfall: 0.5,
        rain_probability: 20,
        uv_index: 'High',
        hazards: ['Heat advisory'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(30)
    },
    Goa: {
        city: 'Goa',
        temperature: 31,
        feels_like: 33,
        weather_description: 'Sunny intervals',
        wind_speed: 18,
        humidity: 68,
        pressure: 1012,
        visibility: 11,
        temp_min: 27,
        temp_max: 33,
        sunrise: '06:45',
        sunset: '18:35',
        rainfall: 0,
        rain_probability: 10,
        uv_index: 'Moderate',
        hazards: ['Beach safety notice'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(31)
    },
    Trivandrum: {
        city: 'Trivandrum',
        temperature: 33,
        feels_like: 35,
        weather_description: 'Very hot',
        wind_speed: 10,
        humidity: 60,
        pressure: 1011,
        visibility: 13,
        temp_min: 28,
        temp_max: 36,
        sunrise: '06:20',
        sunset: '18:10',
        rainfall: 0,
        rain_probability: 5,
        uv_index: 'Extreme',
        hazards: ['Heat wave alert'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(33)
    },
    Kolkata: {
        city: 'Kolkata',
        temperature: 26,
        feels_like: 28,
        weather_description: 'Thunderstorms',
        wind_speed: 30,
        humidity: 90,
        pressure: 1002,
        visibility: 4,
        temp_min: 23,
        temp_max: 27,
        sunrise: '05:55',
        sunset: '17:25',
        rainfall: 20.5,
        rain_probability: 95,
        uv_index: 'Low',
        hazards: ['Severe storm warning', 'Flooding imminent'],
        severity: 'high',
        weekly_stat: 'red',
        forecast: generate24hForecast(26)
    },
    Mangalore: {
        city: 'Mangalore',
        temperature: 29,
        feels_like: 31,
        weather_description: 'Strong winds',
        wind_speed: 28,
        humidity: 75,
        pressure: 1008,
        visibility: 9,
        temp_min: 26,
        temp_max: 31,
        sunrise: '06:40',
        sunset: '18:20',
        rainfall: 1.2,
        rain_probability: 30,
        uv_index: 'Moderate',
        hazards: ['Wind advisory', 'Marine warning'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(29)
    },
    Puri: {
        city: 'Puri',
        temperature: 27,
        feels_like: 29,
        weather_description: 'Overcast',
        wind_speed: 22,
        humidity: 82,
        pressure: 1007,
        visibility: 7,
        temp_min: 24,
        temp_max: 29,
        sunrise: '06:10',
        sunset: '17:40',
        rainfall: 3.8,
        rain_probability: 38,
        uv_index: 'Low',
        hazards: ['Low visibility warning'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(27)
    },
    Surat: {
        city: 'Surat',
        temperature: 24,
        feels_like: 26,
        weather_description: 'Dense fog',
        wind_speed: 8,
        humidity: 92,
        pressure: 1015,
        visibility: 2,
        temp_min: 20,
        temp_max: 26,
        sunrise: '07:25',
        sunset: '18:05',
        rainfall: 0,
        rain_probability: 15,
        uv_index: 'Low',
        hazards: ['Fog advisory', 'Port operations suspended'],
        severity: 'high',
        weekly_stat: 'red',
        forecast: generate24hForecast(24)
    },
    Kakinada: {
        city: 'Kakinada',
        temperature: 30,
        feels_like: 32,
        weather_description: 'Clear',
        wind_speed: 16,
        humidity: 70,
        pressure: 1010,
        visibility: 10,
        temp_min: 27,
        temp_max: 33,
        sunrise: '06:20',
        sunset: '17:50',
        rainfall: 0,
        rain_probability: 5,
        uv_index: 'High',
        hazards: ['Routine monitoring'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(30)
    },
    Pondicherry: {
        city: 'Pondicherry',
        temperature: 31,
        feels_like: 33,
        weather_description: 'Warm day',
        wind_speed: 14,
        humidity: 65,
        pressure: 1012,
        visibility: 12,
        temp_min: 28,
        temp_max: 34,
        sunrise: '06:10',
        sunset: '18:20',
        rainfall: 0.2,
        rain_probability: 10,
        uv_index: 'High',
        hazards: ['Industrial safety check'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(31)
    },
    Karwar: {
        city: 'Karwar',
        temperature: 28,
        feels_like: 30,
        weather_description: 'Light rain',
        wind_speed: 19,
        humidity: 80,
        pressure: 1006,
        visibility: 6,
        temp_min: 24,
        temp_max: 30,
        sunrise: '06:50',
        sunset: '18:40',
        rainfall: 4.1,
        rain_probability: 60,
        uv_index: 'Low',
        hazards: ['Slip hazard notice', 'Vessel delay expected'],
        severity: 'high',
        weekly_stat: 'red',
        forecast: generate24hForecast(28)
    },
    Udupi: {
        city: 'Udupi',
        temperature: 30,
        feels_like: 32,
        weather_description: 'Scattered clouds',
        wind_speed: 21,
        humidity: 72,
        pressure: 1009,
        visibility: 9,
        temp_min: 26,
        temp_max: 32,
        sunrise: '06:38',
        sunset: '18:22',
        rainfall: 1.5,
        rain_probability: 35,
        uv_index: 'Moderate',
        hazards: ['Cloud cover advisory'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(30)
    },
    Kanyakumari: {
        city: 'Kanyakumari',
        temperature: 32,
        feels_like: 34,
        weather_description: 'Bright sunshine',
        wind_speed: 11,
        humidity: 62,
        pressure: 1011,
        visibility: 14,
        temp_min: 29,
        temp_max: 35,
        sunrise: '06:30',
        sunset: '18:15',
        rainfall: 0,
        rain_probability: 0,
        uv_index: 'Extreme',
        hazards: ['UV protection recommended'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(32)
    },
    'Lakshadweep Islands': {
        city: 'Lakshadweep Islands',
        temperature: 29,
        feels_like: 31,
        weather_description: 'Partly cloudy, calm sea',
        wind_speed: 15,
        humidity: 78,
        pressure: 1012,
        visibility: 12,
        temp_min: 27,
        temp_max: 31,
        sunrise: '06:20',
        sunset: '18:45',
        rainfall: 0.5,
        rain_probability: 15,
        uv_index: 'High',
        hazards: ['Safe swimming conditions', 'Normal marine activity'],
        severity: 'low',
        weekly_stat: 'green',
        forecast: generate24hForecast(29)
    },
    'Andaman and Nicobar Islands': {
        city: 'Andaman and Nicobar Islands',
        temperature: 28,
        feels_like: 30,
        weather_description: 'Moderate swells expected',
        wind_speed: 25,
        humidity: 82,
        pressure: 1007,
        visibility: 9,
        temp_min: 25,
        temp_max: 30,
        sunrise: '05:30',
        sunset: '17:15',
        rainfall: 3.5,
        rain_probability: 55,
        uv_index: 'Moderate',
        hazards: ['Moderate wave action', 'Caution advised for small boats', 'Storm watch in effect'],
        severity: 'medium',
        weekly_stat: 'yellow',
        forecast: generate24hForecast(28)
    }
};


const Monitor: React.FC = () => {
    const [selectedCity, setSelectedCity] = useState<string | null>(null);
    const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
    const [distUnit, setDistUnit] = useState<'km' | 'miles'>('km');
    const [isMeasuring, setIsMeasuring] = useState(false);
    const [measurePoints, setMeasurePoints] = useState<string[]>([]);
    const [measureDist, setMeasureDist] = useState<number | null>(null);

    const weather = selectedCity ? cityWeatherData[selectedCity] : null;

    const convertTemp = (c: number) => tempUnit === 'C' ? c : Math.round((c * 9 / 5) + 32);
    const convertDist = (km: number) => distUnit === 'km' ? km : Math.round(km * 0.621371);

    const haversine = (lon1: number, lat1: number, lon2: number, lat2: number) => {
        const R = 6371; // km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    };

    const handleCitySelect = (cityName: string) => {
        if (isMeasuring) {
            setMeasurePoints(prev => {
                const newPoints = [...prev, cityName].slice(-2);
                if (newPoints.length === 2) {
                    const c1 = esriCities.find((c: any) => c.name === newPoints[0])?.coords;
                    const c2 = esriCities.find((c: any) => c.name === newPoints[1])?.coords;
                    if (c1 && c2) {
                        setMeasureDist(haversine(c1[0], c1[1], c2[0], c2[1]));
                    }
                } else {
                    setMeasureDist(null);
                }
                return newPoints;
            });
        } else {
            setSelectedCity(cityName);
        }
    };

    return (
        <div className="flex flex-col gap-8 p-8 min-h-screen">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[800px]">
                {/* Map Section */}
                <div className="lg:col-span-2 w-full bg-card rounded-3xl border border-border shadow-sm overflow-hidden relative shadow-lg h-full">
                    {/* Map Section - ESRI Integration */}
                    <div className="w-full h-full bg-slate-200 dark:bg-slate-800 relative">
                        <EsriMap onCitySelect={handleCitySelect} />
                        <div className="absolute top-4 left-4 bg-background/50 backdrop-blur-md px-4 py-2 rounded-xl border border-border/50 select-none pointer-events-none">
                            <span className="font-bold text-foreground/80 tracking-widest uppercase text-xs">Monitor Hazards</span>
                        </div>
                        <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-md p-3 rounded-xl border border-border/50 select-none pointer-events-none flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-[#10b981]"></span>
                                <span className="text-[10px] font-bold text-foreground/80 uppercase">Low</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-[#f59e0b]"></span>
                                <span className="text-[10px] font-bold text-foreground/80 uppercase">Medium</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-[#ef4444]"></span>
                                <span className="text-[10px] font-bold text-foreground/80 uppercase">High</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Weather Telemetry Sidebar */}
                <div className="w-full lg:col-span-1 flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
                    <AnimatePresence mode="wait">
                        {!weather ? (
                            <motion.div
                                key="prompt"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="bg-card p-8 rounded-3xl border border-border flex-1 flex flex-col items-center justify-center text-center space-y-6 shadow-sm"
                            >
                                <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary animate-bounce">
                                    <MapPin size={40} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-heading font-bold mb-2">Select a Station</h3>
                                    <p className="text-foreground/50 text-sm leading-relaxed">
                                        Choose a coastal monitoring station from the map to view real-time meteorological and oceanographic data.
                                    </p>
                                </div>
                                <div className="flex flex-wrap justify-center gap-2">
                                    <span className="px-3 py-1 bg-stat-card rounded-lg text-[10px] font-bold uppercase tracking-tighter border border-border">17 Active Cities</span>
                                    <span className="px-3 py-1 bg-stat-card rounded-lg text-[10px] font-bold uppercase tracking-tighter border border-border">Two islands</span>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={weather.city}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6 pb-6"
                            >
                                {/* Main Weather Card */}
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <div className="flex items-center justify-between mb-8">
                                        <div>
                                            <h2 className="text-2xl font-heading font-bold">{weather.city}</h2>
                                            <p className="text-xs text-foreground/40 font-medium">{new Date().toLocaleTimeString()}</p>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${weather.severity === 'high' ? 'bg-red-500/10 text-red-500' :
                                                weather.severity === 'medium' ? 'bg-orange-500/10 text-orange-500' :
                                                    'bg-green-500/10 text-green-500'
                                                }`}>
                                                {weather.severity} Severity
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/40">Weekly Stat:</span>
                                                <div className={`w-3 h-3 rounded-full animate-pulse ${weather.weekly_stat === 'red' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' :
                                                    weather.weekly_stat === 'yellow' ? 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]' :
                                                        'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'
                                                    }`} />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-end justify-between mb-8">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-6xl font-heading font-bold">{convertTemp(weather.temperature)}</span>
                                            <span className="text-2xl font-bold text-foreground/30">°{tempUnit}</span>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-lg font-bold text-foreground/80">{weather.weather_description}</p>
                                            <p className="text-xs font-medium text-foreground/40">Feels like {convertTemp(weather.feels_like)}°</p>
                                        </div>
                                    </div>

                                    {/* Temp Range Bar */}
                                    <div className="space-y-2 mb-8">
                                        <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-foreground/40">
                                            <span>Min {convertTemp(weather.temp_min)}°{tempUnit}</span>
                                            <span>Current {convertTemp(weather.temperature)}°{tempUnit}</span>
                                            <span>Max {convertTemp(weather.temp_max)}°{tempUnit}</span>
                                        </div>
                                        <div className="h-2 bg-stat-card rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-blue-400 via-yellow-400 to-red-400"
                                                style={{
                                                    width: `${((weather.temperature - weather.temp_min) / (weather.temp_max - weather.temp_min)) * 100}%`
                                                }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-stat-card/50 p-4 rounded-2xl border border-border/50">
                                            <div className="flex items-center gap-2 text-foreground/40 mb-2">
                                                <Wind size={16} />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Wind Speed</span>
                                            </div>
                                            <p className="text-lg font-bold">{convertDist(weather.wind_speed)} <span className="text-xs text-foreground/40">{distUnit === 'km' ? 'km/h' : 'mph'}</span></p>
                                        </div>
                                        <div className="bg-stat-card/50 p-4 rounded-2xl border border-border/50">
                                            <div className="flex items-center gap-2 text-foreground/40 mb-2">
                                                <Droplets size={16} />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Humidity</span>
                                            </div>
                                            <p className="text-lg font-bold">{weather.humidity}<span className="text-xs text-foreground/40">%</span></p>
                                        </div>
                                        <div className="bg-stat-card/50 p-4 rounded-2xl border border-border/50">
                                            <div className="flex items-center gap-2 text-foreground/40 mb-2">
                                                <Gauge size={16} />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Pressure</span>
                                            </div>
                                            <p className="text-lg font-bold">{weather.pressure} <span className="text-xs text-foreground/40">hPa</span></p>
                                        </div>
                                        <div className="bg-stat-card/50 p-4 rounded-2xl border border-border/50">
                                            <div className="flex items-center gap-2 text-foreground/40 mb-2">
                                                <Eye size={16} />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Visibility</span>
                                            </div>
                                            <p className="text-lg font-bold">{convertDist(weather.visibility)} <span className="text-xs text-foreground/40">{distUnit}</span></p>
                                        </div>
                                    </div>
                                </div>

                                {/* Rain & UV Section */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-card p-5 rounded-3xl border border-border shadow-sm">
                                        <div className="flex items-center gap-2 text-blue-400 mb-3">
                                            <CloudRain size={20} />
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest">Rainfall</h4>
                                        </div>
                                        <p className="text-lg font-bold mb-1">{weather.rainfall} <span className="text-xs text-foreground/40">mm</span></p>
                                        <div className="text-[10px] text-foreground/40 font-bold uppercase">Prob: {weather.rain_probability}%</div>
                                        <div className="mt-2 h-1.5 bg-stat-card rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500" style={{ width: `${weather.rain_probability}%` }} />
                                        </div>
                                    </div>
                                    <div className="bg-card p-5 rounded-3xl border border-border shadow-sm">
                                        <div className="flex items-center gap-2 text-yellow-500 mb-3">
                                            <Sun size={20} />
                                            <h4 className="text-[10px] font-bold uppercase tracking-widest">UV Index</h4>
                                        </div>
                                        <p className="text-lg font-bold mb-1">{weather.uv_index}</p>
                                        <p className="text-[10px] text-foreground/40 font-bold uppercase leading-tight">Some protection recommended</p>
                                    </div>
                                </div>

                                {/* Hazard Warning List */}
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <div className="flex items-center gap-2 mb-4">
                                        <AlertTriangle size={18} className="text-orange-500" />
                                        <h3 className="font-heading font-bold">Coastal Warnings</h3>
                                        <span className="ml-auto bg-orange-500/10 text-orange-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                                            {weather.hazards.length}
                                        </span>
                                    </div>
                                    <div className="space-y-3">
                                        {weather.hazards.map((hazard: string, i: number) => (
                                            <div key={i} className="flex gap-3 p-3 bg-stat-card rounded-xl border border-border/40 group hover:border-orange-500/30 transition-colors">
                                                <div className="mt-1">
                                                    <Info size={14} className="text-foreground/30 group-hover:text-orange-500 transition-colors" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium leading-snug">{hazard}</p>
                                                    <p className="text-[10px] text-foreground/40 uppercase font-bold mt-1">Coastal Area • {weather.city}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                </div>



                                {/* Day Logistics */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-card p-5 rounded-3xl border border-border shadow-sm">
                                        <Sunrise size={20} className="text-orange-400 mb-3" />
                                        <h4 className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Sunrise</h4>
                                        <p className="text-lg font-bold">{weather.sunrise}</p>
                                    </div>
                                    <div className="bg-card p-5 rounded-3xl border border-border shadow-sm">
                                        <Sunset size={20} className="text-purple-400 mb-3" />
                                        <h4 className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Sunset</h4>
                                        <p className="text-lg font-bold">{weather.sunset}</p>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Bottom Tools Section */}
                <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col items-center text-center gap-4 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                            <Gauge size={24} />
                        </div>
                        <div>
                            <h4 className="font-heading font-bold mb-1">Measuring Tool</h4>
                            {isMeasuring && measurePoints.length > 0 ? (
                                <p className="text-[12px] font-bold text-foreground/80 mt-1">
                                    {measurePoints.join(' to ')} {measurePoints.length === 1 && '(Select another)'}
                                    {measureDist !== null && <span className="block text-primary mt-1">{convertDist(measureDist).toFixed(1)} {distUnit}</span>}
                                </p>
                            ) : (
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mt-1">Measure Coastline Distance</p>
                            )}
                        </div>
                        <button
                            onClick={() => {
                                setIsMeasuring(!isMeasuring);
                                setMeasurePoints([]);
                                setMeasureDist(null);
                            }}
                            className={`w-full px-4 py-3 border rounded-xl text-xs font-bold transition-all ${isMeasuring ? 'bg-primary border-primary text-white' : 'bg-stat-card border-border hover:bg-primary hover:text-white'}`}
                        >
                            {isMeasuring ? 'Deactivate Tool' : 'Activate Tool'}
                        </button>
                    </div>

                    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col items-center text-center gap-4 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500">
                            <Sun size={24} />
                        </div>
                        <div>
                            <h4 className="font-heading font-bold mb-1">Temperature Unit</h4>
                            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">Current: °{tempUnit}</p>
                        </div>
                        <div className="flex w-full items-center bg-stat-card p-1 rounded-xl border border-border">
                            <button
                                onClick={() => setTempUnit('C')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tempUnit === 'C' ? 'bg-primary text-white shadow-sm' : 'text-foreground/40 hover:text-foreground/60'}`}
                            >
                                °C
                            </button>
                            <button
                                onClick={() => setTempUnit('F')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${tempUnit === 'F' ? 'bg-primary text-white shadow-sm' : 'text-foreground/40 hover:text-foreground/60'}`}
                            >
                                °F
                            </button>
                        </div>
                    </div>

                    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm flex flex-col items-center text-center gap-4 hover:shadow-md transition-all">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500">
                            <Wind size={24} />
                        </div>
                        <div>
                            <h4 className="font-heading font-bold mb-1">Distance Unit</h4>
                            <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">Current: {distUnit}</p>
                        </div>
                        <div className="flex w-full items-center bg-stat-card p-1 rounded-xl border border-border">
                            <button
                                onClick={() => setDistUnit('km')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${distUnit === 'km' ? 'bg-primary text-white shadow-sm' : 'text-foreground/40 hover:text-foreground/60'}`}
                            >
                                km
                            </button>
                            <button
                                onClick={() => setDistUnit('miles')}
                                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${distUnit === 'miles' ? 'bg-primary text-white shadow-sm' : 'text-foreground/40 hover:text-foreground/60'}`}
                            >
                                miles
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Monitor;
