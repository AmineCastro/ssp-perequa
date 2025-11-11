import React, { useState, useMemo, useEffect } from 'react';
import { Perimeter, Nursery, SatisfactionStatus } from '../types';
import SatisfactionModal from './SatisfactionModal';
import { CheckCircleIcon, XCircleIcon, ZapIcon, ChevronDownIcon, ChevronUpIcon } from './icons';
import { calculateDistance } from '../services/distanceService';
import { provinceCoordinates } from '../data/provinces';

interface PerimetersDashboardProps {
  perimeters: Perimeter[];
  nurseries: Nursery[];
  onUpdate: (
    perimeterUpdates: { id: string; satisfied: number; assigned: { nurseryId: string; quantity: number; }[] }[],
    nurseryUpdates: { id: string; newStock: number }[]
  ) => void;
  onGenerateScenario: (selectedPerimeters: Perimeter[]) => void;
}

// --- ExpandedPerimeterView Component ---
const ExpandedPerimeterView: React.FC<{ perimeter: Perimeter; nurseries: Nursery[] }> = ({ perimeter, nurseries }) => {
    const closestNurseries = useMemo(() => {
        const pLat = perimeter.latitude ?? provinceCoordinates[perimeter.dpanef]?.latitude;
        const pLon = perimeter.longitude ?? provinceCoordinates[perimeter.dpanef]?.longitude;

        if (pLat === undefined || pLon === undefined) {
            return { hasLocation: false, nurseries: [] };
        }

        const sortedNurseries = nurseries
            .filter(n => n.species === perimeter.species && n.currentStock > 0)
            .map(n => {
                const nLat = n.latitude ?? provinceCoordinates[n.province]?.latitude;
                const nLon = n.longitude ?? provinceCoordinates[n.province]?.longitude;
                const distance = calculateDistance(pLat, pLon, nLat, nLon);
                return { ...n, distance };
            })
            .filter(n => n.distance !== null)
            .sort((a, b) => a.distance! - b.distance!)
            .slice(0, 5);
        
        return { hasLocation: true, nurseries: sortedNurseries };
    }, [perimeter, nurseries]);

    return (
        <div className="p-4 bg-zinc-800 rounded-md">
            <h4 className="text-lg font-semibold text-zinc-300 mb-3">
                5 Pépinières les plus proches pour <span className="text-white font-bold">{perimeter.species}</span>
            </h4>
            {!closestNurseries.hasLocation ? (
                <p className="text-zinc-400">Localisation du périmètre ({perimeter.dpanef}) inconnue, impossible de calculer les distances.</p>
            ) : closestNurseries.nurseries.length > 0 ? (
                <ul className="space-y-2">
                    {closestNurseries.nurseries.map(n => (
                        <li key={n.id} className="grid grid-cols-3 gap-4 items-center p-2 bg-zinc-900 rounded shadow-sm">
                            <div className="col-span-2">
                                <p className="font-semibold text-white">{n.name} <span className="text-sm text-zinc-400">({n.province})</span></p>
                                <p className="text-xs text-zinc-400">Stock: {n.currentStock.toLocaleString()} plants</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-white text-lg">{Math.round(n.distance!)} km</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-zinc-400">Aucune pépinière avec du stock disponible pour cette espèce.</p>
            )}
        </div>
    );
};
// --- End ExpandedPerimeterView Component ---

// --- AvailableStock Component ---
interface AvailableStockProps {
  selectedPerimeters: Perimeter[];
  nurseries: Nursery[];
}
type NurseryForDisplay = Nursery & { distance: number | null; isLocal: boolean; };

const AvailableStock: React.FC<AvailableStockProps> = ({ selectedPerimeters, nurseries }) => {
  const [selectedSpecies, setSelectedSpecies] = useState<string>('');

  const { speciesWithDemand, nurseriesBySpecies } = useMemo(() => {
    // 1. Get species from selected perimeters
    const speciesDemand = new Map<string, number>();
    selectedPerimeters.forEach(p => {
        const needed = p.demand - p.satisfied;
        if (needed > 0) {
            speciesDemand.set(p.species, (speciesDemand.get(p.species) || 0) + needed);
        }
    });

    // 2. Calculate perimeters centroid
    const { latSum, lonSum, count } = selectedPerimeters.reduce(
        (acc, p) => {
            const pLat = p.latitude ?? provinceCoordinates[p.dpanef]?.latitude;
            const pLon = p.longitude ?? provinceCoordinates[p.dpanef]?.longitude;
            if (pLat && pLon) {
                acc.latSum += pLat;
                acc.lonSum += pLon;
                acc.count++;
            }
            return acc;
        },
        { latSum: 0, lonSum: 0, count: 0 }
    );
    const centroid = count > 0 ? { lat: latSum / count, lon: lonSum / count } : null;
    
    // 3. Group and sort nurseries
    const perimeterDranefs = new Set(selectedPerimeters.map(p => p.dranef));
    const groupedBySpecies = new Map<string, NurseryForDisplay[]>();

    nurseries.forEach(n => {
        if (n.currentStock > 0 && speciesDemand.has(n.species)) {
            const nLat = n.latitude ?? provinceCoordinates[n.province]?.latitude;
            const nLon = n.longitude ?? provinceCoordinates[n.province]?.longitude;
            const distance = centroid && nLat && nLon ? calculateDistance(centroid.lat, centroid.lon, nLat, nLon) : null;
            const isLocal = perimeterDranefs.has(n.dranef);
            
            const nurseryForDisplay = { ...n, distance, isLocal };

            if (!groupedBySpecies.has(n.species)) {
                groupedBySpecies.set(n.species, []);
            }
            groupedBySpecies.get(n.species)!.push(nurseryForDisplay);
        }
    });
    
    groupedBySpecies.forEach((nurseryList) => {
        nurseryList.sort((a, b) => {
            if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1;
            if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
            if (a.distance !== null) return -1;
            if (b.distance !== null) return 1;
            return b.currentStock - a.currentStock;
        });
    });

    return { 
      speciesWithDemand: Array.from(speciesDemand.keys()).sort(),
      nurseriesBySpecies: groupedBySpecies
    };
  }, [selectedPerimeters, nurseries]);
  
  useEffect(() => {
    if (speciesWithDemand.length > 0 && !speciesWithDemand.includes(selectedSpecies)) {
      setSelectedSpecies(speciesWithDemand[0]);
    }
    if(speciesWithDemand.length === 0) {
        setSelectedSpecies('');
    }
  }, [speciesWithDemand, selectedSpecies]);

  const displayedNurseries = nurseriesBySpecies.get(selectedSpecies) || [];

  return (
    <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg mb-6">
      <div className="flex flex-wrap items-center mb-2">
        <h2 className="text-xl font-bold text-white mr-4">1. Stock Disponible</h2>
        <div className="flex items-center space-x-2 flex-wrap">
            <span className="font-semibold text-zinc-300">Espèce:</span>
            {speciesWithDemand.map(species => (
              <button 
                key={species} 
                onClick={() => setSelectedSpecies(species)}
                className={`px-4 py-1 my-1 rounded-full text-sm font-medium transition ${selectedSpecies === species ? 'bg-white text-black shadow' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
              >
                {species}
              </button>
            ))}
        </div>
      </div>
      <p className="text-sm text-zinc-400 mb-6">En sélectionnant le(s) périmètre(s), les lots de stock de l'espèce concernée s'affichent dans la partie supérieure de l'écran. Ils sont présentés par pépinière, numéro de marché, type de stock et année de livraison.</p>

      {displayedNurseries.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedNurseries.map(n => (
            <div key={n.id} className="rounded-lg shadow-md overflow-hidden bg-black border border-zinc-800 flex flex-col">
              <div className="bg-zinc-800 text-white font-bold p-3 text-center text-lg">
                {n.name}
              </div>
              <div className="bg-zinc-600 text-white text-sm font-semibold p-2 text-center" title="Distance approximative du centre des périmètres sélectionnés">
                Distance : {n.distance !== null ? `${Math.round(n.distance)} km` : 'Inconnue'}
              </div>
              <div className="p-4 flex-grow flex flex-col items-center justify-center relative">
                <div className="absolute top-2 right-2 bg-zinc-700 text-zinc-300 text-xs px-2 py-1 rounded-full">{n.contractRef}</div>
                <div className="bg-zinc-900 rounded-md p-4 w-full text-center shadow-inner mt-4">
                  <p className="text-zinc-400 text-sm">Réf. {n.contractRef}</p>
                  <p className="text-3xl font-bold text-white my-1">{n.currentStock.toLocaleString()}</p>
                  <p className="text-zinc-400">plants</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-zinc-500 bg-black rounded-lg">
          {selectedSpecies ? 
            <p>Aucun stock disponible pour l'espèce "{selectedSpecies}" dans les pépinières.</p> :
            <p>Sélectionnez un ou plusieurs périmètres pour voir les stocks disponibles.</p>
          }
        </div>
      )}
    </div>
  );
};
// --- End AvailableStock Component ---

const getStatusBadge = (status: SatisfactionStatus) => {
    switch (status) {
        case 'Satisfait':
            return <span className="flex items-center text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full bg-green-900/50 text-green-400"><CheckCircleIcon className="w-3 h-3 mr-1"/>{status}</span>;
        case 'Non Satisfait':
            return <span className="flex items-center text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full bg-red-900/50 text-red-400"><XCircleIcon className="w-3 h-3 mr-1"/>{status}</span>;
    }
};

const PerimetersDashboard: React.FC<PerimetersDashboardProps> = ({ perimeters, nurseries, onUpdate, onGenerateScenario }) => {
  const [selectedPerimeterIds, setSelectedPerimeterIds] = useState<Set<string>>(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedPerimeterId, setExpandedPerimeterId] = useState<string | null>(null);
  
  const [filterDranef, setFilterDranef] = useState('all');
  const [filterDpanef, setFilterDpanef] = useState('all');
  const [filterSpecies, setFilterSpecies] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const selectedPerimeters = useMemo(() => perimeters.filter(p => selectedPerimeterIds.has(p.id)), [perimeters, selectedPerimeterIds]);

  const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.dranef)))], [perimeters]);
  const dpanefOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.filter(p => filterDranef === 'all' || p.dranef === filterDranef).map(p => p.dpanef)))], [perimeters, filterDranef]);
  const speciesOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.species)))], [perimeters]);
  const statusOptions: ('all' | SatisfactionStatus)[] = ['all', 'Non Satisfait', 'Satisfait'];


  const filteredPerimeters = useMemo(() => {
    return perimeters.filter(p => 
      (filterDranef === 'all' || p.dranef === filterDranef) &&
      (filterDpanef === 'all' || p.dpanef === filterDpanef) &&
      (filterSpecies === 'all' || p.species === filterSpecies) &&
      (filterStatus === 'all' || p.status === filterStatus)
    );
  }, [perimeters, filterDranef, filterDpanef, filterSpecies, filterStatus]);

  const handleSelect = (id: string) => {
    setSelectedPerimeterIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedPerimeterIds(new Set(filteredPerimeters.map(p => p.id)));
    } else {
      setSelectedPerimeterIds(new Set());
    }
  };

  const handleToggleExpand = (id: string) => {
    setExpandedPerimeterId(prev => (prev === id ? null : id));
  };
  
  const handleGenerateScenario = () => {
    if (selectedPerimeters.length > 0) {
      onGenerateScenario(selectedPerimeters);
    }
  };

  return (
    <div>
      {selectedPerimeterIds.size > 0 && <AvailableStock selectedPerimeters={selectedPerimeters} nurseries={nurseries} />}

      <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg">
        <h2 className="text-xl font-bold text-white mb-4">2. Sélectionner les Besoins & Réserver</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 p-4 bg-black rounded-lg">
          <select value={filterDranef} onChange={e => { setFilterDranef(e.target.value); setFilterDpanef('all'); }} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
            <option value="all">Toutes les DRANEF</option>
            {dranefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterDpanef} onChange={e => setFilterDpanef(e.target.value)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
            <option value="all">Toutes les DPANEF</option>
            {dpanefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterSpecies} onChange={e => setFilterSpecies(e.target.value)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
            <option value="all">Toutes les Espèces</option>
            {speciesOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
            {statusOptions.map(o => <option key={o} value={o}>{o === 'all' ? 'Tous les statuts' : o}</option>)}
          </select>
        </div>

        <div className="flex justify-between items-center mb-4">
          <span className="text-zinc-400">{selectedPerimeterIds.size} périmètre(s) sélectionné(s)</span>
          <div className="flex space-x-2">
            <button
              onClick={handleGenerateScenario}
              disabled={selectedPerimeterIds.size === 0}
              className="flex items-center px-4 py-2 bg-white text-black rounded-md font-semibold disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed hover:bg-zinc-200 transition"
              title="Générer un scénario d'attribution automatique et le visualiser dans le rapport"
            >
              <ZapIcon className="h-5 w-5 mr-2" />
              Générer Scénario
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              disabled={selectedPerimeterIds.size === 0}
              className="px-4 py-2 bg-white text-black rounded-md font-semibold disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed hover:bg-zinc-200 transition"
            >
              Attribuer des Plants
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-zinc-400">
            <thead className="text-xs text-zinc-400 uppercase bg-zinc-800">
              <tr>
                <th scope="col" className="p-4"><input type="checkbox" onChange={handleSelectAll} checked={filteredPerimeters.length > 0 && selectedPerimeterIds.size === filteredPerimeters.length} className="bg-zinc-700 border-zinc-500"/></th>
                <th scope="col" className="px-2 py-3 w-12"></th>
                <th scope="col" className="px-6 py-3">DRANEF / DPANEF</th>
                <th scope="col" className="px-6 py-3">Nom du Périmètre</th>
                <th scope="col" className="px-6 py-3">Espèce</th>
                <th scope="col" className="px-6 py-3 text-right">Demande</th>
                <th scope="col" className="px-6 py-3 text-right">Satisfait</th>
                <th scope="col" className="px-6 py-3 text-center">Progression</th>
                <th scope="col" className="px-6 py-3">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredPerimeters.map(p => {
                const progress = p.demand > 0 ? (p.satisfied / p.demand) * 100 : 100;
                return (
                <React.Fragment key={p.id}>
                  <tr className={`hover:bg-zinc-800 ${expandedPerimeterId === p.id ? 'border-b-0 border-zinc-700' : 'border-b border-zinc-700'}`}>
                    <td className="w-4 p-4"><input type="checkbox" checked={selectedPerimeterIds.has(p.id)} onChange={() => handleSelect(p.id)} className="bg-zinc-700 border-zinc-500"/></td>
                    <td className="px-2 py-4">
                      <button onClick={() => handleToggleExpand(p.id)} className="p-1 rounded-full hover:bg-zinc-700" title="Afficher les pépinières proches">
                        {expandedPerimeterId === p.id ? <ChevronUpIcon className="h-5 w-5"/> : <ChevronDownIcon className="h-5 w-5"/>}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{p.dranef}</div>
                      <div className="text-zinc-400">{p.dpanef}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">{p.name}</td>
                    <td className="px-6 py-4">{p.species}</td>
                    <td className="px-6 py-4 text-right font-mono">{p.demand.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-mono">{p.satisfied.toLocaleString()}</td>
                    <td className="px-6 py-4">
                        <div className="w-full bg-zinc-700 rounded-full h-2.5">
                            <div className="bg-white h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                        </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(p.status)}</td>
                  </tr>
                  {expandedPerimeterId === p.id && (
                  <tr className="border-b border-zinc-700">
                    <td colSpan={9} className="p-0">
                      <div className="p-4 bg-zinc-800">
                        <ExpandedPerimeterView perimeter={p} nurseries={nurseries} />
                      </div>
                    </td>
                  </tr>
                  )}
                </React.Fragment>
              )})}
            </tbody>
          </table>
          {filteredPerimeters.length === 0 && <p className="text-center text-zinc-500 py-8">Aucun périmètre ne correspond aux filtres actuels.</p>}
        </div>
        {isModalOpen && (
          <SatisfactionModal
            perimeters={selectedPerimeters}
            nurseries={nurseries}
            onClose={() => {setIsModalOpen(false); setSelectedPerimeterIds(new Set())}}
            onConfirm={onUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default PerimetersDashboard;