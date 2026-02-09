// Assessment Types
export type AssessmentType = 'quick' | 'full';

export type MaturityLevel = 0 | 1 | 2 | 3;

export type AssessmentDomain = 'threat' | 'situation' | 'response' | 'risk' | 'program';

// Full Assessment Extended Domains
export type FullAssessmentDomain = AssessmentDomain | 'governance' | 'sharing' | 'requirements' | 'collection' | 'analysis' | 'dissemination';

// Sub-domains for comprehensive assessment
export interface AssessmentSubDomain {
  id: string;
  name: string;
  domain: AssessmentDomain;
  description: string;
  questionCount: number;
}

// User Information
export interface UserInfo {
  name: string;
  email: string;
  industry: string;
  region: string;
  companySize: string;
  title: string;
}

// Assessment Question (Enhanced for Full Assessment)
export interface AssessmentQuestion {
  id: string;
  domain: AssessmentDomain;
  subDomain?: string;
  category?: string;
  text: string;
  description?: string;
  helpText?: string;
  options: {
    value: string;
    text: string;
    score: number;
    level: string;
  }[];
  weight?: number; // For weighted scoring in full assessment
  required?: boolean;
  dependsOn?: string[]; // Question dependencies
}

// Full Assessment Section
export interface AssessmentSection {
  id: string;
  title: string;
  description: string;
  domain: AssessmentDomain;
  subDomain?: string;
  questions: AssessmentQuestion[];
  estimatedMinutes: number;
}

// Assessment Response
export interface AssessmentResponse {
  questionId: string;
  answer: string;
  score: number;
  domain: AssessmentDomain;
}

// Assessment Results
export interface DomainScore {
  domain: AssessmentDomain;
  score: number;
  maxScore: number;
  percentage: number;
}

export interface AssessmentResult {
  assessmentId: string;
  timestamp: string;
  assessmentType: AssessmentType;
  userInfo: UserInfo;
  responses: AssessmentResponse[];
  domainScores: DomainScore[];
  overallScore: number;
  overallPercentage: number;
  completionTime?: number; // Time taken in minutes
  sectionsCompleted?: string[];
  recommendations?: Recommendation[];
  benchmarkData?: BenchmarkData;
}

// Advanced Analytics Types
export interface Recommendation {
  id: string;
  domain: AssessmentDomain;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionItems: string[];
  resources: ResourceLink[];
  estimatedEffort: string;
  expectedImpact: string;
}

export interface ResourceLink {
  title: string;
  url: string;
  type: 'article' | 'tool' | 'framework' | 'standard' | 'training';
}

export interface BenchmarkData {
  industry: {
    average: number | null;
    percentile: number;
    sampleSize: number;
    confidence?: string;
    dataSource?: string;
    message?: string;
  };
  companySize: {
    average: number | null;
    percentile: number;
    sampleSize: number;
    confidence?: string;
    dataSource?: string;
    message?: string;
  };
  region: {
    average: number | null;
    percentile: number;
    sampleSize: number;
    confidence?: string;
    dataSource?: string;
    message?: string;
  };
  domainComparisons: {
    [key in AssessmentDomain]: {
      userScore: number;
      industryAverage: number;
      percentile: number;
    };
  };
  lastUpdated?: string;
  dataQuality?: {
    overall: string;
    industry: string;
    region: string;
    companySize: string;
    totalAssessments: number;
    recommendations: string[];
  };
}

export interface HistoricalAssessment {
  assessmentId: string;
  timestamp: string;
  overallPercentage: number;
  domainScores: DomainScore[];
  assessmentType: AssessmentType;
}

export interface TrendAnalysis {
  overallTrend: 'improving' | 'declining' | 'stable';
  trendPercentage: number;
  domainTrends: {
    [key in AssessmentDomain]: {
      trend: 'improving' | 'declining' | 'stable';
      changePercentage: number;
    };
  };
  recommendations: string[];
}

// Export Types
export interface ExportOptions {
  format: 'pdf' | 'excel' | 'json';
  includeRecommendations: boolean;
  includeBenchmarks: boolean;
  includeHistorical: boolean;
  customBranding?: {
    logo?: string;
    organizationName?: string;
    colors?: {
      primary: string;
      secondary: string;
    };
  };
}

export interface ExportData {
  assessmentResult: AssessmentResult;
  historicalData?: HistoricalAssessment[];
  trendAnalysis?: TrendAnalysis;
  exportOptions: ExportOptions;
  generatedAt: string;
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