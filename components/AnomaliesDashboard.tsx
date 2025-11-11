import React, { useMemo, useState } from 'react';
import { Perimeter, Nursery } from '../types';
import { AlertTriangleIcon } from './icons';

interface AnomaliesDashboardProps {
  perimeters: Perimeter[];
  nurseries: Nursery[];
}

interface Anomaly {
    dranef: string;
    species: string;
    remainingDemand: number;
    stockInDranef: number;
    deficit: number;
}

const AnomaliesDashboard: React.FC<AnomaliesDashboardProps> = ({ perimeters, nurseries }) => {
    const allAnomalies = useMemo(() => {
        // 1. Calculate remaining demand for unsatisfied perimeters by DRANEF and species
        const demandMap = new Map<string, number>(); // key: 'dranef:species'
        perimeters.forEach(p => {
            if (p.status === 'Non Satisfait') {
                const key = `${p.dranef}:${p.species}`;
                const remainingDemand = p.demand - p.satisfied;
                demandMap.set(key, (demandMap.get(key) || 0) + remainingDemand);
            }
        });

        // 2. Calculate available stock by DRANEF and species
        const stockMap = new Map<string, number>(); // key: 'dranef:species'
        nurseries.forEach(n => {
            const key = `${n.dranef}:${n.species}`;
            stockMap.set(key, (stockMap.get(key) || 0) + n.currentStock);
        });

        // 3. Identify anomalies where demand > stock in the same DRANEF
        const anomaliesList: Anomaly[] = [];
        demandMap.forEach((demand, key) => {
            const [dranef, species] = key.split(':', 2);
            const stock = stockMap.get(key) || 0;
            if (demand > stock) {
                anomaliesList.push({
                    dranef,
                    species,
                    remainingDemand: demand,
                    stockInDranef: stock,
                    deficit: demand - stock,
                });
            }
        });

        return anomaliesList.sort((a, b) => a.dranef.localeCompare(b.dranef) || a.species.localeCompare(b.species));
    }, [perimeters, nurseries]);

    const [filterDranef, setFilterDranef] = useState('all');
    const [filterSpecies, setFilterSpecies] = useState('all');

    const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(allAnomalies.map(a => a.dranef)))], [allAnomalies]);
    const speciesOptions = useMemo(() => ['all', ...Array.from(new Set(allAnomalies.map(a => a.species)))], [allAnomalies]);

    const filteredAnomalies = useMemo(() => {
        return allAnomalies.filter(a => 
            (filterDranef === 'all' || a.dranef === filterDranef) &&
            (filterSpecies === 'all' || a.species === filterSpecies)
        );
    }, [allAnomalies, filterDranef, filterSpecies]);

    const anomaliesByDranef = useMemo(() => {
        const grouped = new Map<string, Anomaly[]>();
        filteredAnomalies.forEach(anomaly => {
            if (!grouped.has(anomaly.dranef)) {
                grouped.set(anomaly.dranef, []);
            }
            grouped.get(anomaly.dranef)!.push(anomaly);
        });
        return new Map([...grouped.entries()].sort());
    }, [filteredAnomalies]);


    if (perimeters.length === 0) {
        return (
            <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg text-center text-zinc-500">
                <h2 className="text-2xl font-bold text-white mb-4">Anomalies de Stock</h2>
                <p>Aucune donnée à afficher. Veuillez commencer par importer un fichier.</p>
            </div>
        );
    }

    return (
        <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg space-y-6">
            <div className="flex items-center space-x-3">
                <AlertTriangleIcon className="h-8 w-8 text-yellow-400" />
                <div>
                    <h2 className="text-2xl font-bold text-white">Rapport d'Anomalies de Stock</h2>
                    <p className="text-zinc-400">Ce rapport identifie les espèces dont la demande non satisfaite dans une DRANEF dépasse le stock total disponible dans cette même DRANEF.</p>
                </div>
            </div>

            {allAnomalies.length > 0 && (
                <div className="p-4 bg-black rounded-lg">
                    <h3 className="font-semibold text-lg mb-3 text-zinc-300">Filtres</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <select value={filterDranef} onChange={e => setFilterDranef(e.target.value)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
                            <option value="all">Toutes les DRANEF</option>
                            {dranefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                        <select value={filterSpecies} onChange={e => setFilterSpecies(e.target.value)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
                            <option value="all">Toutes les Espèces</option>
                            {speciesOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>
                </div>
            )}

            {allAnomalies.length === 0 ? (
                <div className="text-center py-12 text-zinc-400 bg-green-900/50 rounded-lg">
                     <p className="text-lg font-semibold text-green-400">Aucune anomalie critique détectée.</p>
                     <p className="mt-2">Toutes les demandes non satisfaites peuvent potentiellement être couvertes par les stocks locaux de leur DRANEF.</p>
                </div>
            ) : anomaliesByDranef.size === 0 ? (
                <div className="text-center py-12 text-zinc-500 bg-black rounded-lg">
                    <p className="text-lg font-semibold">Aucune anomalie ne correspond à vos filtres.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {Array.from(anomaliesByDranef.entries()).map(([dranef, anomalies]) => (
                        <div key={dranef} className="bg-black p-4 rounded-lg shadow-sm">
                            <h3 className="text-xl font-semibold text-white border-b border-zinc-700 pb-2 mb-3">{dranef}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {anomalies.map(anomaly => (
                                    <div key={anomaly.species} className="bg-zinc-800 border border-red-900/50 rounded-lg p-4 shadow-md">
                                        <p className="font-bold text-lg text-red-400">{anomaly.species}</p>
                                        <div className="mt-2 space-y-1 text-sm text-zinc-300">
                                            <div className="flex justify-between">
                                                <span>Besoin restant:</span>
                                                <span className="font-mono font-semibold">{anomaly.remainingDemand.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>Stock local (DRANEF):</span>
                                                <span className="font-mono font-semibold">{anomaly.stockInDranef.toLocaleString()}</span>
                                            </div>
                                            <hr className="my-1 border-zinc-600"/>
                                            <div className="flex justify-between font-bold text-red-400">
                                                <span>Déficit local:</span>
                                                <span className="font-mono">{anomaly.deficit.toLocaleString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AnomaliesDashboard;