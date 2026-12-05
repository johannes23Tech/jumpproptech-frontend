// Public QR onboarding system (marketing -> available units -> viewing -> contract).
//
// These types describe the tenant-facing onboarding flow. Legal contract wording
// remains in the management-approved templates (see types/contracts.ts).

export type UnitStatus = 'Vacant' | 'Occupied' | 'Maintenance' | string;

export interface AvailableUnit {
  id: number;
  unit_number: string;
  property_name: string | null;
  building_name: string | null;
  size_dimensions: string | null;
  monthly_rent: number | string;
  status: UnitStatus;
  prepaid_meter_number: string | null;
}

export interface AvailableUnitsResponse {
  units: AvailableUnit[];
  fully_occupied: boolean;
  message: string;
}

export interface ViewingSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  available: boolean;
}

export interface ViewingBooking {
  id: number;
  unit_id: number;
  unit_number: string;
  tenant_name: string;
  tenant_email: string;
  tenant_phone: string;
  slot_id: number;
  slot_date: string;
  slot_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
}

export interface ContractForm {
  unit_id: number;
  unit_number: string;
  google_form_url: string;
  contract_id: number | null;
  contract_reference: string | null;
  title: string;
  description: string;
}

// Marketing (poster / billboard) QR code. One main QR that links to the public
// available-units page so prospects can browse vacant units.
export interface MarketingQr {
  id: number;
  token: string;
  url: string;
  label: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
}

export type PaymentMethod = 'cash' | 'eft' | 'card_machine' | 'ozow';

export interface CardMachinePayment {
  id: number;
  tenant_id: number;
  unit_id: number;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  note: string | null;
  recorded_at: string;
}
