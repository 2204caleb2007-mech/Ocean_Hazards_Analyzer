import React, { useState, useEffect } from 'react';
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
    Thermometer,
    Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import EsriMap from '../components/map/EsriMap';
import { useLanguage } from '../context/LanguageContext';

const OWM_API_KEY = '12543e628aa3cbb43d9ba17adacd2f75';

const langMap: Record<string, string> = {
    en: 'en',
    hi: 'hi',
    ta: 'ta'
};

// Map app display names to OWM city query names
const cityQueryMap: Record<string, string> = {
    Chennai: 'Chennai',
    Mumbai: 'Mumbai',
    Visakhapatnam: 'Visakhapatnam',
    Kochi: 'Kochi',
    Goa: 'Goa',
    Trivandrum: 'Trivandrum',
    Kolkata: 'Kolkata',
    Mangalore: 'Mangalore',
    Puri: 'Puri',
    Surat: 'Surat',
    Kakinada: 'Kakinada',
    Pondicherry: 'Pondicherry',
    Karwar: 'Karwar',
    Udupi: 'Udupi',
    Kanyakumari: 'Kanyakumari',
    'Lakshadweep Islands': 'Kavaratti',
    'Andaman and Nicobar Islands': 'Port Blair'
};

const Monitor: React.FC = () => {
    const { language } = useLanguage();
    const [selectedCity, setSelectedCity] = useState<string | null>(null);
    const [weather, setWeather] = useState<any>(null);
    const [weatherLoading, setWeatherLoading] = useState(false);
    const [weatherError, setWeatherError] = useState<string | null>(null);
    const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
    const [distUnit, setDistUnit] = useState<'km' | 'miles'>('km');
    const [isMeasuring, setIsMeasuring] = useState(false);
    const [measurePoints, setMeasurePoints] = useState<string[]>([]);
    const [measureDist, setMeasureDist] = useState<number | null>(null);

    const convertTemp = (c: number) => tempUnit === 'C' ? c : Math.round((c * 9 / 5) + 32);
    const convertDist = (km: number) => distUnit === 'km' ? km : Math.round(km * 0.621371);

    // Fetch live weather from OWM whenever city or language changes
    useEffect(() => {
        if (!selectedCity) return;
        const query = cityQueryMap[selectedCity] || selectedCity;
        const lang = langMap[language] || 'en';
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(query)}&appid=${OWM_API_KEY}&units=metric&lang=${lang}`;

        setWeatherLoading(true);
        setWeatherError(null);
        setWeather(null);

        fetch(url)
            .then(r => r.json())
            .then(data => {
                if (data.cod !== 200) {
                    setWeatherError(data.message || 'City not found');
                    return;
                }
                const fmt = (unix: number) => {
                    const d = new Date(unix * 1000);
                    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
                };
                const temp = Math.round(data.main.temp);
                setWeather({
                    city: selectedCity,
                    temperature: temp,
                    feels_like: Math.round(data.main.feels_like),
                    weather_description: data.weather[0]?.description ?? '',
                    wind_speed: Math.round((data.wind?.speed ?? 0) * 3.6), // m/s → km/h
                    humidity: data.main.humidity,
                    pressure: data.main.pressure,
                    visibility: data.visibility != null ? (data.visibility / 1000) : null,
                    sunrise: fmt(data.sys.sunrise),
                    sunset: fmt(data.sys.sunset),
                    rainfall: data.rain?.['1h'] ?? null,
                    rain_probability: data.clouds?.all ?? 0,
                    hazards: [],
                    severity: temp > 38 ? 'high' : temp > 32 ? 'medium' : 'low',
                    weekly_stat: temp > 38 ? 'red' : temp > 32 ? 'yellow' : 'green',
                });
            })
            .catch(() => {
                setWeatherError('Failed to fetch weather data. Check your connection.');
            })
            .finally(() => setWeatherLoading(false));
    }, [selectedCity, language]);

    const haversine = (lon1: number, lat1: number, lon2: number, lat2: number) => {
        const R = 6371;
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
                        {/* Empty state: no city selected */}
                        {!selectedCity && (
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
                        )}

                        {/* Loading state */}
                        {selectedCity && weatherLoading && (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="bg-card p-8 rounded-3xl border border-border flex-1 flex flex-col items-center justify-center text-center space-y-4 shadow-sm"
                            >
                                <Loader2 size={40} className="text-primary animate-spin" />
                                <p className="text-foreground/50 text-sm">Fetching live data for <span className="font-bold text-foreground">{selectedCity}</span>…</p>
                            </motion.div>
                        )}

                        {/* Error state */}
                        {selectedCity && !weatherLoading && weatherError && (
                            <motion.div
                                key="error"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="bg-card p-8 rounded-3xl border border-red-500/30 flex-1 flex flex-col items-center justify-center text-center space-y-4 shadow-sm"
                            >
                                <AlertTriangle size={40} className="text-red-500" />
                                <p className="text-red-400 text-sm">{weatherError}</p>
                            </motion.div>
                        )}

                        {/* Weather data */}
                        {selectedCity && !weatherLoading && weather && (
                            <motion.div
                                key={weather.city + language}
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
                                            <p className="text-lg font-bold text-foreground/80 capitalize">{weather.weather_description}</p>
                                            <p className="text-xs font-medium text-foreground/40">Feels like {convertTemp(weather.feels_like)}°</p>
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
                                            <p className="text-lg font-bold">{weather.visibility != null ? `${convertDist(weather.visibility)} ${distUnit}` : 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Rain & Cloud Section */}
                                <div className="bg-card p-5 rounded-3xl border border-border shadow-sm">
                                    <div className="flex items-center gap-2 text-blue-400 mb-3">
                                        <CloudRain size={20} />
                                        <h4 className="text-[10px] font-bold uppercase tracking-widest">Rainfall</h4>
                                    </div>
                                    <p className="text-lg font-bold mb-1">
                                        {weather.rainfall != null ? <>{weather.rainfall} <span className="text-xs text-foreground/40">mm/h</span></> : <span className="text-sm text-foreground/40">No rainfall reported</span>}
                                    </p>
                                    <div className="text-[10px] text-foreground/40 font-bold uppercase">Cloud Cover: {weather.rain_probability}%</div>
                                    <div className="mt-2 h-1.5 bg-stat-card rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500" style={{ width: `${weather.rain_probability}%` }} />
                                    </div>
                                </div>

                                {/* Coastal Warnings */}
                                {weather.hazards.length > 0 && (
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
                                )}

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
                            <Thermometer size={24} />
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
