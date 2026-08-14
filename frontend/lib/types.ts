export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  average_cycle_length: number;
  average_period_length: number;
  cycle_frequency: "regular" | "irregular";
  tracks_symptoms: boolean;
  tracks_temperature: boolean;
  tracks_cervical_mucus: boolean;
  onboarding_completed: boolean;
  timezone?: string;
}

export interface CycleSummary {
  id: string;
  start_date: string;
  end_date?: string;
  period_end_date?: string;
  cycle_length: number;
  period_length: number;
  cycle_stage: "period" | "follicular" | "ovulation" | "luteal" | "unknown";
  fertile: boolean;
  cycle_frequency: "regular" | "irregular";
  predicted_ovulation_date?: string;
  predicted_fertile_window_start?: string;
  predicted_fertile_window_end?: string;
  predicted_next_cycle_start?: string;
  predicted_next_cycle_end?: string;
  prediction_generated_at: string;
  prediction_method: "manual" | "moving_average" | "weighted_average";
  prediction_confidence?: number;
  is_active: boolean;
  day_of_cycle: number;
  days_until_next_period: number | null;
}

export interface DailyLog {
  _id: string;
  date: string;
  flow_level?: string;
  symptoms: string[];
  mood: string[];
  notes?: string;
  temperature?: number;
  cervical_mucus?: string;
}

export interface CalendarDay {
  date: string;
  status:
    | "period"
    | "follicular"
    | "ovulation"
    | "luteal"
    | "predicted-period"
    | null;
  fertile_window: boolean;
  fertile_window_position:
    | "before-ovulation"
    | "ovulation"
    | "after-ovulation"
    | null;
  log: {
    flow_level?: string;
    symptoms: string[];
    mood: string[];
  } | null;
}

export interface MetricsSummary {
  completed_cycle_count: number;
  average_cycle_length: number;
  average_period_length: number;
  cycle_variance: number;
  tracked_log_count: number;
  top_symptoms: Array<{ name: string; value: number }>;
  top_moods: Array<{ name: string; value: number }>;
}

export interface TrackingOptions {
  flow_levels: string[];
  symptoms: string[];
  moods: string[];
  cervical_mucus: string[];
}

export interface DashboardResponse {
  user: UserProfile;
  active_cycle: CycleSummary | null;
  today_log: DailyLog | null;
  recent_cycles: CycleSummary[];
  recent_logs: DailyLog[];
  metrics: MetricsSummary;
  calendar_days: CalendarDay[];
  tracking_options: TrackingOptions;
}

export interface InsightsData {
  summary: MetricsSummary;
  cycle_trend: Array<{
    label: string;
    cycle_length: number;
    period_length: number;
    confidence: number;
  }>;
  symptom_frequency: Array<{ name: string; value: number }>;
  mood_frequency: Array<{ name: string; value: number }>;
  adherence: Array<{ month: string; logs: number }>;
}

export type InsightsResponse = InsightsData;

export interface ReportData {
  generated_at: string;
  patient: {
    username: string;
    email: string;
    timezone?: string;
  };
  active_cycle: CycleSummary | null;
  recent_cycles: CycleSummary[];
  recent_logs: DailyLog[];
  metrics: MetricsSummary;
}

export type ReportResponse = ReportData;

export interface ProfilePayload {
  username: string;
  email: string;
  average_cycle_length: number;
  average_period_length: number;
  cycle_frequency: "regular" | "irregular";
  tracks_symptoms: boolean;
  tracks_temperature: boolean;
  tracks_cervical_mucus: boolean;
  timezone?: string;
}

export interface CreateCyclePayload {
  start_date: string;
  cycle_length: number;
  period_length: number;
  cycle_frequency: "regular" | "irregular";
}

export interface DailyLogPayload {
  date: string;
  flow_level: string;
  symptoms: string[];
  mood: string[];
  notes?: string;
  temperature?: number;
  cervical_mucus?: string;
}
