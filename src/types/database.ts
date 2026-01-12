export type AppRole = 'user' | 'agency' | 'rto';

export type RequestStatus = 
  | 'pending_agency_review'
  | 'damage_assessed'
  | 'price_quoted'
  | 'user_accepted'
  | 'user_rejected'
  | 'pending_rto_verification'
  | 'rto_approved'
  | 'rto_rejected'
  | 'certificate_issued'
  | 'completed';

export type DamageLevel = 'minor' | 'moderate' | 'severe' | 'total_loss';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

export interface Vehicle {
  id: string;
  user_id: string;
  registration_number: string;
  vehicle_type: string;
  make: string;
  model: string;
  year: number;
  mileage: number | null;
  fuel_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  image_url: string;
  image_type: string;
  ai_analysis: string | null;
  created_at: string;
}

export interface ScrapRequest {
  id: string;
  vehicle_id: string;
  user_id: string;
  agency_id: string | null;
  rto_id: string | null;
  status: RequestStatus;
  damage_level: DamageLevel | null;
  damage_description: string | null;
  predicted_price: number | null;
  final_price: number | null;
  user_accepted_price: boolean | null;
  rto_verification_notes: string | null;
  rto_rejection_reason: string | null;
  certificate_number: string | null;
  certificate_issued_at: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  vehicle?: Vehicle;
  profile?: Profile;
  images?: VehicleImage[];
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  related_request_id: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  request_id: string;
  user_id: string | null;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

// Helper type for request with full details
export interface ScrapRequestWithDetails extends ScrapRequest {
  vehicle: Vehicle;
  profile: Profile;
  images: VehicleImage[];
}
