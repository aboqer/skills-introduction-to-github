export interface Commitment {
  id: number;
  commitmentNumber: string;
  commitmentDate: string;
  personName: string;
  personIdNumber: string;
  personPhone?: string;
  nationality?: string;
  vehiclePlate?: string;
  vehicleType?: string;
  vehicleColor?: string;
  vehicleModel?: string;
  commitmentType: 'unauthorized_passengers' | 'no_plate' | 'violation' | 'other';
  notes?: string;
  officerName: string;
  receiverAssistant?: string;
  attachment?: string;
  status: 'active' | 'completed' | 'cancelled' | 'overdue';
  createdAt: string;
}

export interface Violation {
  id: number;
  violationNumber: string;
  date: string;
  location: string;
  personName: string;
  idNumber: string;
  nationality: string;
  phone?: string;
  vehiclePlate?: string;
  vehicleType?: string;
  vehicleColor?: string;
  vehicleModel?: string;
  violationType: string;
  description: string;
  actionTaken: string;
  attachments?: string[];
  status: string;
  createdAt: string;
}

export interface CustodyRecord {
  id: number;
  recordNumber: string;
  date: string;
  ownerName: string;
  ownerPhone?: string;
  ownerNationality?: string;
  location: string;
  items: Array<{
    name: string;
    quantity: number;
    description?: string;
  }>;
  status: 'held' | 'partially_delivered' | 'delivered' | 'cancelled';
  notes?: string;
  attachments?: string[];
  createdAt: string;
}

export interface Report {
  id: number;
  reportNumber: string;
  date: string;
  type: 'report' | 'complaint';
  subject: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  attachments?: string[];
  createdAt: string;
}

export interface Detainee {
  id: number;
  detaineeNumber: string;
  personName: string;
  idNumber: string;
  nationality: string;
  phone?: string;
  reason: string;
  requestingAuthority: string;
  status: 'active' | 'released' | 'transferred' | 'closed';
  entryDate: string;
  releaseDate?: string;
  notes?: string;
  attachments?: string[];
  createdAt: string;
}
