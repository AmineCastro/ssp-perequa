import React, { useState, useMemo } from 'react';
import { provinceCoordinates } from '../data/provinces';

const CoordinatesDashboard: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');

    const coordinatesList = useMemo(() => {
        const uniqueCoordinates = new Map<string, { name: string; latitude: number; longitude: number }>();
        const addedNames = new Set<string>();

        Object.entries(provinceCoordinates)
            .sort(([a], [b]) => a.localeCompare(b))
            .forEach(([name, coords]) => {
                const lowerName = name.toLowerCase();
                if (addedNames.has(lowerName) || name.toUpperCase() === name && name.toLowerCase() !== name) {
                    return;
                }
                
                const key = `${coords.latitude},${coords.longitude}`;
                if (!uniqueCoordinates.has(key)) {
                    uniqueCoordinates.set(key, { name, ...coords });
                    addedNames.add(lowerName);
                }
            });

        let sortedList = Array.from(uniqueCoordinates.values()).sort((a, b) => a.name.localeCompare(b.name));
        
        if (searchTerm) {
            sortedList = sortedList.filter(item => 
                item.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return sortedList;

    }, [searchTerm]);
    

    return (
        <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-4">Coordonnées des DPANEF</h2>
            <p className="text-zinc-400 mb-6">Liste de référence des coordonnées géographiques des provinces (DPANEF) utilisées pour le calcul des distances.</p>
            
            <div className="mb-6">
                <input 
                    type="text"
                    placeholder="Rechercher une province..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-md p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white shadow-sm focus:ring-white focus:border-white"
                />
            </div>

            <div className="overflow-auto max-h-[60vh] pr-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                    {coordinatesList.map(({ name, latitude, longitude }) => (
                        <div key={name} className="py-2 border-b border-zinc-700">
                            <p className="font-semibold text-white">{name}</p>
                            <p className="font-mono text-sm text-zinc-400">{latitude.toFixed(6)}, {longitude.toFixed(6)}</p>
                        </div>
                    ))}
                </div>
                {coordinatesList.length === 0 && (
                    <p className="text-center text-zinc-500 py-8">Aucune province trouvée.</p>
                )}
            </div>
        </div>
    );
};

export default CoordinatesDashboard;