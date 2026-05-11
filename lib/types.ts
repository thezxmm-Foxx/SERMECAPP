// User roles
export type UserRole = 'ADMIN' | 'JF' | 'AS' | 'TB';

// User type
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  hashedPassword: string;
  hasChangedPassword: boolean;
  profilePhoto?: string; // Base64 photo
  lastLogin?: Date;
  createdAt: Date;
}

// Quotation Item
export interface QuotationItem {
  id: string;
  description: string;
  laborHours: number;
  laborRatePerHour: number;
  partsCost: number;
  quantity: number;
  subtotal: number;
}

// Quotation Status
export type QuotationStatus = 'draft' | 'sent' | 'approved' | 'rejected';

// Photo Comment
export interface PhotoComment {
  id: string;
  photoIndex: number;
  authorName: string;
  content: string;
  createdAt: Date;
}

// Quotation type
export interface Quotation {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  vehiclePlate: string;
  vehicleVIN?: string;
  vehicleType: 'truck' | 'volquete' | 'bus' | 'tractor' | 'heavyMachinery' | 'lightVehicle';
  serviceType: 'repair' | 'maintenance' | 'inspection';
  items: QuotationItem[];
  diagnosis: string;
  photos: string[]; // Base64 or blob URLs
  photoComments?: PhotoComment[]; // Comments on photos
  status: QuotationStatus;
  subtotal: number;
  igv: number;
  total: number;
  createdBy: string; // user ID
  createdAt: Date;
  approvedBy?: string; // user ID
  approvedAt?: Date;
  rejectionReason?: string;
}

// Chat Message
export interface ChatMessage {
  id: string;
  senderName: string;
  senderRole: UserRole;
  senderId: string;
  content: string;
  photos?: string[]; // Base64 photos
  quotationId?: string;
  timestamp: Date;
}

// Auth Context type
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  setPasswordChanged: (value: boolean) => void;
  updateProfilePhoto: (photoBase64: string) => void;
}

// Quotation Context type
export interface QuotationContextType {
  quotations: Quotation[];
  addQuotation: (quotation: Quotation) => void;
  updateQuotation: (id: string, quotation: Partial<Quotation>) => void;
  getQuotation: (id: string) => Quotation | undefined;
  deleteQuotation: (id: string) => void;
  getFilteredQuotations: (status?: QuotationStatus) => Quotation[];
}

// Chat Context type
export interface ChatContextType {
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  deleteMessage: (messageId: string, deleteForAll: boolean, userId: string) => void;
  getQuotationMessages: (quotationId: string) => ChatMessage[];
}
