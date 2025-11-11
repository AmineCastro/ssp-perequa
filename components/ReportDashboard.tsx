import React, { useState, useMemo } from 'react';
import { Perimeter, Nursery, AssignedNursery } from '../types';
import { exportAllocationsToExcel } from '../services/exportService';
import { DownloadIcon, CheckCircleIcon, XCircleIcon, ChevronDownIcon, ChevronUpIcon } from './icons';
import { calculateDistance } from '../services/distanceService';
import { provinceCoordinates } from '../data/provinces';

interface ReportDashboardProps {
  perimeters: Perimeter[];
  nurseries: Nursery[];
  isScenario?: boolean;
  onApplyScenario?: () => void;
  onCancelScenario?: () => void;
  originalPerimeters?: Perimeter[];
  originalNurseries?: Nursery[];
}

// --- ScenarioDetails Component ---
const ScenarioDetails: React.FC<{
  scenarioPerimeters: Perimeter[];
  originalPerimeters: Perimeter[];
  scenarioNurseries: Nursery[];
}> = ({ scenarioPerimeters, originalPerimeters, scenarioNurseries }) => {
    
    const [expandedPerimeter, setExpandedPerimeter] = useState<string | null>(null);

    const originalPerimetersMap = useMemo(() => new Map(originalPerimeters.map(p => [p.id, p])), [originalPerimeters]);

    const nurseryMap = useMemo(() => new Map(scenarioNurseries.map(n => [n.id, n])), [scenarioNurseries]);

    const { updatedPerimeters, totalPlantsAssigned } = useMemo(() => {
        let totalAssigned = 0;
        const updates = scenarioPerimeters.map(p => {
            const originalP = originalPerimetersMap.get(p.id);
            if (!originalP || p.satisfied <= originalP.satisfied) return null;

            const originalAssignments = new Map(originalP.assignedNurseries.map(a => [a.nurseryId, a.quantity]));
            
            const newAssignments: AssignedNursery[] = p.assignedNurseries.map(currentA => {
                const originalQty = originalAssignments.get(currentA.nurseryId) || 0;
                const newQty = currentA.quantity - originalQty;
                return newQty > 0 ? { ...currentA, quantity: newQty } : null;
            }).filter((a): a is AssignedNursery => a !== null);
            
            if (newAssignments.length === 0) return null;
            
// FIX: Explicitly type the 'sum' accumulator to prevent arithmetic operation errors with inferred types.
            totalAssigned += newAssignments.reduce((sum: number, a) => sum + a.quantity, 0);

            // Find alternative nurseries
            const alternatives = scenarioNurseries
                .filter(n => n.species === p.species && n.currentStock > 0 && !newAssignments.some(a => a.nurseryId === n.id))
                .map(n => {
                    const pLat = p.latitude ?? provinceCoordinates[p.dpanef]?.latitude;
                    const pLon = p.longitude ?? provinceCoordinates[p.dpanef]?.longitude;
                    const nLat = n.latitude ?? provinceCoordinates[n.province]?.latitude;
                    const nLon = n.longitude ?? provinceCoordinates[n.province]?.longitude;
                    const distance = calculateDistance(pLat, pLon, nLat, nLon);
                    return { ...n, distance };
                })
                .sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
                .slice(0, 5);

            return {
                ...p,
                newlySatisfied: p.satisfied - originalP.satisfied,
                newAssignments,
                alternatives
            };
        }).filter((p): p is NonNullable<typeof p> => p !== null);

        return { updatedPerimeters: updates, totalPlantsAssigned: totalAssigned };
    }, [scenarioPerimeters, originalPerimetersMap, scenarioNurseries]);
    
    if (updatedPerimeters.length === 0) {
        return (
            <div className="bg-yellow-900/50 border-l-4 border-yellow-500 text-yellow-300 p-4 rounded-md">
                <p className="font-bold">Aucune modification dans ce scénario.</p>
                <p>Le scénario n'a pas pu satisfaire de nouvelles demandes avec le stock disponible.</p>
            </div>
        );
    }
    
    return (
        <div className="p-4 bg-black rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">Détails des attributions du scénario</h3>
            <div className="text-sm text-zinc-400 mb-4 flex space-x-6">
                <span><strong>Périmètres affectés :</strong> {updatedPerimeters.length}</span>
                <span><strong>Plants assignés :</strong> {totalPlantsAssigned.toLocaleString()}</span>
            </div>
            <div className="space-y-2">
                {updatedPerimeters.map(p => (
                    <div key={p.id} className="bg-zinc-800 rounded-md shadow-sm border border-zinc-700">
                        <button className="w-full flex justify-between items-center p-3 text-left" onClick={() => setExpandedPerimeter(expandedPerimeter === p.id ? null : p.id)}>
                            <div>
                                <p className="font-semibold text-white">{p.name} <span className="text-zinc-400 font-normal">({p.dpanef})</span></p>
                                <p className="text-sm text-green-400">
                                    +{p.newlySatisfied.toLocaleString()} plants de <span className="font-medium">{p.species}</span>
                                </p>
                            </div>
                            {expandedPerimeter === p.id ? <ChevronUpIcon className="h-5 w-5"/> : <ChevronDownIcon className="h-5 w-5"/>}
                        </button>
                        {expandedPerimeter === p.id && (
                            <div className="p-4 border-t border-zinc-700 bg-zinc-900">
                                <h4 className="font-semibold text-zinc-300 mb-2">Sources proposées :</h4>
                                <ul className="list-disc list-inside space-y-1 mb-4">
                                {p.newAssignments.map(a => {
                                    const nursery = nurseryMap.get(a.nurseryId);
                                    return (
                                        <li key={a.nurseryId}>
                                            <span className="font-semibold">{nursery?.name || 'Inconnue'}</span>: {a.quantity.toLocaleString()} plants
                                        </li>
                                    );
                                })}
                                </ul>
                                {p.alternatives.length > 0 && (
                                <>
                                    <h4 className="font-semibold text-zinc-300 mb-2">Autres pépinières disponibles (Top 5) :</h4>
                                    <ul className="space-y-1 text-sm text-zinc-400">
                                        {p.alternatives.map(alt => (
                                            <li key={alt.id} className="flex justify-between items-center">
                                                <span>{alt.name} ({alt.province})</span>
                                                <span>
                                                    <span className="font-mono bg-zinc-700 px-2 py-0.5 rounded-md text-xs mr-2">
                                                        Stock: {alt.currentStock.toLocaleString()}
                                                    </span>
                                                    {alt.distance !== null && `~${Math.round(alt.distance)} km`}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                                )}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};
// --- End ScenarioDetails Component ---

type GroupableField = 'dranef' | 'dpanef' | 'species' | 'status';
type ValueField = 'demand' | 'satisfied' | 'count';

const fieldNames: Record<GroupableField, string> = {
  dranef: 'DRANEF',
  dpanef: 'DPANEF',
  species: 'Espèce',
  status: 'Statut',
};

const valueFieldNames: Record<ValueField, string> = {
    demand: 'Demande',
    satisfied: 'Satisfait',
    count: 'Nombre de périmètres'
};

const ReportDashboard: React.FC<ReportDashboardProps> = ({ perimeters, nurseries, isScenario, onApplyScenario, onCancelScenario, originalPerimeters, originalNurseries }) => {
  const [rowField, setRowField] = useState<GroupableField>('dranef');
  const [rowField2, setRowField2] = useState<GroupableField | 'none'>('dpanef');
  const [colField, setColField] = useState<GroupableField | 'none'>('status');
  const [valueField, setValueField] = useState<ValueField>('demand');
  
  const [filterDranef, setFilterDranef] = useState('all');
  const [filterSpecies, setFilterSpecies] = useState('all');
  
  const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.dranef)))], [perimeters]);
  const speciesOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.species)))], [perimeters]);


  const pivotData = useMemo(() => {
    const filteredPerimeters = perimeters.filter(p => 
        (filterDranef === 'all' || p.dranef === filterDranef) &&
        (filterSpecies === 'all' || p.species === filterSpecies)
    );
      
    if (filteredPerimeters.length === 0) {
        return { isHierarchical: false, rows: [], cols: [], data: new Map(), rowTotals: new Map(), colTotals: new Map(), grandTotal: 0 };
    }

    // FIX: Explicitly specify map function return type to correct type inference.
    const colKeys: string[] = colField === 'none' ? ['Valeur'] : [...new Set(filteredPerimeters.map((p: Perimeter): string => String(p[colField])))].sort();
    
    // --- HIERARCHICAL LOGIC ---
    if (rowField2 !== 'none') {
        const data = new Map<string, {
            rows: Map<string, Map<string, number>>,
            total: Map<string, number>
        }>();

        for (const p of filteredPerimeters) {
            const rKey1 = String(p[rowField]);
            const rKey2 = String(p[rowField2]);
            const cKey = colField === 'none' ? 'Valeur' : String(p[colField]);
            const valueToAdd = valueField === 'count' ? 1 : p[valueField];

            if (!data.has(rKey1)) data.set(rKey1, { rows: new Map(), total: new Map() });
            const group1 = data.get(rKey1)!;

            if (!group1.rows.has(rKey2)) group1.rows.set(rKey2, new Map());
            const group2 = group1.rows.get(rKey2)!;

            group2.set(cKey, (group2.get(cKey) || 0) + valueToAdd);
        }

        const colTotals = new Map<string, number>();
        let grandTotal = 0;

        for (const group1 of data.values()) {
            const group1Total = new Map<string, number>();
            for (const rowData of group1.rows.values()) {
                for (const [cKey, value] of rowData.entries()) {
                    group1Total.set(cKey, (group1Total.get(cKey) || 0) + value);
                }
            }
            group1.total = group1Total;
        }
        
        // Recalculate totals to ensure grandTotal is correct
        const allColKeys = new Set<string>();
        for (const group1 of data.values()){
            for(const key of group1.total.keys()) {
                allColKeys.add(key);
            }
        }
        
        allColKeys.forEach(cKey => {
            let total = 0;
            for(const group1 of data.values()){
                total += group1.total.get(cKey) || 0;
            }
            colTotals.set(cKey, total);
        });

        grandTotal = Array.from(colTotals.values()).reduce((a,b) => a+b, 0);

        const sortedData = new Map([...data.entries()].sort((a: [string, any], b: [string, any]) => a[0].localeCompare(b[0])));
        sortedData.forEach(group => {
            group.rows = new Map([...group.rows.entries()].sort((a: [string, any], b: [string, any]) => a[0].localeCompare(b[0])));
        });

        return { isHierarchical: true, cols: colKeys, data: sortedData, colTotals, grandTotal, rows: [], rowTotals: new Map() };
    }

    // --- FLAT LOGIC ---
    // FIX: Explicitly specify map function return type to correct type inference.
    const rowKeys: string[] = [...new Set(filteredPerimeters.map((p: Perimeter): string => String(p[rowField])))].sort();
    const data = new Map<string, Map<string, number>>();
    rowKeys.forEach(r => data.set(r, new Map<string, number>()));
    
    for (const p of filteredPerimeters) {
        const rKey = String(p[rowField]);
        const cKey = colField === 'none' ? 'Valeur' : String(p[colField]);
        const valueToAdd = valueField === 'count' ? 1 : p[valueField];
        const currentVal = data.get(rKey)!.get(cKey) || 0;
        data.get(rKey)!.set(cKey, currentVal + valueToAdd);
    }
    
    const rowTotals = new Map<string, number>();
    rowKeys.forEach(rKey => {
        let total = 0;
        colKeys.forEach(cKey => { total += data.get(rKey)?.get(cKey) || 0; });
        rowTotals.set(rKey, total);
    });

    const colTotals = new Map<string, number>();
    colKeys.forEach(cKey => {
        let total = 0;
        rowKeys.forEach(rKey => { total += data.get(rKey)?.get(cKey) || 0; });
        colTotals.set(cKey, total);
    });
    
    const grandTotal = Array.from(rowTotals.values()).reduce((a,b) => a+b, 0);

    return { isHierarchical: false, rows: rowKeys, cols: colKeys, data, rowTotals, colTotals, grandTotal };
  }, [perimeters, rowField, rowField2, colField, valueField, filterDranef, filterSpecies]);

  const handleExport = () => {
      exportAllocationsToExcel(perimeters, nurseries);
  }

  const groupableFields: GroupableField[] = ['dranef', 'dpanef', 'species', 'status'];

  return (
    <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg space-y-6">
        {isScenario && (
            <div className="bg-blue-900/50 border-l-4 border-blue-500 text-blue-300 p-4 rounded-md flex justify-between items-center">
                <div>
                    <p className="font-bold">Mode Scénario</p>
                    <p>Vous visualisez un scénario d'attribution automatique. Ces changements ne sont pas encore sauvegardés.</p>
                </div>
                <div className="flex space-x-2">
                    <button onClick={onCancelScenario} className="flex items-center px-3 py-2 bg-red-500 text-white text-sm rounded-md hover:bg-red-600">
                        <XCircleIcon className="h-5 w-5 mr-1" /> Annuler
                    </button>
                    <button onClick={onApplyScenario} className="flex items-center px-3 py-2 bg-white text-black text-sm rounded-md hover:bg-zinc-200">
                        <CheckCircleIcon className="h-5 w-5 mr-1" /> Appliquer ce Scénario
                    </button>
                </div>
            </div>
        )}
        {isScenario && originalPerimeters && originalNurseries && (
            <ScenarioDetails
                scenarioPerimeters={perimeters}
                originalPerimeters={originalPerimeters}
                scenarioNurseries={nurseries}
            />
        )}
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-white">Tableau Croisé Dynamique</h2>
            <button 
                onClick={handleExport}
                className="flex items-center px-4 py-2 bg-white text-black rounded-md font-semibold hover:bg-zinc-200 transition"
            >
                <DownloadIcon className="h-5 w-5 mr-2"/>
                Exporter la Péréquation
            </button>
        </div>
        
        <div className="p-4 bg-black rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-zinc-300">Configuration du Rapport</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label htmlFor="rowField" className="block text-sm font-medium text-zinc-400 mb-1">Lignes (Niv 1)</label>
                    <select id="rowField" value={rowField} onChange={e => {
                        const newV = e.target.value as GroupableField;
                        setRowField(newV);
                        if(rowField2 === newV) setRowField2('none');
                    }} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        {groupableFields.map(f => <option key={f} value={f}>{fieldNames[f]}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="rowField2" className="block text-sm font-medium text-zinc-400 mb-1">Lignes (Niv 2)</label>
                    <select id="rowField2" value={rowField2} onChange={e => setRowField2(e.target.value as GroupableField | 'none')} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        <option value="none">Aucun</option>
                        {groupableFields.filter(f => f !== rowField).map(f => <option key={f} value={f}>{fieldNames[f]}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="colField" className="block text-sm font-medium text-zinc-400 mb-1">Colonnes</label>
                    <select id="colField" value={colField} onChange={e => setColField(e.target.value as GroupableField | 'none')} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        <option value="none">Aucune</option>
                        {groupableFields.map(f => <option key={f} value={f}>{fieldNames[f]}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="valueField" className="block text-sm font-medium text-zinc-400 mb-1">Valeurs (Somme de)</label>
                    <select id="valueField" value={valueField} onChange={e => setValueField(e.target.value as ValueField)} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        {Object.entries(valueFieldNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                    </select>
                </div>
            </div>
        </div>
        
        <div className="p-4 bg-black rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-zinc-300">Filtres</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                    <label htmlFor="filterDranef" className="block text-sm font-medium text-zinc-400 mb-1">Filtrer par DRANEF</label>
                    <select id="filterDranef" value={filterDranef} onChange={e => setFilterDranef(e.target.value)} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        <option value="all">Toutes les DRANEF</option>
                        {dranefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                 </div>
                 <div>
                    <label htmlFor="filterSpecies" className="block text-sm font-medium text-zinc-400 mb-1">Filtrer par Espèce</label>
                    <select id="filterSpecies" value={filterSpecies} onChange={e => setFilterSpecies(e.target.value)} className="w-full p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
                        <option value="all">Toutes les Espèces</option>
                        {speciesOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                 </div>
            </div>
        </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-zinc-400">
          <thead className="text-xs text-zinc-400 uppercase bg-zinc-800">
            <tr>
              <th className="px-6 py-3 sticky left-0 bg-zinc-800 z-10">{fieldNames[rowField]}{rowField2 !== 'none' ? ` / ${fieldNames[rowField2]}`: ''}</th>
              {pivotData.cols.map(c => <th key={c} className="px-6 py-3 text-right">{c}</th>)}
              <th className="px-6 py-3 text-right font-bold">Total Général</th>
            </tr>
          </thead>
          <tbody>
            {pivotData.isHierarchical 
             ? Array.from(pivotData.data.entries()).map(([rKey1, group1]) => (
                <React.Fragment key={rKey1}>
                    <tr className="bg-zinc-800 border-b border-zinc-700 font-bold text-white">
                        <td className="px-6 py-3 sticky left-0 bg-zinc-800 z-10">{rKey1}</td>
                        {pivotData.cols.map(cKey => (
                            <td key={cKey} className="px-6 py-3 text-right font-mono">{group1.total.get(cKey)?.toLocaleString() || 0}</td>
                        ))}
                        <td className="px-6 py-3 text-right font-mono">{Array.from(group1.total.values()).reduce((a: number, b: number) => a + b, 0).toLocaleString()}</td>
                    </tr>
                    {Array.from(group1.rows.entries()).map(([rKey2, rowData]) => (
                        <tr key={`${rKey1}-${rKey2}`} className="bg-transparent border-b border-zinc-700 hover:bg-zinc-800">
                            <td className="px-6 py-4 sticky left-0 bg-zinc-900 hover:bg-zinc-800 z-10 pl-10">{rKey2}</td>
                            {pivotData.cols.map(cKey => (
                                <td key={cKey} className="px-6 py-4 text-right font-mono">{rowData.get(cKey)?.toLocaleString() || 0}</td>
                            ))}
                            <td className="px-6 py-4 text-right font-mono font-bold">{Array.from(rowData.values()).reduce((a: number, b: number) => a + b, 0).toLocaleString()}</td>
                        </tr>
                    ))}
                </React.Fragment>
             ))
             : pivotData.rows.map(r => (
              <tr key={r} className="bg-transparent border-b border-zinc-700 hover:bg-zinc-800">
                <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap sticky left-0 bg-zinc-900 hover:bg-zinc-800 z-10">{r}</th>
                {pivotData.cols.map(c => <td key={c} className="px-6 py-4 text-right font-mono">{pivotData.data.get(r)?.get(c)?.toLocaleString() || 0}</td>)}
                <td className="px-6 py-4 text-right font-mono font-bold">{pivotData.rowTotals.get(r)?.toLocaleString() || 0}</td>
              </tr>
            ))}
          </tbody>
           <tfoot className="bg-zinc-800 font-bold">
              <tr className="border-t-2 border-zinc-600">
                <th scope="row" className="px-6 py-3 sticky left-0 bg-zinc-800 z-10">Total Général</th>
                {pivotData.cols.map(c => <td key={c} className="px-6 py-3 text-right font-mono">{pivotData.colTotals.get(c)?.toLocaleString() || 0}</td>)}
                <td className="px-6 py-3 text-right font-mono text-lg">{pivotData.grandTotal.toLocaleString()}</td>
              </tr>
           </tfoot>
        </table>
        {perimeters.length > 0 && (pivotData.rows.length === 0 && !pivotData.isHierarchical) && <p className="text-center text-zinc-500 py-8">Aucun résultat pour les filtres actuels.</p>}
        {perimeters.length === 0 && <p className="text-center text-zinc-500 py-8">Aucune donnée à afficher. Veuillez importer un fichier.</p>}
      </div>
    </div>
  );
};

export default ReportDashboard;