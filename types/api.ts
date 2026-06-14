// Auth
export interface LoginRequest {
  matricule: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface User {
  matricule: string;
  role: string;
  nom?: string;
  prenom?: string;
  [key: string]: unknown;
}

// Cartes
export interface Carte {
  id: number;
  numero: string;
  nom: string;
  post_nom: string;
  prenom: string;
  grade: string;
  matricule: string;
  fonction: string;
  date: string;
  image_url?: string;
  profil_url?: string;
}

export interface CarteCreateRequest {
  nom: string;
  post_nom: string;
  prenom: string;
  grade: string;
  matricule: string;
  fonction: string;
  date: string;
  profil?: File;
}

export interface CarteStats {
  total_cartes: number;
  cartes_today: number;
  cartes_this_week: number;
  cartes_this_month: number;
  [key: string]: unknown;
}

export interface Grade {
  id: number | string;
  nom: string;
  [key: string]: unknown;
}

// Activities
export interface Activity {
  id: number;
  action: string;
  details: string;
  user_matricule: string;
  carte_numero: string;
  created_at: string;
}

// API Responses
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface APIError {
  [key: string]: string | string[];
}

export interface CarteFilters {
  grade?: string;
  matricule?: string;
  numero?: string;
  date?: string;
  search?: string;
  page?: number;
}

export interface ActivityFilters {
  action?: string;
  matricule?: string;
  numero?: string;
  page?: number;
}
