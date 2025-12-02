
export type Role = 'Client' | 'Advocate' | 'Judge';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  image?: string;
  // Advocate/Judge specific optional fields for registration flow
  specialization?: string; 
  verified?: boolean; 
  location?: string;
  experience?: number;
  casesWon?: number;
  rating?: number;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  uploadedBy: string; // User ID
  uploadDate: string;
  url: string; // Mock URL
}

export interface Hearing {
  id: string;
  date: string;
  judgeId: string;
  notes: string;
  outcome?: string;
}

export interface Advocate {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  rating: number;
  location: string;
  image: string;
  verified: boolean;
  casesWon: number;
}

export interface Case {
  id: string;
  title: string;
  description: string;
  type: 'Civil' | 'Criminal' | 'Corporate' | 'Family';
  status: 'Draft' | 'Pending Advocate' | 'Review' | 'Filed' | 'In Progress' | 'Closed';
  clientId: string;
  clientName?: string; // Display name for Advocate/Judge
  advocateId?: string;
  advocateName?: string; // Display name for Client/Judge
  judgeId?: string;
  nextHearing?: string;
  lastUpdate: string;
  whatsappUpdates: boolean;
  documents: Document[];
  hearings: Hearing[];
  verdict?: string;
  otpVerified: boolean;
  courtType?: string;
  courtName?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}