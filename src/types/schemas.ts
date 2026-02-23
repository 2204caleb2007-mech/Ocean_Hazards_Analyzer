
export type HazardType = 'tsunami' | 'storm_surge' | 'rip_current' | 'algal_bloom' | 'coastal_erosion' | 'other';
export type Severity = 'low' | 'moderate' | 'high' | 'severe';
export type UserRole = 'public' | 'researcher' | 'coastal_manager' | 'admin' | 'moderator';
export type ReportStatus = 'verified' | 'rejected' | 'incorporated' | 'pending';

export interface LocationPoint {
    latitude: number;
    longitude: number;
}

// Hazard Schemas
export interface HazardEventCreate {
    hazard_type: HazardType;
    severity: Severity;
    location: LocationPoint;
    region?: string;
    magnitude?: number;
    event_time: string; // ISO datetime
    source?: string; // default "manual"
    extra_data?: Record<string, any>;
}

export interface HazardEventResponse {
    id: string; // UUID
    hazard_type: HazardType; // Using HazardType here assuming strict backend validation
    severity: Severity;
    location: Record<string, any>; // likely {lat: ..., lon: ...}
    region?: string;
    magnitude?: number;
    event_time: string;
    detected_at: string;
    source: string;
    confidence_score?: number;
    extra_data?: Record<string, any>;
    verified: boolean;
}

export interface RealtimeHazardsResponse {
    tsunami: Record<string, any>;
    storm_surge: Record<string, any>;
    rip_currents: Record<string, any>;
    harmful_algal_blooms: Record<string, any>;
    coastal_erosion: Record<string, any>;
    last_updated: string;
}

export interface HazardPredictionRequest {
    region: string;
    hazard_type: string;
    timeframe: string;
    parameters?: Record<string, any>;
}

export interface HazardPredictionResponse {
    id: string;
    hazard_type: string;
    prediction_time: string;
    predicted_magnitude?: number;
    confidence_interval?: number[];
    risk_level: string;
    affected_areas: string[];
    model_version: string;
    created_at: string;
}

// User Schemas
export interface UserCreate {
    email: string;
    password: string;
    full_name?: string;
    organization?: string;
    role?: UserRole;
}

export interface UserLogin {
    email: string;
    password: string;
}

export interface UserUpdate {
    full_name?: string;
    organization?: string;
    notification_preferences?: Record<string, any>;
}

export interface UserResponse {
    id: string;
    email: string;
    full_name?: string;
    organization?: string;
    role: UserRole;
    is_active: boolean;
    email_verified: boolean;
    created_at: string;
    last_login?: string;
    notification_preferences: Record<string, any>;
}

export interface Token {
    access_token: string;
    refresh_token?: string;
    token_type: string;
    expires_in: number;
}

// Report Schemas
export interface ReportCreate {
    hazard_type: HazardType;
    location: LocationPoint;
    description: string;
    severity?: Severity;
    media_urls?: string[];
}

export interface ReportResponse {
    id: string; // UUID
    user_id?: string; // UUID
    hazard_type: string;
    location: Record<string, any>;
    description: string;
    severity?: string;
    media_urls: string[];
    status: string;
    created_at: string;
    verified_by?: string; // UUID
    verification_notes?: string;
    upvotes: number;
    downvotes: number;
}

export interface ReportVerification {
    status: string;
    verification_notes?: string;
}

export interface ReportVote {
    vote_type: 'upvote' | 'downvote';
}

// Analytics Schemas
export interface SavedAnalysisBase {
    title: string;
    analysis_type: string;
    parameters: Record<string, any>;
    results_summary?: Record<string, any>;
}

export interface SavedAnalysisCreate extends SavedAnalysisBase { }

export interface SavedAnalysisResponse extends SavedAnalysisBase {
    id: number;
    user_id: string; // UUID
    created_at: string;
}
