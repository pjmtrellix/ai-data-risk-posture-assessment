// Assessment Section Types
export type AssessmentSection = 'policy' | 'training' | 'technology';

// Risk Posture Levels
export type RiskPosture = 'High' | 'Medium' | 'Low';

// User Information
export interface UserInfo {
  name: string;
  email: string;
  industry: string;
  region: string;
  companySize: string;
  title: string;
}

// Assessment Question
export interface AssessmentQuestion {
  id: string;
  section: AssessmentSection;
  text: string;
  options: {
    value: string;
    text: string;
    score: number;
  }[];
}

// Assessment Response
export interface AssessmentResponse {
  questionId: string;
  answer: string;
  score: number;
  section: AssessmentSection;
}

// Section Score
export interface SectionScore {
  section: AssessmentSection;
  score: number;
  maxScore: number;
  questionCount: number;
}

// Risk Posture Result mapping
export interface RiskPostureMapping {
  minScore: number;
  maxScore: number;
  riskPosture: RiskPosture;
  label: string;
  description: string;
}

// Assessment Result
export interface AssessmentResult {
  assessmentId: string;
  timestamp: string;
  userInfo: UserInfo;
  responses: AssessmentResponse[];
  sectionScores: SectionScore[];
  totalScore: number;
  maxPossibleScore: number;
  riskPosture: RiskPosture;
  riskPostureLabel: string;
  riskPostureDescription: string;
  completionTime?: number;
}

// Navigation and State
export interface NavigationStep {
  id: string;
  title: string;
  path: string;
  completed: boolean;
  current: boolean;
}

// Form Options
export interface SelectOption {
  value: string;
  label: string;
}