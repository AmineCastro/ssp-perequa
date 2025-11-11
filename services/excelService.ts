
import { Perimeter } from '../types';

declare const XLSX: any;

export const parsePerimeters = (file: File): Promise<Perimeter[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        const perimeters: Perimeter[] = json.map((row, index) => {
          if (!row['DRANEF'] || !row['DPANEF'] || !row['Nom Perimetre'] || !row['Espece'] || !row['Demande']) {
            throw new Error(`Données manquantes à la ligne ${index + 2}. Assurez-vous que les colonnes 'DRANEF', 'DPANEF', 'Nom Perimetre', 'Espece', 'Demande' sont présentes.`);
          }
          const demand = Number(row['Demande']);
          if (isNaN(demand)) {
            throw new Error(`La 'Demande' à la ligne ${index + 2} n'est pas un nombre valide.`);
          }
          
          const lat = Number(row['Latitude']);
          const lon = Number(row['Longitude']);

          return {
            id: `perim-${Date.now()}-${index}`,
            dranef: String(row['DRANEF']).trim(),
            dpanef: String(row['DPANEF']).trim(),
            name: String(row['Nom Perimetre']).trim(),
            species: String(row['Espece']).trim(),
            demand: demand,
            satisfied: 0,
            status: 'Non Satisfait',
            assignedNurseries: [],
            latitude: isNaN(lat) ? undefined : lat,
            longitude: isNaN(lon) ? undefined : lon,
          };
        });

        resolve(perimeters);
      } catch (error) {
        console.error("Erreur lors du parsing du fichier Excel:", error);
        reject(error);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};