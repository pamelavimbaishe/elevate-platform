export type Membership = {
  id: string
  organization: string
  organization_name: string
  role: 'OWNER' | 'ADMIN' | 'HR' | 'MANAGER' | 'EMPLOYEE'
  employee_profile: string | null
}

export type User = {
  id: string
  email: string
  first_name: string
  last_name: string
  full_name: string
  memberships: Membership[]
}

export type EmployeeProfile = {
  id: string
  employee_number: string
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone: string
  department: string | null
  department_name: string | null
  job_role: string | null
  job_role_name: string | null
  manager: string | null
  manager_name: string | null
  location: string
  hire_date: string | null
  employment_status: string
  bio: string
  career_aspirations: string
  skills: EmployeeSkill[]
  certifications: Certification[]
  education: Education[]
  projects: ProjectContribution[]
}

export type Skill = { id: string; name: string; category: string; description: string }
export type EmployeeSkill = { id: string; skill: string; skill_name: string; skill_category: string; proficiency: number; years_experience: number | null; is_primary: boolean }
export type Certification = { id: string; name: string; issuer: string; status: string; issue_date: string | null; expiry_date: string | null }
export type Education = { id: string; institution: string; qualification: string; field_of_study: string; year_completed: number | null }
export type ProjectContribution = { id: string; title: string; description: string; outcomes: string; start_date: string | null; end_date: string | null }

export type OnboardingTaskCompletion = {
  id: string
  task: string
  task_title: string
  task_type: string
  is_mandatory: boolean
  requires_evidence: boolean
  requires_signoff: boolean
  status: string
  completed_at: string | null
  evidence_url: string
  signed_off_at: string | null
  signed_off_by_name: string | null
  signoff_notes: string
}

export type OnboardingAssignment = {
  id: string
  employee_profile: string
  employee_name: string
  pathway: string
  pathway_name: string
  start_date: string
  due_date: string | null
  status: string
  progress_percent: number
  task_completions: OnboardingTaskCompletion[]
}

export type DevelopmentPlan = {
  id: string
  employee_profile: string
  employee_name: string
  title: string
  period_start: string | null
  period_end: string | null
  status: string
  summary: string
  goals: Goal[]
}

export type Goal = { id: string; plan: string; objective?: string | null; objective_title?: string | null; title: string; goal_type: string; status: string; progress_percent: number; target_date: string | null }
export type Objective = { id: string; title: string; description: string; owner_department_name?: string | null; period_start?: string | null; period_end?: string | null; status: string; goal_count: number; avg_progress: number }

export type TrainingActivity = {
  id: string
  employee_name: string
  title: string
  activity_type: string
  provider: string
  cost: string
  currency: string
  status: string
  outcome_rating: number | null
  start_date: string | null
}

export type CheckIn = {
  id: string
  employee_name: string
  manager_name?: string | null
  scheduled_for: string
  status: string
  employee_summary: string
  manager_summary: string
  wins: string
  blockers: string
  next_steps: string
}

export type FeedbackRequest = {
  id: string
  employee_name: string
  reviewer_name?: string | null
  requested_by_name?: string | null
  question: string
  status: string
  response_text: string
  submitted_at: string | null
  created_at: string
}

export type Recognition = {
  id: string
  recipient_name: string
  given_by_name: string | null
  recognition_type: string
  title: string
  message: string
  created_at: string
}

export type OverviewAnalytics = {
  headcount: { total: number; active: number; on_leave: number; contract: number }
  onboarding: { total_assignments: number; not_started: number; in_progress: number; completed: number; overdue: number; completion_rate: number; avg_days_to_complete: number | null }
  training: { total_activities: number; completed: number; total_investment: number; currency: string }
  recognition: { total_recognitions: number; milestones_this_quarter: number }
  performance: { goals_total: number; goals_completed: number; goals_completion_rate: number; checkins_this_month: number; feedback_pending: number }
}

export type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] }
