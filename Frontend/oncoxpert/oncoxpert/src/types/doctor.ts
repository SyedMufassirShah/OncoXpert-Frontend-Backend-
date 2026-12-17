import { CaseSymptom, PrescriptionResponse } from "@/lib/api";

export interface User {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  date_of_birth: string;
  is_doctor: boolean;
  is_patient: boolean;
  is_verified: boolean;
}

export interface Patient {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  phone: string;
  gender: string;
  date_of_birth: string;
}

export interface DoctorCase {
  id: number;
  patient: User;
  doctor: User | null;
  specialization_required: string;
  description: string;
  symptoms: CaseSymptom[];
  status:
    | "pending"
    | "in_progress"
    | "completed"
    | "cancelled"
    | "diagnosed"
    | "closed";
  created_at: string;
  updated_at?: string;
  diagnosis?: {
    result: string;
    confidence: number;
    notes: string;
  } | null;
  prescription?: PrescriptionResponse;
  comments?: string;
  images?: Array<{ id: number; image: string }>;
}

export interface DiagnosisResult {
  result: string;
  confidence: number;
  notes: string;
}
