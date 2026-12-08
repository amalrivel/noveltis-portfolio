export interface ExpertiseItem {
  id: string;
  label: string;
  description?: string;
}

export interface ProfilePhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ProfileData {
  fullName: string;
  role: string;
  affiliation: string;
  shortBio: string;
  fullBio: string;
  expertise: ExpertiseItem[];
  photo?: ProfilePhoto | null;
}

export interface ContactData {
  email?: string | null;
  academicLinks?: Array<{
    label: string;
    url: string;
  }>;
}

export interface EducationEntry {
  id: string;
  degree: string;
  institution: string;
  field?: string;
  startYear?: number | null;
  endYear?: number | null;
}

export interface CareerEntry {
  id: string;
  role: string;
  institution: string;
  startYear?: number | null;
  endYear?: number | null;
  isCurrent?: boolean;
  note?: string;
}

export interface TrainingEntry {
  id: string;
  title: string;
  organizer?: string;
  year?: number | null;
}

export interface ResearchEntry {
  id: string;
  title: string;
  activityYear?: number | null;
  publicationYear?: number | null;
  doi?: string | null;
  url?: string | null;
  note?: string;
}

export interface BookEntry {
  id: string;
  title: string;
  publisher?: string | null;
  isbn?: string | null;
  publicationYear?: number | null;
  url?: string | null;
  note?: string;
}

export interface CopyrightEntry {
  id: string;
  title: string;
  registrationNumber?: string | null;
  registrationDate?: string | null;
  url?: string | null;
}

export interface PortfolioData {
  profile: ProfileData;
  contact: ContactData;
  featuredWorkIds: string[];
  education: EducationEntry[];
  career: CareerEntry[];
  training: TrainingEntry[];
  research: ResearchEntry[];
  books: BookEntry[];
  copyrights: CopyrightEntry[];
}

export interface FeaturedWorkItem {
  id: string;
  category: "penelitian" | "buku" | "hak-cipta";
  categoryLabel: string;
  title: string;
  periodLabel: string;
  subtitle?: string;
}
