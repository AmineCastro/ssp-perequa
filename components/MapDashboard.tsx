import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Nursery } from '../types';
import { provinceCoordinates } from '../data/provinces';

declare global {
  interface Window {
    google?: any;
    initMap?: () => void;
  }
}

let googleMapsPromise: Promise<void> | null = null;

const loadGoogleMapsApi = (): Promise<void> => {
    if (!googleMapsPromise) {
        googleMapsPromise = new Promise<void>((resolve, reject) => {
            if (window.google && window.google.maps) {
                return resolve();
            }

            const apiKey = process.env.API_KEY;
            if (!apiKey) {
                const errorMsg = "Clé API Google Maps manquante. Veuillez vous assurer que la variable d'environnement API_KEY est configurée.";
                console.error(errorMsg);
                return reject(new Error(errorMsg));
            }

            window.initMap = () => {
                resolve();
                delete window.initMap;
            };

            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=marker&callback=initMap`;
            script.async = true;
            script.defer = true;
            script.onerror = (error) => {
                console.error("Le script Google Maps n'a pas pu se charger.", error);
                reject(new Error("Impossible de charger le script Google Maps. Vérifiez que la clé API est valide et que votre connexion internet fonctionne."));
                googleMapsPromise = null; 
                delete window.initMap;
            };
            document.head.appendChild(script);
        });
    }
    return googleMapsPromise;
};

interface MapDashboardProps {
  nurseries: Nursery[];
}

const MapDashboard: React.FC<MapDashboardProps> = ({ nurseries }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const [map, setMap] = useState<any | null>(null);
    const [isApiLoaded, setIsApiLoaded] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);
    const markersRef = useRef<any[]>([]);
    const infoWindowRef = useRef<any | null>(null);
    
    const [filterDranef, setFilterDranef] = useState('all');
    const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(nurseries.map(n => n.dranef).sort()))], [nurseries]);

    useEffect(() => {
        let isMounted = true;
        
        loadGoogleMapsApi()
            .then(() => { if (isMounted) setIsApiLoaded(true); })
            .catch((err) => { 
                if (isMounted) {
                    setApiError(err.message || "Une erreur inconnue est survenue lors du chargement de la carte.");
                }
            });

        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        if (isApiLoaded && mapRef.current && !map) {
            const newMap = new window.google.maps.Map(mapRef.current, {
                center: { lat: 31.7917, lng: -7.0926 }, // Centre du Maroc
                zoom: 6,
                mapId: 'ANEF_FOREST_MAP'
            });
            setMap(newMap);
            infoWindowRef.current = new window.google.maps.InfoWindow();
        }
    }, [isApiLoaded, map]);
    
    const filteredNurseries = useMemo(() => {
        return nurseries.filter(n => filterDranef === 'all' || n.dranef === filterDranef);
    }, [nurseries, filterDranef]);

    useEffect(() => {
        if (!map || !window.google) return;

        markersRef.current.forEach(marker => marker.map = null);
        markersRef.current = [];
        
        const newMarkers: any[] = [];
        const bounds = new window.google.maps.LatLngBounds();
        let locationsFound = 0;

        filteredNurseries.forEach(nursery => {
            const lat = nursery.latitude ?? provinceCoordinates[nursery.province]?.latitude ?? provinceCoordinates[nursery.province.toUpperCase()]?.latitude;
            const lng = nursery.longitude ?? provinceCoordinates[nursery.province]?.longitude ?? provinceCoordinates[nursery.province.toUpperCase()]?.longitude;

            if (lat && lng) {
                locationsFound++;
                const position = { lat, lng };
                bounds.extend(position);

                const nurseryPin = new window.google.maps.marker.PinElement({
                    background: '#10B981',
                    borderColor: '#047857',
                    glyphColor: '#ffffff',
                });
                
                const marker = new window.google.maps.marker.AdvancedMarkerElement({
                    position,
                    map,
                    title: nursery.name,
                    content: nurseryPin.element,
                });

                marker.addListener('click', () => {
                    const contentString = `
                        <div style="font-family: sans-serif; padding: 8px; max-width: 250px;">
                            <h3 style="font-weight: bold; font-size: 1.1rem; margin: 0 0 8px 0; color: #047857;">${nursery.name}</h3>
                            <p style="margin: 0 0 4px 0;"><strong>DRANEF:</strong> ${nursery.dranef}</p>
                            <p style="margin: 0 0 4px 0;"><strong>Province:</strong> ${nursery.province}</p>
                            <p style="margin: 0 0 4px 0;"><strong>Espèce:</strong> ${nursery.species}</p>
                            <p style="margin: 0;"><strong>Stock (ce lot):</strong> ${nursery.currentStock.toLocaleString()}</p>
                        </div>
                    `;
                    if (infoWindowRef.current) {
                        infoWindowRef.current.setContent(contentString);
                        infoWindowRef.current.open({ anchor: marker, map });
                    }
                });
                newMarkers.push(marker);
            }
        });
        markersRef.current = newMarkers;

        if (locationsFound > 1) {
            map.fitBounds(bounds);
        } else if (locationsFound === 1) {
            map.setCenter(bounds.getCenter());
            map.setZoom(10);
        }

    }, [map, filteredNurseries]);
    
    if (apiError) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-lg flex justify-center items-center h-96">
                <div className="text-center text-red-600 bg-red-50 p-4 rounded-md">
                    <h3 className="font-bold text-lg mb-2">Erreur de Carte</h3>
                    <p>{apiError}</p>
                </div>
            </div>
        );
    }

    if (!isApiLoaded) {
        return (
            <div className="bg-white p-6 rounded-lg shadow-lg flex justify-center items-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Chargement de la carte...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Carte des Pépinières</h2>
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                <label htmlFor="dranef-filter" className="block text-sm font-medium text-gray-700 mb-1">Filtrer par DRANEF</label>
                <select id="dranef-filter" value={filterDranef} onChange={e => setFilterDranef(e.target.value)} className="w-full md:w-1/4 p-2 border rounded-md bg-white shadow-sm">
                    <option value="all">Toutes les DRANEF</option>
                    {dranefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
                </select>
            </div>
            <div ref={mapRef} className="w-full h-[65vh] rounded-lg border" />
        </div>
    );
};

export default MapDashboard;