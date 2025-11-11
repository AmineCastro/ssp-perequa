import React, { useState, useCallback } from 'react';
import { Perimeter, Nursery, SatisfactionStatus } from './types';
import FileImporter from './components/FileImporter';
import PerimetersDashboard from './components/PerimetersDashboard';
import NurseriesDashboard from './components/NurseriesDashboard';
import ReportDashboard from './components/ReportDashboard';
import SatisfactionRateDashboard from './components/SatisfactionRateDashboard';
import AnomaliesDashboard from './components/AnomaliesDashboard';
import CoordinatesDashboard from './components/CoordinatesDashboard';
import { ForestIcon, BarChartIcon, UploadIcon, LeafIcon, ChartPieIcon, AlertTriangleIcon, LocationMarkerIcon } from './components/icons';
import { initialNurseries } from './data/nurseries';
import { autoAssignPlants } from './services/autoAssignmentService';

type View = 'importer' | 'perimetres' | 'pepinieres' | 'rapport' | 'satisfaction' | 'anomalies' | 'coordonnees';
interface ScenarioData {
  perimeters: Perimeter[];
  nurseries: Nursery[];
}

const App: React.FC = () => {
  const [perimeters, setPerimeters] = useState<Perimeter[]>([]);
  const [nurseries, setNurseries] = useState<Nursery[]>(initialNurseries);
  const [view, setView] = useState<View>('importer');
  const [scenarioData, setScenarioData] = useState<ScenarioData | null>(null);

  const handleDataLoaded = (data: Perimeter[]) => {
    setPerimeters(data);
    setView('perimetres');
  };

  const updatePerimetersAndNurseries = useCallback((
    perimeterUpdates: { id: string; satisfied: number; assigned: { nurseryId: string; quantity: number; }[] }[],
    nurseryUpdates: { id: string; newStock: number }[]
  ) => {
    setPerimeters(prevPerimeters => {
      const newPerimeters = prevPerimeters.map(p => ({
        ...p,
        assignedNurseries: [...p.assignedNurseries]
      }));
      perimeterUpdates.forEach(update => {
        const pIndex = newPerimeters.findIndex(p => p.id === update.id);
        if (pIndex !== -1) {
          const perimeter = newPerimeters[pIndex];
          perimeter.satisfied += update.satisfied;
          update.assigned.forEach(a => {
            const existingAssignment = perimeter.assignedNurseries.find(an => an.nurseryId === a.nurseryId);
            if (existingAssignment) {
                existingAssignment.quantity += a.quantity;
            } else {
                perimeter.assignedNurseries.push({ nurseryId: a.nurseryId, quantity: a.quantity });
            }
          });
          
          const status: SatisfactionStatus = perimeter.satisfied >= perimeter.demand ? 'Satisfait' : 'Non Satisfait';
          perimeter.status = status;
        }
      });
      return newPerimeters;
    });

    setNurseries(prevNurseries => {
      const newNurseries = [...prevNurseries];
      nurseryUpdates.forEach(update => {
        const nIndex = newNurseries.findIndex(n => n.id === update.id);
        if (nIndex !== -1) {
          newNurseries[nIndex].currentStock = update.newStock;
        }
      });
      return newNurseries;
    });
  }, []);

  const handleUpdateNurseries = (updatedNurseries: Nursery[]) => {
    setNurseries(updatedNurseries);
  };
  
  const handleGenerateScenario = (selectedPerimeters: Perimeter[]) => {
    const { perimeterUpdates, nurseryUpdates } = autoAssignPlants(selectedPerimeters, nurseries);

    const scenarioNurseries = nurseries.map(n => {
        const update = nurseryUpdates.find(u => u.id === n.id);
        return update ? { ...n, currentStock: update.newStock } : { ...n };
    });

    const scenarioPerimeters = perimeters.map(p => {
        const update = perimeterUpdates.find(u => u.id === p.id);
        if (!update) return { ...p };

        const newSatisfied = p.satisfied + update.satisfied;
        const status: SatisfactionStatus = newSatisfied >= p.demand ? 'Satisfait' : 'Non Satisfait';

        const newAssignments = [...p.assignedNurseries];
        update.assigned.forEach(a => {
            const existing = newAssignments.find(an => an.nurseryId === a.nurseryId);
            if (existing) {
                existing.quantity += a.quantity;
            } else {
                newAssignments.push(a);
            }
        });

        return {
            ...p,
            satisfied: newSatisfied,
            status,
            assignedNurseries: newAssignments
        };
    });
    
    setScenarioData({ perimeters: scenarioPerimeters, nurseries: scenarioNurseries });
    setView('rapport');
  };

  const handleApplyScenario = () => {
    if (scenarioData) {
      setPerimeters(scenarioData.perimeters);
      setNurseries(scenarioData.nurseries);
      setScenarioData(null);
    }
  };

  const handleCancelScenario = () => {
    setScenarioData(null);
  };

  const renderView = () => {
    const reportData = scenarioData || { perimeters, nurseries };
    switch (view) {
      case 'importer':
        return <FileImporter onDataLoaded={handleDataLoaded} />;
      case 'perimetres':
        return <PerimetersDashboard perimeters={perimeters} nurseries={nurseries} onUpdate={updatePerimetersAndNurseries} onGenerateScenario={handleGenerateScenario} />;
      case 'pepinieres':
        return <NurseriesDashboard nurseries={nurseries} onUpdate={handleUpdateNurseries} />;
      case 'coordonnees':
        return <CoordinatesDashboard />;
      case 'rapport':
        return <ReportDashboard 
                  perimeters={reportData.perimeters} 
                  nurseries={reportData.nurseries}
                  isScenario={!!scenarioData}
                  onApplyScenario={handleApplyScenario}
                  onCancelScenario={handleCancelScenario}
                  originalPerimeters={scenarioData ? perimeters : undefined}
                  originalNurseries={scenarioData ? nurseries : undefined}
                />;
      case 'satisfaction':
        return <SatisfactionRateDashboard perimeters={perimeters} />;
      case 'anomalies':
        return <AnomaliesDashboard perimeters={perimeters} nurseries={nurseries} />;
      default:
        return <FileImporter onDataLoaded={handleDataLoaded} />;
    }
  };

  const NavButton = ({ targetView, icon, label }: { targetView: View; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => setView(targetView)}
      disabled={perimeters.length === 0 && !['importer', 'pepinieres', 'coordonnees'].includes(targetView)}
      className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        view === targetView
          ? 'bg-white text-black'
          : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
      } ${perimeters.length === 0 && !['importer', 'pepinieres', 'coordonnees'].includes(targetView) ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {icon}
      <span className="ml-2">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-black text-zinc-200">
      <header className="bg-zinc-900 border-b border-zinc-700">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <ForestIcon className="h-8 w-8 text-white" />
            <h1 className="ml-3 text-2xl font-bold text-white">Gestionnaire de Plants Forestiers</h1>
          </div>
          <nav className="flex items-center space-x-2 bg-black p-1 rounded-lg">
            <NavButton targetView="importer" icon={<UploadIcon className="h-5 w-5" />} label="Importer" />
            <NavButton targetView="perimetres" icon={<LeafIcon className="h-5 w-5" />} label="Périmètres" />
            <NavButton targetView="pepinieres" icon={<LeafIcon className="h-5 w-5" />} label="Pépinières" />
            <NavButton targetView="coordonnees" icon={<LocationMarkerIcon className="h-5 w-5" />} label="Coordonnées" />
            <NavButton targetView="rapport" icon={<BarChartIcon className="h-5 w-5" />} label="Rapport" />
            <NavButton targetView="satisfaction" icon={<ChartPieIcon className="h-5 w-5" />} label="Taux de satisfaction" />
            <NavButton targetView="anomalies" icon={<AlertTriangleIcon className="h-5 w-5" />} label="Anomalies" />
          </nav>
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-6">
        {renderView()}
      </main>
    </div>
  );
};

export default App;