export interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_cycle: 'monthly' | 'quarterly' | 'annual';
  features: string[];
  is_popular: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  avatar_url: string;
  birth_date: string | null;
  goal: string;
  plan_id: string | null;
  created_at: string;
}

export interface GymClass {
  id: string;
  name: string;
  description: string;
  instructor: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  capacity: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  created_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  class_id: string;
  booked_date: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  created_at: string;
}

export interface Workout {
  id: string;
  user_id: string;
  title: string;
  day_label: string;
  notes: string;
  created_at: string;
}

export interface Exercise {
  id: string;
  workout_id: string;
  name: string;
  sets: number;
  reps: number;
  rest_seconds: number;
  notes: string;
  created_at: string;
}

export interface Measurement {
  id: string;
  user_id: string;
  weight_kg: number | null;
  chest_cm: number | null;
  waist_cm: number | null;
  hip_cm: number | null;
  arm_cm: number | null;
  thigh_cm: number | null;
  recorded_at: string;
}

export interface ClassWithEnrollmentCount extends GymClass {
  confirmed_count: number;
}
