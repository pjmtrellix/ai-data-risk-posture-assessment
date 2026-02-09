/**
 * API Configuration for CTI Assessment Application
 * Manages environment-specific API settings
 */

export interface ApiEndpoints {
  base: string;
  assessments: string;
  health: string;
}

export interface ApiConfiguration {
  endpoints: ApiEndpoints;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  apiKey?: string;
}

/**
 * Environment-specific API configurations
 */
const environments = {
  development: {
    endpoints: {
      base: 'http://localhost:3000',
      assessments: '/api/assessments',
      health: '/api/health',
    },
    timeout: 30000,
    retryAttempts: 3,
    retryDelay: 1000,
  },
  production: {
    endpoints: {
      base: import.meta.env.VITE_API_BASE_URL || '',
      assessments: '/assessments',
      health: '/health',
    },
    timeout: 30000,
    retryAttempts: 2,
    retryDelay: 2000,
    apiKey: import.meta.env.VITE_API_KEY,
  },
} as const;

/**
 * Detect current environment
 */
function getCurrentEnvironment(): keyof typeof environments {
  const mode = import.meta.env.MODE;
  
  if (mode === 'production') {
    return 'production';
  }
  
  return 'development';
}

/**
 * Get API configuration for current environment
 */
export function getApiConfiguration(): ApiConfiguration {
  const env = getCurrentEnvironment();
  const config = environments[env];
  
  // Validate required configuration
  if (env === 'production' && !config.endpoints.base) {
    console.warn('⚠️ Production API base URL not configured. Using development settings.');
    return environments.development;
  }
  
  return config;
}

/**
 * Build full API endpoint URL
 */
export function buildApiUrl(endpoint: string): string {
  const config = getApiConfiguration();
  return `${config.endpoints.base}${endpoint}`;
}

/**
 * API endpoint constants for easy reference
 */
export const API_ENDPOINTS = {
  SUBMIT_ASSESSMENT: '/assessments',
  GET_ASSESSMENT: (id: string) => `/assessments/${id}`,
  LIST_ASSESSMENTS: '/assessments',
  HEALTH_CHECK: '/health',
} as const;

/**
 * Check if API is properly configured
 */
export function validateApiConfiguration(): {
  isValid: boolean;
  issues: string[];
} {
  const config = getApiConfiguration();
  const issues: string[] = [];
  
  if (!config.endpoints.base) {
    issues.push('API base URL is not configured');
  }
  
  if (config.endpoints.base && !config.endpoints.base.startsWith('http')) {
    issues.push('API base URL must start with http:// or https://');
  }
  
  if (getCurrentEnvironment() === 'production' && !config.apiKey) {
    issues.push('API key is recommended for production environment');
  }
  
  return {
    isValid: issues.length === 0,
    issues,
  };
}

/**
 * Log API configuration for debugging (without sensitive data)
 */
export function logApiConfiguration(): void {
  const config = getApiConfiguration();
  const env = getCurrentEnvironment();
  
  console.log('🔧 API Configuration:', {
    environment: env,
    baseUrl: config.endpoints.base,
    timeout: config.timeout,
    retryAttempts: config.retryAttempts,
    hasApiKey: !!config.apiKey,
  });
  
  const validation = validateApiConfiguration();
  if (!validation.isValid) {
    console.warn('⚠️ API Configuration Issues:', validation.issues);
  }
}