export interface User {
  id: string;
  email: string;
  name: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Amaro {
  id: string;
  name: string;
  abv?: number;
  styleId?: string;
  description?: string;
  amarolistUrl?: string;
  imageUrl?: string | null;
  imageSource?: string | null;
  createdAt: string;
  updatedAt: string;
  style?: StyleCategory;
  manufacturers?: AmaroManufacturer[];
  locations?: AmaroLocation[];
  flavorProfile?: FlavorProfile;
  tastingNotes?: TastingNote[];
}

export interface Manufacturer {
  id: string;
  name: string;
  website?: string;
}

export interface Location {
  id: string;
  city?: string;
  region?: string;
  country: string;
}

export interface StyleCategory {
  id: string;
  name: string;
  description?: string;
  colorDescription?: string;
  examples?: string;
  flavorIntensities?: StyleFlavorIntensity[];
}

export interface FlavorProfile {
  id: string;
  amaroId: string;
  bitterness?: number;
  sweetness?: number;
  citrus?: number;
  darkFruit?: number;
  warmSpices?: number;
  mint?: number;
  menthol?: number;
  herbalGrassy?: number;
  woodResin?: number;
  floral?: number;
  vegetal?: number;
  nutty?: number;
  vanilla?: number;
  cocoa?: number;
  smokyRoasty?: number;
  body?: string;
  balance?: string;
  linger?: string;
}

export interface TastingNote {
  id: string;
  amaroId: string;
  reviewerId?: string;
  color?: string;
  nose?: string;
  taste?: string;
  aftertaste?: string;
  opinion?: string;
  createdAt: string;
  reviewer?: Reviewer;
}

export interface Reviewer {
  id: string;
  name: string;
  source?: string;
}

export interface AmaroManufacturer {
  id: string;
  amaroId: string;
  manufacturerId: string;
  manufacturer: Manufacturer;
}

export interface AmaroLocation {
  id: string;
  amaroId: string;
  locationId: string;
  isPrimary: boolean;
  location: Location;
}

export interface FlavorDescriptor {
  id: string;
  name: string;
}

export interface StyleFlavorIntensity {
  id: string;
  styleCategoryId: string;
  flavorDescriptorId: string;
  intensity: string;
  flavorDescriptor: FlavorDescriptor;
}

export interface UserTastingHistory {
  id: string;
  userId: string;
  amaroId: string;
  personalNotes?: string;
  rating?: number;
  tastedAt: string;
  updatedAt: string;
  amaro: Amaro;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Recipe {
  id: string;
  title: string;
  ingredients: string;
  method: string;
  glass?: string | null;
  garnish?: string | null;
  submittedBy?: string | null;
  sourceUrl?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  amaros: { id: string; name: string; imageUrl?: string | null }[];
}

export interface RecipeDraft {
  title: string;
  amaroIds: string[];
  ingredients: string;
  method: string;
  glass?: string;
  garnish?: string;
  submittedBy?: string;
  sourceUrl?: string;
  website?: string;
}

export interface BottleDraft {
  name: string;
  producer: string;
  country: string;
  region?: string;
  city?: string;
  style?: string;
  abv?: string;
  description?: string;
  sourceUrl: string;
  submittedBy?: string;
  website?: string;
}

export interface BottleSubmission extends Omit<BottleDraft, 'abv' | 'website'> {
  id: string;
  abv?: number | null;
  createdAt: string;
}

export interface NoteDraft {
  amaroId: string;
  color?: string;
  nose?: string;
  taste?: string;
  aftertaste?: string;
  opinion?: string;
  submittedBy?: string;
  website?: string;
}

export interface NoteSubmission extends Omit<NoteDraft, 'website'> {
  id: string;
  createdAt: string;
  amaro: { id: string; name: string };
}
