
export type SatisfactionStatus = 'Satisfait' | 'Non Satisfait';

export interface AssignedNursery {
  nurseryId: string;
  quantity: number;
}

export interface Perimeter {
  id: string;
  dranef: string;
  dpanef: string;
  name: string;
  species: string;
  demand: number;
  satisfied: number;
  status: SatisfactionStatus;
  assignedNurseries: AssignedNursery[];
  latitude?: number;
  longitude?: number;
}

export interface Nursery {
  id: string;
  dranef: string;
  province: string;
  name: string;
  species: string;
  initialStock: number;
  currentStock: number;
  contractRef: string;
  latitude?: number;
  longitude?: number;
}
