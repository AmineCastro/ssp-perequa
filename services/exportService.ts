import { Perimeter, Nursery } from '../types';

declare const XLSX: any;

interface ExportRow {
  DRANEF: string;
  DPANEF: string;
  'Nom Perimetre': string;
  Espece: string;
  Demande: number;
  Satisfait: number;
  Statut: string;
  'Pépinière Fournisseuse': string;
  'Réf. Marché': string;
  'Quantité Fournie': number;
}

export const exportAllocationsToExcel = (perimeters: Perimeter[], nurseries: Nursery[]): void => {
  const nurseryMap = new Map(nurseries.map(n => [n.id, n]));
  const dataToExport: ExportRow[] = [];

  perimeters.forEach(p => {
    if (p.assignedNurseries.length > 0) {
      p.assignedNurseries.forEach(assignment => {
        const nursery = nurseryMap.get(assignment.nurseryId);
        dataToExport.push({
          DRANEF: p.dranef,
          DPANEF: p.dpanef,
          'Nom Perimetre': p.name,
          Espece: p.species,
          Demande: p.demand,
          Satisfait: p.satisfied,
          Statut: p.status,
          'Pépinière Fournisseuse': nursery ? nursery.name : 'Inconnue',
          'Réf. Marché': nursery ? nursery.contractRef : 'Inconnue',
          'Quantité Fournie': assignment.quantity,
        });
      });
    } else {
      dataToExport.push({
        DRANEF: p.dranef,
        DPANEF: p.dpanef,
        'Nom Perimetre': p.name,
        Espece: p.species,
        Demande: p.demand,
        Satisfait: p.satisfied,
        Statut: p.status,
        'Pépinière Fournisseuse': '',
        'Réf. Marché': '',
        'Quantité Fournie': 0,
      });
    }
  });
  
  const nurseryData = nurseries.map(n => ({
      'Nom Pépinière': n.name,
      'DRANEF': n.dranef,
      'DPANEF': n.province,
      'Espèce': n.species,
      'Réf. Marché': n.contractRef,
      'Stock Initial': n.initialStock,
      'Stock Actuel': n.currentStock,
      'Total Fourni': n.initialStock - n.currentStock,
  }));

  try {
    const allocationsWorksheet = XLSX.utils.json_to_sheet(dataToExport);
    const nurseriesWorksheet = XLSX.utils.json_to_sheet(nurseryData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, allocationsWorksheet, 'Détail Péréquation');
    XLSX.utils.book_append_sheet(workbook, nurseriesWorksheet, 'Synthèse Pépinières');

    const fitCols = (ws: any) => {
        const objectMaxLength: any[] = [];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        (data as any[][]).forEach((row: any[]) => {
            row.forEach((cell: any, i: number) => {
                const cellValue = cell ? String(cell) : '';
                objectMaxLength[i] = objectMaxLength[i] >= cellValue.length ? objectMaxLength[i] : cellValue.length;
            });
        });
        ws['!cols'] = objectMaxLength.map(w => ({ width: w + 2 }));
    }
    
    fitCols(allocationsWorksheet);
    fitCols(nurseriesWorksheet);

    XLSX.writeFile(workbook, 'rapport_perequation.xlsx');
  } catch(error) {
    console.error("Erreur lors de la création du fichier Excel:", error);
  }
};