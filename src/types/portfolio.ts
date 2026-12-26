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
  academicRank: string;
  rankEffectiveDate: string;
  occupation: string;
  studyProgram: string;
  concentration: string;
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
  thesis?: string;
  advisors?: string[];
  startYear?: number | null;
  endYear?: number | null;
}

export interface CareerEntry {
  id: string;
  role: string;
  institution?: string | null;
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
  isSelfPublication?: boolean;
  cvYear?: number | null;
  publicationYear?: number | null;
  publicationDate?: string;
  venue?: string;
  publisher?: string;
  series?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  issn?: string;
  electronicIssn?: string;
  printIssn?: string;
  isbn?: string;
  doi?: string | null;
  url?: string | null;
  note?: string;
}

export interface BookEntry {
  id: string;
  title: string;
  authors?: string;
  publisher?: string | null;
  city?: string;
  isbn?: string | null;
  cvYear?: number;
  publicationYear?: number | null;
  url?: string | null;
  note?: string;
}

export interface CopyrightEntry {
  id: string;
  title: string;
  registrationNumber?: string | null;
  registrationDate?: string | null;
  documentType?: string;
  url?: string | null;
}

export interface AwardEntry {
  id: string;
  title: string;
  giver?: string;
  year?: number | null;
  description?: string;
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
  awards?: AwardEntry[];
}

export interface FeaturedWorkItem {
  id: string;
  anchorId?: string;
  category: "penelitian" | "buku" | "hak-cipta" | "penghargaan";
  categoryLabel: string;
  title: string;
  periodLabel: string;
  subtitle?: string;
}
