import React, { useState, useMemo } from 'react';
import { Perimeter } from '../types';
import { BarChartIcon, CheckCircleIcon, ChartPieIcon, ClipboardListIcon } from './icons';

type GroupableField = 'dranef' | 'dpanef' | 'species';

const fieldNames: Record<GroupableField, string> = {
  dranef: 'DRANEF',
  dpanef: 'DPANEF',
  species: 'Espèce',
};

interface AggregatedData {
  totalDemand: number;
  totalSatisfied: number;
  perimeterCount: number;
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string; }> = ({ icon, title, value }) => {
    return (
        <div className="p-4 rounded-lg shadow flex items-center bg-zinc-800">
            <div className="text-white rounded-full p-3 bg-zinc-700">
                {icon}
            </div>
            <div className="ml-4">
                <p className="text-sm font-medium text-zinc-400">{title}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
            </div>
        </div>
    );
};


const SatisfactionRateDashboard: React.FC<{ perimeters: Perimeter[] }> = ({ perimeters }) => {
  const [filterDranef, setFilterDranef] = useState('all');
  const [filterDpanef, setFilterDpanef] = useState('all');
  const [filterSpecies, setFilterSpecies] = useState('all');
  const [groupBy, setGroupBy] = useState<GroupableField>('dranef');

  const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.dranef)))], [perimeters]);
  const dpanefOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.filter(p => filterDranef === 'all' || p.dranef === filterDranef).map(p => p.dpanef)))], [perimeters, filterDranef]);
  const speciesOptions = useMemo(() => ['all', ...Array.from(new Set(perimeters.map(p => p.species)))], [perimeters]);

  const filteredPerimeters = useMemo(() => {
    return perimeters.filter(p =>
      (filterDranef === 'all' || p.dranef === filterDranef) &&
      (filterDpanef === 'all' || p.dpanef === filterDpanef) &&
      (filterSpecies === 'all' || p.species === filterSpecies)
    );
  }, [perimeters, filterDranef, filterDpanef, filterSpecies]);

  const aggregatedData = useMemo(() => {
    const data = new Map<string, AggregatedData>();
    for (const p of filteredPerimeters) {
      const key = p[groupBy];
      if (!data.has(key)) {
        data.set(key, { totalDemand: 0, totalSatisfied: 0, perimeterCount: 0 });
      }
      const entry = data.get(key)!;
      entry.totalDemand += p.demand;
      entry.totalSatisfied += p.satisfied;
      entry.perimeterCount += 1;
    }

    return new Map([...data.entries()].sort());
  }, [filteredPerimeters, groupBy]);
  
  const totals = useMemo(() => {
      let totalDemand = 0;
      let totalSatisfied = 0;
      let perimeterCount = 0;
      // Note: We iterate over filteredPerimeters to get an accurate total based on filters, not grouped data.
      for(const p of filteredPerimeters){
          totalDemand += p.demand;
          totalSatisfied += p.satisfied;
      }
      perimeterCount = filteredPerimeters.length;
      const satisfactionRate = totalDemand > 0 ? (totalSatisfied / totalDemand) * 100 : 0;
      return { totalDemand, totalSatisfied, perimeterCount, satisfactionRate };
  }, [filteredPerimeters]);

  if (perimeters.length === 0) {
      return (
          <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg text-center text-zinc-500">
              <h2 className="text-2xl font-bold text-white mb-4">Taux de Satisfaction</h2>
              <p>Aucune donnée à afficher. Veuillez commencer par importer un fichier.</p>
          </div>
      );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg space-y-6">
      <h2 className="text-2xl font-bold text-white">Taux de Satisfaction</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
            icon={<BarChartIcon className="h-6 w-6" />}
            title="Demande Totale"
            value={totals.totalDemand.toLocaleString()}
        />
        <StatCard 
            icon={<CheckCircleIcon className="h-6 w-6" />}
            title="Total Satisfait"
            value={totals.totalSatisfied.toLocaleString()}
        />
        <StatCard 
            icon={<ChartPieIcon className="h-6 w-6" />}
            title="Taux de Satisfaction"
            value={`${totals.satisfactionRate.toFixed(1)}%`}
        />
        <StatCard 
            icon={<ClipboardListIcon className="h-6 w-6" />}
            title="Nb. de Périmètres"
            value={totals.perimeterCount.toLocaleString()}
        />
      </div>

      <div className="p-4 bg-black rounded-lg">
        <h3 className="font-semibold text-lg mb-3 text-zinc-300">Filtres et Groupement</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
          <select value={groupBy} onChange={e => setGroupBy(e.target.value as GroupableField)} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600">
             <option disabled>Regrouper par...</option>
            {Object.entries(fieldNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-zinc-400">
          <thead className="text-xs text-zinc-400 uppercase bg-zinc-800">
            <tr>
              <th className="px-6 py-3">{fieldNames[groupBy]}</th>
              <th className="px-6 py-3 text-right">Demande Totale</th>
              <th className="px-6 py-3 text-right">Total Satisfait</th>
              <th className="px-6 py-3 text-right">Nb. Périmètres</th>
              <th className="px-6 py-3 text-center">Taux de Satisfaction</th>
            </tr>
          </thead>
          <tbody>
            {Array.from(aggregatedData.entries()).map(([key, data]) => {
              const rate = data.totalDemand > 0 ? (data.totalSatisfied / data.totalDemand) * 100 : 0;
              return (
                <tr key={key} className="bg-transparent border-b border-zinc-700 hover:bg-zinc-800">
                  <th scope="row" className="px-6 py-4 font-medium text-white whitespace-nowrap">{key}</th>
                  <td className="px-6 py-4 text-right font-mono">{data.totalDemand.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right font-mono">{data.totalSatisfied.toLocaleString()}</td>
                  <td className="px-6 py-4 text-right font-mono">{data.perimeterCount.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center">
                        <span className="mr-2 font-mono text-sm">{rate.toFixed(1)}%</span>
                        <div className="w-full bg-zinc-700 rounded-full h-2.5">
                            <div className="bg-white h-2.5 rounded-full" style={{ width: `${rate}%` }}></div>
                        </div>
                    </div>
                  </td>
                </tr>
              );
            })}
             {aggregatedData.size === 0 && (
                <tr>
                    <td colSpan={5} className="text-center py-8 text-zinc-500">Aucun résultat pour les filtres actuels.</td>
                </tr>
            )}
          </tbody>
           <tfoot className="bg-zinc-800 font-bold">
              <tr className="border-t-2 border-zinc-600">
                <th scope="row" className="px-6 py-3">Total Général (Filtré)</th>
                <td className="px-6 py-3 text-right font-mono">{totals.totalDemand.toLocaleString()}</td>
                <td className="px-6 py-3 text-right font-mono">{totals.totalSatisfied.toLocaleString()}</td>
                <td className="px-6 py-3 text-right font-mono">{totals.perimeterCount.toLocaleString()}</td>
                <td className="px-6 py-3 text-center font-mono">
                    {totals.satisfactionRate.toFixed(1)}%
                </td>
              </tr>
           </tfoot>
        </table>
      </div>
    </div>
  );
};

export default SatisfactionRateDashboard;