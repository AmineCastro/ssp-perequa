import React, { useState, useMemo } from 'react';
import { Nursery } from '../types';
import { LeafIcon, ClipboardListIcon, ZapIcon } from './icons';

interface NurseriesDashboardProps {
  nurseries: Nursery[];
  onUpdate: (nurseries: Nursery[]) => void;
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


const NurseriesDashboard: React.FC<NurseriesDashboardProps> = ({ nurseries, onUpdate }) => {
  const [editingNursery, setEditingNursery] = useState<Partial<Nursery> | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [filterDranef, setFilterDranef] = useState('all');
  const [filterProvince, setFilterProvince] = useState('all');
  const [filterNurseryName, setFilterNurseryName] = useState('all');
  const [filterContract, setFilterContract] = useState('all');
  const [filterSpecies, setFilterSpecies] = useState('all');

  const dranefOptions = useMemo(() => ['all', ...Array.from(new Set(nurseries.map(n => n.dranef))).sort()], [nurseries]);

  const filteredForProvince = useMemo(() => nurseries.filter(n => filterDranef === 'all' || n.dranef === filterDranef), [nurseries, filterDranef]);
  const provinceOptions = useMemo(() => ['all', ...Array.from(new Set(filteredForProvince.map(n => n.province))).sort()], [filteredForProvince]);

  const filteredForNurseryName = useMemo(() => filteredForProvince.filter(n => filterProvince === 'all' || n.province === filterProvince), [filteredForProvince, filterProvince]);
  const nurseryNameOptions = useMemo(() => ['all', ...Array.from(new Set(filteredForNurseryName.map(n => n.name))).sort()], [filteredForNurseryName]);

  const filteredForContract = useMemo(() => filteredForNurseryName.filter(n => filterNurseryName === 'all' || n.name === filterNurseryName), [filteredForNurseryName, filterNurseryName]);
  const contractOptions = useMemo(() => ['all', ...Array.from(new Set(filteredForContract.map(n => n.contractRef))).sort()], [filteredForContract]);
  
  const filteredForSpecies = useMemo(() => filteredForContract.filter(n => filterContract === 'all' || n.contractRef === filterContract), [filteredForContract, filterContract]);
  const speciesOptions = useMemo(() => ['all', ...Array.from(new Set(filteredForSpecies.map(n => n.species))).sort()], [filteredForSpecies]);

  const filteredNurseries = useMemo(() => {
    return nurseries.filter(n =>
      (filterDranef === 'all' || n.dranef === filterDranef) &&
      (filterProvince === 'all' || n.province === filterProvince) &&
      (filterNurseryName === 'all' || n.name === filterNurseryName) &&
      (filterContract === 'all' || n.contractRef === filterContract) &&
      (filterSpecies === 'all' || n.species === filterSpecies)
    );
  }, [nurseries, filterDranef, filterProvince, filterNurseryName, filterContract, filterSpecies]);

  const totals = useMemo(() => {
    return filteredNurseries.reduce((acc, nursery) => {
        acc.initialStock += nursery.initialStock;
        acc.currentStock += nursery.currentStock;
        return acc;
    }, { initialStock: 0, currentStock: 0 });
  }, [filteredNurseries]);

  const handleDranefChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterDranef(e.target.value);
    setFilterProvince('all');
    setFilterNurseryName('all');
    setFilterContract('all');
    setFilterSpecies('all');
  };

  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterProvince(e.target.value);
    setFilterNurseryName('all');
    setFilterContract('all');
    setFilterSpecies('all');
  };

  const handleNurseryNameChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterNurseryName(e.target.value);
    setFilterContract('all');
    setFilterSpecies('all');
  };

  const handleContractChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterContract(e.target.value);
    setFilterSpecies('all');
  };

  const handleSpeciesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterSpecies(e.target.value);
  };

  const handleEdit = (nursery: Nursery) => {
    setEditingNursery({ ...nursery });
    setIsCreating(false);
  };
  
  const handleCreate = () => {
    setEditingNursery({ id: `pep-${Date.now()}`, dranef: '', province: '', name: '', species: '', initialStock: 0, currentStock: 0, contractRef: ''});
    setIsCreating(true);
  }

  const handleSave = () => {
    if (!editingNursery) return;

    if(isCreating) {
        onUpdate([...nurseries, editingNursery as Nursery]);
    } else {
        const updatedNurseries = nurseries.map(n => n.id === editingNursery.id ? (editingNursery as Nursery) : n);
        onUpdate(updatedNurseries);
    }
    setEditingNursery(null);
    setIsCreating(false);
  };
  
  const handleCancel = () => {
    setEditingNursery(null);
    setIsCreating(false);
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingNursery) return;
    const { name, value } = e.target;
    const isNumeric = ['initialStock', 'currentStock', 'latitude', 'longitude'].includes(name);
    setEditingNursery({ ...editingNursery, [name]: isNumeric ? (value === '' ? undefined : Number(value)) : value });
  };


  const EditForm = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl p-6 w-full max-w-2xl">
            <h3 className="text-xl font-bold mb-4 text-white">{isCreating ? 'Ajouter une Pépinière' : 'Modifier la Pépinière'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input name="name" value={editingNursery?.name || ''} onChange={handleChange} placeholder="Nom" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="dranef" value={editingNursery?.dranef || ''} onChange={handleChange} placeholder="DRANEF" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="province" value={editingNursery?.province || ''} onChange={handleChange} placeholder="Province" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="species" value={editingNursery?.species || ''} onChange={handleChange} placeholder="Espèce" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="contractRef" value={editingNursery?.contractRef || ''} onChange={handleChange} placeholder="Réf. Marché" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="initialStock" type="number" value={editingNursery?.initialStock || ''} onChange={handleChange} placeholder="Stock initial" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="currentStock" type="number" value={editingNursery?.currentStock || ''} onChange={handleChange} placeholder="Stock actuel" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="latitude" type="number" step="any" value={editingNursery?.latitude || ''} onChange={handleChange} placeholder="Latitude" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
                <input name="longitude" type="number" step="any" value={editingNursery?.longitude || ''} onChange={handleChange} placeholder="Longitude" className="p-2 border border-zinc-600 rounded-md bg-zinc-800 text-white" />
            </div>
            <div className="mt-6 flex justify-end space-x-4">
                <button onClick={handleCancel} className="px-4 py-2 bg-zinc-700 rounded-md">Annuler</button>
                <button onClick={handleSave} className="px-4 py-2 bg-white text-black rounded-md">Sauvegarder</button>
            </div>
        </div>
    </div>
  );

  return (
    <div className="bg-zinc-900 border border-zinc-700 p-6 rounded-lg shadow-lg space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Gestion des Pépinières</h2>
        <button onClick={handleCreate} className="px-4 py-2 bg-white text-black rounded-md font-semibold hover:bg-zinc-200 transition">
          Ajouter une Pépinière
        </button>
      </div>

      <div>
        <h3 className="text-xl font-semibold text-zinc-300 mb-4">Tableau d'Indicateurs</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
                icon={<ClipboardListIcon className="h-6 w-6" />}
                title="Nombre de Lots"
                value={filteredNurseries.length.toLocaleString()}
            />
            <StatCard 
                icon={<LeafIcon className="h-6 w-6" />}
                title="Stock Initial Total"
                value={totals.initialStock.toLocaleString()}
            />
            <StatCard 
                icon={<LeafIcon className="h-6 w-6" />}
                title="Stock Actuel Total"
                value={totals.currentStock.toLocaleString()}
            />
            <StatCard 
                icon={<ZapIcon className="h-6 w-6" />}
                title="Plants Fournis"
                value={(totals.initialStock - totals.currentStock).toLocaleString()}
            />
        </div>
      </div>
      
      <div className="p-4 bg-black rounded-lg">
        <h3 className="font-semibold text-lg mb-3 text-zinc-300">Filtres</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <select value={filterDranef} onChange={handleDranefChange} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
            <option value="all">Toutes les DRANEF</option>
            {dranefOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterProvince} onChange={handleProvinceChange} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
            <option value="all">Toutes les Provinces</option>
            {provinceOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterNurseryName} onChange={handleNurseryNameChange} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
            <option value="all">Toutes les Pépinières</option>
            {nurseryNameOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterContract} onChange={handleContractChange} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
            <option value="all">Tous les Marchés</option>
            {contractOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
          <select value={filterSpecies} onChange={handleSpeciesChange} className="p-2 border rounded-md bg-zinc-800 text-white border-zinc-600 shadow-sm">
            <option value="all">Toutes les Espèces</option>
            {speciesOptions.filter(o => o !== 'all').map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-zinc-400">
          <thead className="text-xs text-zinc-400 uppercase bg-zinc-800">
            <tr>
              <th className="px-6 py-3">Nom / DRANEF</th>
              <th className="px-6 py-3">Province</th>
              <th className="px-6 py-3">Espèce</th>
              <th className="px-6 py-3">Réf. Marché</th>
              <th className="px-6 py-3 text-right">Stock Initial</th>
              <th className="px-6 py-3 text-right">Qté Fournie</th>
              <th className="px-6 py-3 text-right">Stock Actuel</th>
              <th className="px-6 py-3">Coordonnées</th>
              <th className="px-6 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredNurseries.map(n => (
              <tr key={n.id} className="bg-transparent border-b border-zinc-700 hover:bg-zinc-800">
                <td className="px-6 py-4">
                    <div className="font-medium text-white">{n.name}</div>
                    <div className="text-zinc-400">{n.dranef}</div>
                </td>
                <td className="px-6 py-4">{n.province}</td>
                <td className="px-6 py-4">{n.species}</td>
                <td className="px-6 py-4">{n.contractRef}</td>
                <td className="px-6 py-4 text-right font-mono">{n.initialStock.toLocaleString()}</td>
                <td className="px-6 py-4 text-right font-mono text-orange-400">{(n.initialStock - n.currentStock).toLocaleString()}</td>
                <td className="px-6 py-4 text-right font-mono font-semibold text-green-400">{n.currentStock.toLocaleString()}</td>
                <td className="px-6 py-4 text-xs font-mono">
                    {n.latitude && n.longitude ? `${n.latitude.toFixed(4)}, ${n.longitude.toFixed(4)}` : 'N/A'}
                </td>
                <td className="px-6 py-4 text-center">
                  <button onClick={() => handleEdit(n)} className="font-medium text-blue-400 hover:underline">
                    Modifier
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredNurseries.length === 0 && <p className="text-center text-zinc-500 py-8">Aucune pépinière ne correspond aux filtres actuels.</p>}
      </div>
      {editingNursery && <EditForm />}
    </div>
  );
};

export default NurseriesDashboard;