import { Perimeter, Nursery } from '../types';
import { calculateDistance } from './distanceService';
import { provinceCoordinates } from '../data/provinces';

type PerimeterUpdate = { id: string; satisfied: number; assigned: { nurseryId: string; quantity: number }[] };
type NurseryUpdate = { id: string; newStock: number };

interface AutoAssignResult {
    perimeterUpdates: PerimeterUpdate[];
    nurseryUpdates: NurseryUpdate[];
}

export const autoAssignPlants = (
    perimetersToSatisfy: Perimeter[],
    allNurseries: Nursery[]
): AutoAssignResult => {
    const perimeterUpdates: PerimeterUpdate[] = [];
    
    // Create mutable copies to track changes during this operation
    const tempNurseries = new Map(allNurseries.map(n => [n.id, { ...n }]));
    const tempPerimeters = perimetersToSatisfy
        .map(p => ({
            ...p,
            stillNeeds: p.demand - p.satisfied
        }))
        .filter(p => p.stillNeeds > 0)
        .sort((a, b) => a.stillNeeds - b.stillNeeds); // Prioritize smaller needs to satisfy more perimeters

    const perimetersBySpecies = new Map<string, typeof tempPerimeters>();
    tempPerimeters.forEach(p => {
        if (!perimetersBySpecies.has(p.species)) {
            perimetersBySpecies.set(p.species, []);
        }
        perimetersBySpecies.get(p.species)!.push(p);
    });

    perimetersBySpecies.forEach((perimetersGroup, species) => {
        // We iterate through each perimeter and check if it can be satisfied one by one,
        // as satisfying one will reduce the available stock for the next ones.
        perimetersGroup.forEach(perimeter => {
            
            // 1. Get currently available nurseries for this species, sorted by priority
            const availableNurseries = Array.from(tempNurseries.values())
                .filter(n => n.species === species && n.currentStock > 0)
                .map(n => {
                    const isLocal = perimeter.dranef === n.dranef;
                    const pLat = perimeter.latitude ?? provinceCoordinates[perimeter.dpanef]?.latitude;
                    const pLon = perimeter.longitude ?? provinceCoordinates[perimeter.dpanef]?.longitude;
                    const nLat = n.latitude ?? provinceCoordinates[n.province]?.latitude;
                    const nLon = n.longitude ?? provinceCoordinates[n.province]?.longitude;
                    const distance = calculateDistance(pLat, pLon, nLat, nLon);
                    return { ...n, isLocal, distance };
                })
                .sort((a, b) => {
                    if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1;
                    if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
                    if (a.distance !== null) return -1;
                    if (b.distance !== null) return 1;
                    return b.currentStock - a.currentStock;
                });

            const totalStockForSpecies = availableNurseries.reduce((sum, n) => sum + n.currentStock, 0);

            // 2. Check if the FULL remaining need can be satisfied
            if (perimeter.stillNeeds > 0 && totalStockForSpecies >= perimeter.stillNeeds) {
                // 3. Yes, it can. Assign plants from the best nurseries.
                let needed = perimeter.stillNeeds;
                const pUpdate: PerimeterUpdate = { id: perimeter.id, satisfied: needed, assigned: [] };

                for (const nursery of availableNurseries) {
                    if (needed <= 0) break;
                    
                    const nurseryState = tempNurseries.get(nursery.id)!;
                    const take = Math.min(needed, nurseryState.currentStock);

                    if (take > 0) {
                        pUpdate.assigned.push({ nurseryId: nursery.id, quantity: take });
                        nurseryState.currentStock -= take; // Decrease stock in our mutable copy
                        needed -= take;
                    }
                }
                perimeterUpdates.push(pUpdate);
            }
            // If it cannot be fully satisfied, do nothing for this perimeter.
        });
    });

    // Consolidate all nursery updates at the end
    const nurseryUpdates: NurseryUpdate[] = [];
    tempNurseries.forEach((updatedNursery, id) => {
        const originalNursery = allNurseries.find(n => n.id === id)!;
        if (updatedNursery.currentStock !== originalNursery.currentStock) {
            nurseryUpdates.push({ id, newStock: updatedNursery.currentStock });
        }
    });

    return { perimeterUpdates, nurseryUpdates };
};
