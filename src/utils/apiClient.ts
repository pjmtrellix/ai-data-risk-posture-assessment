/**
 * API Client for CTI Assessment Backend
 * Handles HTTP requests to AWS API Gateway endpoints
 */

export interface ApiConfig {
  baseUrl: string;
  timeout?: number;
  apiKey?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
  timestamp?: string;
}

export interface AssessmentSubmission {
  assessmentId: string;
  userInfo: {
    name: string;
    email: string;
    industry: string;
    region: string;
    companySize: string;
    title: string;
  };
  responses: Array<{
    questionId: string;
    answer: string;
    score: number;
    domain: string;
  }>;
  domainScores: Array<{
    domain: string;
    score: number;
    maxScore: number;
    percentage: number;
  }>;
  overallScore: number;
  overallPercentage: number;
  assessmentType: 'quick' | 'full';
}

export class ApiClient {
  private config: ApiConfig;

  constructor(config: ApiConfig) {
    this.config = {
      timeout: 30000, // 30 second default timeout
      ...config
    };
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.config.apiKey) {
      defaultHeaders['X-Api-Key'] = this.config.apiKey;
    }

    const requestOptions: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      console.log('Making API request to:', url);
      console.log('Request options:', requestOptions);
      
      const response = await fetch(url, {
        ...requestOptions,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      console.log('Response status:', response.status);

      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        return {
          status: response.status,
          error: responseData.error || `HTTP ${response.status}: ${response.statusText}`,
          timestamp: responseData.timestamp,
        };
      }

      return {
        status: response.status,
        data: responseData,
        timestamp: responseData.timestamp,
      };
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          return {
            status: 408,
            error: 'Request timeout - please try again',
          };
        }

        return {
          status: 0,
          error: error.message.includes('fetch') 
            ? 'Network error - please check your connection'
            : error.message,
        };
      }

      return {
        status: 0,
        error: 'An unexpected error occurred',
      };
    }
  }

  /**
   * Submit assessment results to backend
   */
  async submitAssessment(submission: AssessmentSubmission): Promise<ApiResponse<{
    message: string;
    assessmentId: string;
    timestamp: string;
  }>> {
    return this.makeRequest('/api/assessments', {
      method: 'POST',
      body: JSON.stringify(submission),
    });
  }

  /**
   * Retrieve assessment by ID
   */
  async getAssessment(assessmentId: string): Promise<ApiResponse<AssessmentSubmission & {
    timestamp: string;
    createdAt: string;
    updatedAt: string;
  }>> {
    return this.makeRequest(`/api/assessments/${encodeURIComponent(assessmentId)}`, {
      method: 'GET',
    });
  }

  /**
   * List assessments (admin function or by email)
   */
  async listAssessments(options: {
    email?: string;
    limit?: number;
  } = {}): Promise<ApiResponse<{
    assessments: Array<AssessmentSubmission & { timestamp: string }>;
    count: number;
  }>> {
    const params = new URLSearchParams();

    if (options.email) params.set('email', options.email);
    if (options.limit) params.set('limit', options.limit.toString());

    const queryString = params.toString();
    const endpoint = queryString ? `/api/assessments?${queryString}` : '/api/assessments';

    return this.makeRequest(endpoint, {
      method: 'GET',
    });
  }

  /**
   * Get dynamic benchmark data
   */
  async getBenchmarks(options: {
    industry?: string;
    region?: string;
    companySize?: string;
  } = {}): Promise<ApiResponse<{
    industry: {
      average: number | null;
      sampleSize: number;
      confidence: string;
      standardDeviation?: number;
    };
    companySize: {
      average: number | null;
      sampleSize: number;
      confidence: string;
      standardDeviation?: number;
    };
    region: {
      average: number | null;
      sampleSize: number;
      confidence: string;
    };
    overall: {
      average: number | null;
      sampleSize: number;
      confidence: string;
      standardDeviation?: number;
    };
    domainComparisons: {
      [domain: string]: {
        average: number | null;
        sampleSize: number;
        confidence: string;
      };
    };
    lastUpdated: string;
    dataQuality: {
      overall: string;
      industry: string;
      region: string;
      companySize: string;
      totalAssessments: number;
      recommendations: string[];
    };
  }>> {
    const params = new URLSearchParams();
    
    if (options.industry) params.set('industry', options.industry);
    if (options.region) params.set('region', options.region);
    if (options.companySize) params.set('companySize', options.companySize);
    
    const queryString = params.toString();
    const endpoint = queryString ? `/api/benchmarks?${queryString}` : '/api/benchmarks';

    return this.makeRequest(endpoint, {
      method: 'GET',
    });
  }

  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<ApiResponse<{ status: string; timestamp: string }>> {
    return this.makeRequest('/health', {
      method: 'GET',
    });
  }
}

/**
 * Get API configuration from environment variables or defaults
 */
export function getApiConfig(): ApiConfig {
  // Use same origin (empty string) by default - API is served from same server
  // Can be overridden with VITE_API_BASE_URL for external API Gateway
  const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
  const apiKey = import.meta.env.VITE_API_KEY;

  console.log('API Config - Base URL:', baseUrl || '(same origin)');

  return {
    baseUrl,
    apiKey,
    timeout: 30000,
  };
}

/**
 * Default API client instance
 */
export const apiClient = new ApiClient(getApiConfig());

/**
 * API error types for better error handling
 */
export const ApiErrorType = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT', 
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  UNKNOWN: 'UNKNOWN',
} as const;

export type ApiErrorType = typeof ApiErrorType[keyof typeof ApiErrorType];

/**
 * Categorize API errors for better UX
 */
export function categorizeApiError(response: ApiResponse<unknown>): ApiErrorType {
  if (response.status === 0) {
    return response.error?.includes('timeout') 
      ? ApiErrorType.TIMEOUT 
      : ApiErrorType.NETWORK_ERROR;
  }

  switch (response.status) {
    case 400:
      return ApiErrorType.VALIDATION_ERROR;
    case 404:
      return ApiErrorType.NOT_FOUND;
    case 409:
      return ApiErrorType.CONFLICT;
    case 408:
      return ApiErrorType.TIMEOUT;
    case 500:
    case 502:
    case 503:
    case 504:
      return ApiErrorType.SERVER_ERROR;
    default:
      return ApiErrorType.UNKNOWN;
  }
}

/**
 * User-friendly error messages
 */
export function getErrorMessage(response: ApiResponse<unknown>): string {
  const errorType = categorizeApiError(response);

  switch (errorType) {
    case ApiErrorType.NETWORK_ERROR:
      return 'Unable to connect to the server. Please check your internet connection and try again.';
    case ApiErrorType.TIMEOUT:
      return 'The request took too long to complete. Please try again.';
    case ApiErrorType.VALIDATION_ERROR:
      return response.error || 'Please check your input and try again.';
    case ApiErrorType.NOT_FOUND:
      return 'The requested assessment was not found.';
    case ApiErrorType.CONFLICT:
      return 'This assessment has already been submitted.';
    case ApiErrorType.SERVER_ERROR:
      return 'A server error occurred. Please try again later.';
    default:
      return response.error || 'An unexpected error occurred. Please try again.';
  }
}