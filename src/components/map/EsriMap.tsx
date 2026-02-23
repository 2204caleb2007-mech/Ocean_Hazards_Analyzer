import React, { useEffect, useRef } from 'react';
import MapView from '@arcgis/core/views/MapView';
import Map from '@arcgis/core/Map';
import Graphic from '@arcgis/core/Graphic';
import Point from '@arcgis/core/geometry/Point';
import { useTheme } from '../../context/ThemeContext';
import apiClient from '../../services/api-client';

interface EsriMapProps {
    onCitySelect: (city: string) => void;
}

export const esriCities = [
    { name: 'Chennai', coords: [80.2707, 13.0827], severity: 'low' },
    { name: 'Mumbai', coords: [72.8777, 19.0760], severity: 'medium' },
    { name: 'Visakhapatnam', coords: [83.2185, 17.6868], severity: 'high' },
    { name: 'Kochi', coords: [76.2673, 9.9312], severity: 'low' },
    { name: 'Goa', coords: [73.7898, 15.2993], severity: 'medium' },
    { name: 'Trivandrum', coords: [76.9366, 8.5241], severity: 'low' },
    { name: 'Kolkata', coords: [88.3639, 22.5726], severity: 'high' },
    { name: 'Mangalore', coords: [74.8560, 12.9141], severity: 'medium' },
    { name: 'Puri', coords: [85.8245, 19.8135], severity: 'low' },
    { name: 'Surat', coords: [72.8311, 21.1702], severity: 'high' },
    { name: 'Kakinada', coords: [82.2475, 16.9891], severity: 'medium' },
    { name: 'Pondicherry', coords: [79.8083, 11.9416], severity: 'low' },
    { name: 'Karwar', coords: [74.1240, 14.8085], severity: 'high' },
    { name: 'Udupi', coords: [74.7473, 13.3409], severity: 'medium' },
    { name: 'Kanyakumari', coords: [77.5385, 8.0883], severity: 'low' },
    { name: 'Lakshadweep Islands', coords: [72.6417, 10.5593], severity: 'low' },
    { name: 'Andaman and Nicobar Islands', coords: [92.6586, 11.7401], severity: 'medium' }
];

const EsriMap: React.FC<EsriMapProps> = ({ onCitySelect }) => {
    const mapDiv = useRef<HTMLDivElement>(null);
    const viewRef = useRef<MapView | null>(null);
    const { theme } = useTheme();
    const onCitySelectRef = useRef(onCitySelect);

    useEffect(() => {
        onCitySelectRef.current = onCitySelect;
    }, [onCitySelect]);

    useEffect(() => {
        if (!mapDiv.current) return;

        // basemap from AIPSI.html
        const basemap = theme === 'dark' ? "dark-gray-vector" : "streets-navigation-vector";

        const map = new Map({
            basemap: basemap
        });

        const view = new MapView({
            container: mapDiv.current,
            map: map,
            center: [78.9629, 15.5937], // India center
            zoom: 4.5,
            constraints: {
                rotationEnabled: false,
                minZoom: 3,
                maxZoom: 10
            },
            ui: {
                components: [] // No UI elements to keep it clean and locked
            }
        });

        // RESTRICT NAVIGATION: Lock the map as requested
        view.on("drag", (event) => {
            event.stopPropagation();
        });
        view.on("mouse-wheel", (event) => {
            event.stopPropagation();
        });
        view.on("double-click", (event) => {
            event.stopPropagation();
        });
        view.on("key-down", (event) => {
            const forbiddenKeys = ["+", "-", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
            if (forbiddenKeys.includes(event.key)) {
                event.stopPropagation();
            }
        });

        viewRef.current = view;

        view.when(() => {
            // Add city markers once view is ready
            const cityGraphics = esriCities.map(city => {
                const point = new Point({
                    longitude: city.coords[0],
                    latitude: city.coords[1]
                });

                const color = city.severity === 'high' ? "#ef4444" :
                    city.severity === 'medium' ? "#f59e0b" : "#10b981";

                // Pin symbol with anchor emoji
                const pinSymbol = {
                    type: "simple-marker",
                    path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
                    color: color,
                    size: 32,
                    outline: { color: "black", width: 1 },
                    yoffset: 16
                };

                const textSymbol = {
                    type: "text",
                    color: "white",
                    text: "⚓",
                    font: {
                        size: 10,
                        weight: "bold"
                    },
                    yoffset: 20,
                    horizontalAlignment: "center"
                };

                const baseGraphic = new Graphic({
                    geometry: point,
                    symbol: pinSymbol as any,
                    attributes: { name: city.name, type: 'city-hit' }
                });

                const textGraphic = new Graphic({
                    geometry: point,
                    symbol: textSymbol as any,
                    attributes: { name: city.name, type: 'city' }
                });

                return [baseGraphic, textGraphic];
            }).flat();

            view.graphics.addMany(cityGraphics);

            // Fetch and add real-time hazards
            apiClient.get('/api/map/layer/hazards').then(res => {
                const hazards = res.data;
                if (hazards.features) {
                    const hazardGraphics = hazards.features.map((feature: any) => {
                        const point = new Point({
                            longitude: feature.geometry.coordinates[0],
                            latitude: feature.geometry.coordinates[1]
                        });

                        const severity = feature.properties.severity.toLowerCase();
                        const color = severity === 'severe' || severity === 'high' ? "#ef4444" :
                            severity === 'moderate' ? "#f59e0b" : "#10b981";

                        return new Graphic({
                            geometry: point,
                            symbol: {
                                type: "simple-marker",
                                color: color,
                                outline: { color: "black", width: 1 },
                                size: severity === 'severe' || severity === 'high' ? 20 : 12
                            } as any,
                            attributes: {
                                name: `${feature.properties.type.toUpperCase()}`,
                                type: 'hazard',
                                full_data: feature.properties
                            }
                        });
                    });
                    view.graphics.addMany(hazardGraphics);
                }
            }).catch(err => console.error("Failed to fetch map hazards:", err));
        });

        // Click handler - Quick response
        view.on("click", (event: any) => {
            view.hitTest(event).then((response: any) => {
                const results = response.results;
                if (results.length > 0) {
                    const graphicResult = results.find(
                        (result: any) => result.graphic && result.graphic.attributes?.name
                    );

                    if (graphicResult && graphicResult.graphic.attributes.type?.startsWith('city')) {
                        const cityName = graphicResult.graphic.attributes.name;
                        onCitySelectRef.current(cityName);
                    }
                }
            });
        });

        return () => {
            if (viewRef.current) {
                viewRef.current.destroy();
                viewRef.current = null;
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [theme]); // Intentionally omitting onCitySelect to prevent map recreation

    return (
        <div className="relative w-full h-full cursor-pointer">
            <div ref={mapDiv} className="w-full h-full" />
            {/* Transparent inset border overlay to hide ESRI's blue focus ring */}
            <div
                className="absolute inset-0 pointer-events-none z-50"
                style={{ boxShadow: 'inset 0 0 0 2px var(--background, #fff)' }}
            />
        </div>
    );
};


export default EsriMap;
