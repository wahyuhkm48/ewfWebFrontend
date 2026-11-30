import type { DocumentType } from "@/features/shared/documents";

export type Experience = {
  company: string;
  position: string;
  start: string; // "2024-05"
  end: string; // kosong = masih berjalan
  description: string;
};

export type ProfileForm = {
  name: string;
  phone: string;
  birth_date: string;
  city: string;
  address: string;
  education_level: string;
  institution: string;
  major: string;
  graduation_year: string;
  linkedin_url: string;
  about: string;
  experiences: Experience[];
};

export type UserDocument = {
  id: number;
  type: DocumentType;
  name: string;
  mime: string;
  size: number;
  uploaded_at: string | null;
};

export type CompletenessItem = { key: string; label: string; required: boolean; done: boolean };

export type Completeness = { percent: number; ready: boolean; items: CompletenessItem[] };

export type ProfileData = {
  name: string;
  email: string;
  profile: {
    phone: string | null;
    birth_date: string | null;
    city: string | null;
    address: string | null;
    education_level: string | null;
    institution: string | null;
    major: string | null;
    graduation_year: number | null;
    linkedin_url: string | null;
    about: string | null;
    experiences: {
      company: string;
      position: string;
      start: string;
      end: string | null;
      description: string | null;
    }[];
  };
  documents: UserDocument[];
  completeness: Completeness;
};