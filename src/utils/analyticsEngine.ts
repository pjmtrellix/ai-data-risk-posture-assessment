import type { 
  AssessmentResult, 
  BenchmarkData, 
  Recommendation,
  HistoricalAssessment,
  TrendAnalysis,
  AssessmentDomain,
  UserInfo
} from '../types';

import { apiClient } from './apiClient';

// Fallback industry benchmark data for when API is unavailable
const FALLBACK_INDUSTRY_BENCHMARKS = {
  'technology': {
    overall: { average: 72, samples: 1250 },
    domains: {
      threat: 75, situation: 71, response: 78, risk: 69, program: 73
    }
  },
  'financial-services': {
    overall: { average: 78, samples: 890 },
    domains: {
      threat: 81, situation: 77, response: 82, risk: 75, program: 79
    }
  },
  'healthcare': {
    overall: { average: 65, samples: 620 },
    domains: {
      threat: 67, situation: 63, response: 69, risk: 61, program: 68
    }
  },
  'government': {
    overall: { average: 76, samples: 340 },
    domains: {
      threat: 79, situation: 74, response: 80, risk: 73, program: 77
    }
  },
  'defense': {
    overall: { average: 82, samples: 180 },
    domains: {
      threat: 85, situation: 81, response: 86, risk: 78, program: 82
    }
  },
  'energy': {
    overall: { average: 74, samples: 290 },
    domains: {
      threat: 76, situation: 72, response: 78, risk: 71, program: 75
    }
  },
  'default': {
    overall: { average: 70, samples: 3570 },
    domains: {
      threat: 72, situation: 68, response: 74, risk: 66, program: 71
    }
  }
};

const COMPANY_SIZE_BENCHMARKS = {
  'less-than-50': { average: 62, samples: 890 },
  '50-200': { average: 68, samples: 1240 },
  '200-1000': { average: 73, samples: 1680 },
  '1000-5000': { average: 78, samples: 950 },
  'more-than-5000': { average: 81, samples: 610 }
};

const REGION_BENCHMARKS = {
  'north-america': { average: 74, samples: 2180 },
  'europe': { average: 71, samples: 1560 },
  'asia-pacific': { average: 68, samples: 980 },
  'middle-east-africa': { average: 65, samples: 420 },
  'south-america': { average: 63, samples: 240 },
  'australia': { average: 72, samples: 190 }
};

/**
 * Generate benchmark data for an assessment result
 */
export async function generateBenchmarkData(result: AssessmentResult): Promise<BenchmarkData> {
  const { userInfo } = result;
  
  try {
    // Try to get dynamic benchmark data from the API
    const dynamicBenchmarks = await fetchDynamicBenchmarks(userInfo.industry, userInfo.region, userInfo.companySize);
    
    if (dynamicBenchmarks) {
      console.log('Using dynamic benchmark data');
      return generateBenchmarkFromDynamicData(result, dynamicBenchmarks);
    }
  } catch (error) {
    console.warn('Failed to fetch dynamic benchmarks, falling back to static data:', error);
  }
  
  // Fallback to static benchmark data
  console.log('Using fallback static benchmark data');
  const industryKey = userInfo.industry as keyof typeof FALLBACK_INDUSTRY_BENCHMARKS;
  const industry = FALLBACK_INDUSTRY_BENCHMARKS[industryKey] || FALLBACK_INDUSTRY_BENCHMARKS.default;
  const companySize = COMPANY_SIZE_BENCHMARKS[userInfo.companySize as keyof typeof COMPANY_SIZE_BENCHMARKS] || COMPANY_SIZE_BENCHMARKS['200-1000'];
  const region = REGION_BENCHMARKS[userInfo.region as keyof typeof REGION_BENCHMARKS] || REGION_BENCHMARKS['north-america'];

  // Calculate percentiles
  const industryPercentile = calculatePercentile(result.overallPercentage, industry.overall.average);
  const sizePercentile = calculatePercentile(result.overallPercentage, companySize.average);
  const regionPercentile = calculatePercentile(result.overallPercentage, region.average);

  const domainComparisons = {} as BenchmarkData['domainComparisons'];
  
  result.domainScores.forEach(domainScore => {
    const domain = domainScore.domain;
    const industryAverage = industry.domains[domain];
    
    domainComparisons[domain] = {
      userScore: domainScore.percentage,
      industryAverage,
      percentile: calculatePercentile(domainScore.percentage, industryAverage)
    };
  });

  return {
    industry: {
      average: industry.overall.average,
      percentile: industryPercentile,
      sampleSize: industry.overall.samples
    },
    companySize: {
      average: companySize.average,
      percentile: sizePercentile,
      sampleSize: companySize.samples
    },
    region: {
      average: region.average,
      percentile: regionPercentile,
      sampleSize: region.samples
    },
    domainComparisons
  };
}

/**
 * Calculate percentile ranking
 */
function calculatePercentile(userScore: number, benchmarkAverage: number): number {
  // Simplified percentile calculation
  // In reality, this would use actual distribution data
  const standardDeviation = 15; // Assumed standard deviation
  const zScore = (userScore - benchmarkAverage) / standardDeviation;
  
  // Convert z-score to percentile (approximation)
  let percentile = 50 + (zScore * 15);
  percentile = Math.max(1, Math.min(99, percentile));
  
  return Math.round(percentile);
}

/**
 * Generate personalized recommendations based on assessment results
 */
export function generateRecommendations(result: AssessmentResult, benchmarkData: BenchmarkData): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  // Analyze each domain for improvement opportunities
  result.domainScores.forEach(domainScore => {
    const domain = domainScore.domain;
    const percentage = domainScore.percentage;
    const percentile = benchmarkData.domainComparisons[domain].percentile;
    
    // Generate recommendations based on score and comparison
    if (percentage < 60 || percentile < 25) {
      recommendations.push(...generateDomainRecommendations(domain, 'high'));
    } else if (percentage < 75 || percentile < 50) {
      recommendations.push(...generateDomainRecommendations(domain, 'medium'));
    } else if (percentage < 85 || percentile < 75) {
      recommendations.push(...generateDomainRecommendations(domain, 'low'));
    }
  });

  // Add cross-domain recommendations
  if (result.overallPercentage < 70) {
    recommendations.push({
      id: 'cross-domain-foundation',
      domain: 'program',
      priority: 'high',
      title: 'Establish CTI Program Foundation',
      description: 'Your overall CTI maturity suggests a need for foundational program improvements across multiple domains.',
      actionItems: [
        'Develop a formal CTI program charter and strategy',
        'Establish clear roles and responsibilities for CTI activities',
        'Implement basic processes and procedures for each CTI domain',
        'Secure executive sponsorship and adequate resources'
      ],
      resources: [
        {
          title: 'NIST Cybersecurity Framework',
          url: 'https://www.nist.gov/cyberframework',
          type: 'framework'
        },
        {
          title: 'CTI Program Implementation Guide',
          url: 'https://example.com/cti-guide',
          type: 'article'
        }
      ],
      estimatedEffort: '3-6 months',
      expectedImpact: 'Significant improvement in overall CTI capability and organizational alignment'
    });
  }

  return recommendations.slice(0, 12); // Limit to most important recommendations
}

/**
 * Generate domain-specific recommendations
 */
function generateDomainRecommendations(
  domain: AssessmentDomain, 
  priority: 'high' | 'medium' | 'low'
): Recommendation[] {
  const recommendations: Recommendation[] = [];
  
  const domainRecommendationTemplates = {
    threat: {
      high: {
        title: 'Establish Threat Intelligence Foundation',
        description: 'Your threat intelligence capabilities need foundational improvements to reach industry standards.',
        actionItems: [
          'Implement structured threat intelligence collection processes',
          'Establish relationships with commercial threat intelligence providers',
          'Develop threat actor profiling capabilities',
          'Create threat intelligence requirements and priority intelligence requirements (PIRs)'
        ],
        resources: [
          { title: 'MITRE ATT&CK Framework', url: 'https://attack.mitre.org', type: 'framework' as const },
          { title: 'Threat Intelligence Feeds Comparison', url: 'https://example.com/ti-feeds', type: 'article' as const }
        ],
        effort: '6-9 months',
        impact: 'Dramatically improve threat awareness and understanding'
      },
      medium: {
        title: 'Enhance Threat Analysis Capabilities',
        description: 'Build upon existing threat intelligence with enhanced analysis and processing capabilities.',
        actionItems: [
          'Implement threat intelligence platforms (TIP)',
          'Develop advanced threat hunting capabilities',
          'Enhance threat actor attribution processes',
          'Improve threat intelligence sharing with industry peers'
        ],
        resources: [
          { title: 'Threat Intelligence Platforms Guide', url: 'https://example.com/tip-guide', type: 'tool' as const }
        ],
        effort: '3-6 months',
        impact: 'Improved threat detection and response capabilities'
      },
      low: {
        title: 'Optimize Threat Intelligence Operations',
        description: 'Fine-tune existing capabilities for maximum effectiveness and integration.',
        actionItems: [
          'Implement automated threat intelligence processing',
          'Develop predictive threat modeling capabilities',
          'Enhance threat intelligence metrics and reporting',
          'Establish threat intelligence feedback loops'
        ],
        resources: [],
        effort: '2-4 months',
        impact: 'Enhanced efficiency and strategic value of threat intelligence'
      }
    },
    situation: {
      high: {
        title: 'Develop Situational Awareness Program',
        description: 'Establish comprehensive situational awareness capabilities for strategic decision-making.',
        actionItems: [
          'Implement continuous monitoring of threat environment',
          'Develop executive reporting and briefing processes',
          'Create situational awareness dashboards and visualizations',
          'Establish strategic foresight and trend analysis capabilities'
        ],
        resources: [
          { title: 'Situational Awareness Best Practices', url: 'https://example.com/sa-practices', type: 'article' as const }
        ],
        effort: '4-7 months',
        impact: 'Improved strategic decision-making and threat preparedness'
      },
      medium: {
        title: 'Enhance Strategic Reporting',
        description: 'Improve strategic reporting and communication of threat intelligence insights.',
        actionItems: [
          'Develop tailored reporting for different stakeholder groups',
          'Implement automated report generation capabilities',
          'Enhance visualization and communication of threat trends',
          'Establish regular strategic briefing cycles'
        ],
        resources: [],
        effort: '2-4 months',
        impact: 'Better informed decision-making across the organization'
      },
      low: {
        title: 'Optimize Strategic Intelligence',
        description: 'Refine strategic intelligence capabilities for maximum organizational impact.',
        actionItems: [
          'Implement predictive analytics for threat forecasting',
          'Develop scenario planning and war-gaming capabilities',
          'Enhance integration with business planning processes',
          'Establish strategic intelligence feedback mechanisms'
        ],
        resources: [],
        effort: '2-3 months',
        impact: 'Enhanced strategic planning and risk management'
      }
    },
    response: {
      high: {
        title: 'Integrate CTI with Incident Response',
        description: 'Establish systematic integration of threat intelligence with incident response processes.',
        actionItems: [
          'Develop CTI-enriched incident response playbooks',
          'Implement automated threat intelligence enrichment',
          'Establish bi-directional information sharing between CTI and IR teams',
          'Create threat-informed detection and response capabilities'
        ],
        resources: [
          { title: 'SANS Incident Response Guide', url: 'https://www.sans.org/white-papers/33901/', type: 'training' as const }
        ],
        effort: '5-8 months',
        impact: 'Significantly improved incident response effectiveness'
      },
      medium: {
        title: 'Enhance Detection and Response',
        description: 'Improve threat-informed detection and automated response capabilities.',
        actionItems: [
          'Implement threat hunting based on intelligence indicators',
          'Develop automated blocking and containment based on CTI',
          'Enhance SIEM rules with threat intelligence feeds',
          'Improve incident classification using threat context'
        ],
        resources: [],
        effort: '3-5 months',
        impact: 'Faster and more effective threat detection and response'
      },
      low: {
        title: 'Optimize Response Integration',
        description: 'Fine-tune threat intelligence integration for optimal response effectiveness.',
        actionItems: [
          'Implement advanced automation and orchestration',
          'Develop machine learning-enhanced detection capabilities',
          'Optimize threat intelligence feedback from response activities',
          'Establish advanced threat hunting methodologies'
        ],
        resources: [],
        effort: '2-4 months',
        impact: 'Maximized efficiency and effectiveness of threat response'
      }
    },
    risk: {
      high: {
        title: 'Implement Threat-Informed Risk Management',
        description: 'Establish systematic use of threat intelligence in risk assessment and management processes.',
        actionItems: [
          'Develop threat-informed vulnerability management processes',
          'Implement risk scoring that incorporates threat context',
          'Establish threat-based asset criticality assessments',
          'Create risk management processes that consider threat landscape'
        ],
        resources: [
          { title: 'FAIR Risk Analysis', url: 'https://www.fairinstitute.org', type: 'framework' as const }
        ],
        effort: '4-6 months',
        impact: 'More accurate and effective risk management decisions'
      },
      medium: {
        title: 'Enhance Risk Assessment Processes',
        description: 'Improve existing risk assessment processes with better threat intelligence integration.',
        actionItems: [
          'Enhance vulnerability prioritization with threat context',
          'Implement threat-informed patch management',
          'Develop risk scenario planning with threat intelligence',
          'Improve risk communication using threat context'
        ],
        resources: [],
        effort: '2-4 months',
        impact: 'Improved risk prioritization and resource allocation'
      },
      low: {
        title: 'Optimize Risk Intelligence',
        description: 'Optimize risk management processes for maximum threat intelligence value.',
        actionItems: [
          'Implement predictive risk modeling with threat forecasting',
          'Develop automated risk assessment workflows',
          'Enhance risk metrics with threat intelligence insights',
          'Establish continuous risk monitoring based on threat changes'
        ],
        resources: [],
        effort: '2-3 months',
        impact: 'Proactive and highly effective risk management'
      }
    },
    program: {
      high: {
        title: 'Establish CTI Program Governance',
        description: 'Create formal governance structure and processes for your CTI program.',
        actionItems: [
          'Develop CTI program charter and mission statement',
          'Establish CTI program governance board and oversight',
          'Define roles, responsibilities, and reporting structures',
          'Implement CTI program metrics and KPIs'
        ],
        resources: [
          { title: 'CTI Program Management Guide', url: 'https://example.com/cti-program', type: 'article' as const }
        ],
        effort: '3-6 months',
        impact: 'Structured, sustainable, and effective CTI program'
      },
      medium: {
        title: 'Improve Program Management',
        description: 'Enhance existing CTI program management capabilities and processes.',
        actionItems: [
          'Implement formal CTI requirements management',
          'Develop CTI program roadmap and strategic planning',
          'Enhance CTI team training and development programs',
          'Improve CTI program communication and stakeholder management'
        ],
        resources: [],
        effort: '2-4 months',
        impact: 'More effective and strategically aligned CTI program'
      },
      low: {
        title: 'Optimize Program Operations',
        description: 'Fine-tune CTI program operations for maximum efficiency and value delivery.',
        actionItems: [
          'Implement advanced CTI program metrics and analytics',
          'Develop CTI program maturity assessment and improvement processes',
          'Enhance cross-functional collaboration and integration',
          'Establish CTI program innovation and continuous improvement'
        ],
        resources: [],
        effort: '1-3 months',
        impact: 'Maximized CTI program value and organizational impact'
      }
    }
  };

  const template = domainRecommendationTemplates[domain][priority];
  
  recommendations.push({
    id: `${domain}-${priority}-primary`,
    domain,
    priority,
    title: template.title,
    description: template.description,
    actionItems: template.actionItems,
    resources: template.resources,
    estimatedEffort: template.effort,
    expectedImpact: template.impact
  });

  return recommendations;
}

/**
 * Analyze trends from historical assessments
 */
export function analyzeTrends(
  currentAssessment: AssessmentResult, 
  historicalAssessments: HistoricalAssessment[]
): TrendAnalysis | null {
  if (historicalAssessments.length < 2) {
    return null; // Need at least 2 assessments for trend analysis
  }

  const sortedHistory = historicalAssessments.sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  
  const previousAssessment = sortedHistory[sortedHistory.length - 1];
  const overallChange = currentAssessment.overallPercentage - previousAssessment.overallPercentage;
  
  const overallTrend: 'improving' | 'declining' | 'stable' = 
    Math.abs(overallChange) < 3 ? 'stable' : 
    overallChange > 0 ? 'improving' : 'declining';

  const domainTrends = {} as TrendAnalysis['domainTrends'];
  
  currentAssessment.domainScores.forEach(currentDomain => {
    const previousDomain = previousAssessment.domainScores.find(d => d.domain === currentDomain.domain);
    if (previousDomain) {
      const change = currentDomain.percentage - previousDomain.percentage;
      domainTrends[currentDomain.domain] = {
        trend: Math.abs(change) < 3 ? 'stable' : change > 0 ? 'improving' : 'declining',
        changePercentage: change
      };
    }
  });

  const recommendations: string[] = [];
  
  if (overallTrend === 'declining') {
    recommendations.push('Consider reviewing and revising your CTI program strategy');
    recommendations.push('Evaluate resource allocation and team capabilities');
  } else if (overallTrend === 'stable') {
    recommendations.push('Look for opportunities to advance to the next maturity level');
    recommendations.push('Focus on domains with declining trends');
  } else {
    recommendations.push('Continue building on your positive momentum');
    recommendations.push('Consider sharing best practices with industry peers');
  }

  // Add domain-specific trend recommendations
  Object.entries(domainTrends).forEach(([domain, trend]) => {
    if (trend.trend === 'declining') {
      recommendations.push(`Focus improvement efforts on ${domain} domain (${trend.changePercentage.toFixed(1)}% decline)`);
    }
  });

  return {
    overallTrend,
    trendPercentage: overallChange,
    domainTrends,
    recommendations: recommendations.slice(0, 8) // Limit recommendations
  };
}

/**
 * Generate industry insights and comparisons
 */
export function generateIndustryInsights(
  result: AssessmentResult,
  benchmarkData: BenchmarkData
): string[] {
  const insights: string[] = [];
  const { userInfo } = result;
  
  // Overall performance insights
  if (benchmarkData.industry.percentile >= 75) {
    insights.push(`Your CTI program is performing in the top 25% of ${userInfo.industry} organizations.`);
  } else if (benchmarkData.industry.percentile >= 50) {
    insights.push(`Your CTI program is performing above average for ${userInfo.industry} organizations.`);
  } else if (benchmarkData.industry.percentile >= 25) {
    insights.push(`Your CTI program is performing below average for ${userInfo.industry} organizations.`);
  } else {
    insights.push(`Your CTI program has significant room for improvement compared to ${userInfo.industry} peers.`);
  }

  // Domain-specific insights
  const strongestDomain = result.domainScores.reduce((prev, current) => 
    prev.percentage > current.percentage ? prev : current
  );
  const weakestDomain = result.domainScores.reduce((prev, current) => 
    prev.percentage < current.percentage ? prev : current
  );

  insights.push(`Your strongest domain is ${strongestDomain.domain} at ${strongestDomain.percentage}%.`);
  insights.push(`Your biggest opportunity for improvement is in ${weakestDomain.domain} at ${weakestDomain.percentage}%.`);

  // Company size comparisons
  if (benchmarkData.companySize.percentile >= 75) {
    insights.push(`Your CTI maturity is excellent for organizations of your size.`);
  } else if (benchmarkData.companySize.percentile < 25) {
    insights.push(`Similar-sized organizations typically have more mature CTI programs.`);
  }

  return insights.slice(0, 6); // Limit to most relevant insights
}

/**
 * Calculate ROI estimates for CTI program improvements
 */
export function calculateROIEstimates(
  currentScore: number,
  targetScore: number,
  userInfo: UserInfo
): {
  estimatedCost: string;
  estimatedBenefits: string[];
  paybackPeriod: string;
  riskReduction: string;
} {
  // Simplified ROI calculation based on company size and improvement target
  const improvementNeeded = targetScore - currentScore;
  const companySizeMultiplier = getCompanySizeMultiplier(userInfo.companySize);
  
  const baseCost = 50000; // Base cost for CTI improvements
  const estimatedCost = (baseCost * (improvementNeeded / 25) * companySizeMultiplier).toLocaleString();
  
  return {
    estimatedCost: `$${estimatedCost}`,
    estimatedBenefits: [
      'Reduced incident response time by 30-50%',
      'Improved threat detection accuracy by 40-60%',
      'Decreased false positive rates by 25-35%',
      'Enhanced strategic decision-making capabilities'
    ],
    paybackPeriod: improvementNeeded > 20 ? '18-24 months' : '12-18 months',
    riskReduction: `${Math.min(improvementNeeded * 2, 40)}% reduction in cyber risk exposure`
  };
}

function getCompanySizeMultiplier(companySize: string): number {
  switch (companySize) {
    case 'less-than-50': return 0.5;
    case '50-200': return 0.8;
    case '200-1000': return 1.0;
    case '1000-5000': return 1.5;
    case 'more-than-5000': return 2.0;
    default: return 1.0;
  }
}

/**
 * Fetch dynamic benchmarks from the API
 */
async function fetchDynamicBenchmarks(industry: string, region: string, companySize: string) {
  try {
    const response = await apiClient.getBenchmarks({
      industry,
      region,
      companySize
    });
    
    // Return data even with small sample sizes, but indicate confidence level
    if (response.data) {
      console.log('Fetched dynamic benchmark data:', response.data);
      return response.data;
    }
    
    return null;
  } catch (error) {
    console.warn('Error fetching dynamic benchmarks:', error);
    return null;
  }
}

/**
 * Generate benchmark data from dynamic API response
 */
function generateBenchmarkFromDynamicData(result: AssessmentResult, dynamicData: any): BenchmarkData {
  const domainComparisons = {} as BenchmarkData['domainComparisons'];
  
  // Process domain comparisons if available
  if (dynamicData.domainComparisons) {
    result.domainScores.forEach(domainScore => {
      const domain = domainScore.domain;
      const dynamicDomain = dynamicData.domainComparisons[domain];
      
      if (dynamicDomain && dynamicDomain.average !== null) {
        domainComparisons[domain] = {
          userScore: domainScore.percentage,
          industryAverage: dynamicDomain.average,
          percentile: calculateDynamicPercentile(domainScore.percentage, dynamicDomain.average, dynamicData.industry?.standardDeviation || 15)
        };
      } else {
        // Fallback to static data when dynamic data not available for domain
        const industryKey = result.userInfo.industry as keyof typeof FALLBACK_INDUSTRY_BENCHMARKS;
        const fallbackIndustry = FALLBACK_INDUSTRY_BENCHMARKS[industryKey] || FALLBACK_INDUSTRY_BENCHMARKS.default;
        domainComparisons[domain] = {
          userScore: domainScore.percentage,
          industryAverage: fallbackIndustry.domains[domain],
          percentile: calculatePercentile(domainScore.percentage, fallbackIndustry.domains[domain])
        };
      }
    });
  }
  
  // Use dynamic data when available, but always calculate percentiles
  const industryAverage = dynamicData.industry?.average !== null && dynamicData.industry?.average !== undefined ? 
    dynamicData.industry.average : 70;
  const companySizeAverage = dynamicData.companySize?.average !== null && dynamicData.companySize?.average !== undefined ? 
    dynamicData.companySize.average : 70;
  const regionAverage = dynamicData.region?.average !== null && dynamicData.region?.average !== undefined ? 
    dynamicData.region.average : 70;
  
  return {
    industry: {
      average: industryAverage,
      percentile: calculateDynamicPercentile(
        result.overallPercentage, 
        industryAverage, 
        dynamicData.industry?.standardDeviation || 15
      ),
      sampleSize: dynamicData.industry?.sampleSize || 0,
      confidence: dynamicData.industry?.confidence || 'none',
      dataSource: 'real',
      message: dynamicData.industry?.message
    },
    companySize: {
      average: companySizeAverage,
      percentile: calculateDynamicPercentile(
        result.overallPercentage, 
        companySizeAverage, 
        dynamicData.companySize?.standardDeviation || 15
      ),
      sampleSize: dynamicData.companySize?.sampleSize || 0,
      confidence: dynamicData.companySize?.confidence || 'none',
      dataSource: 'real',
      message: dynamicData.companySize?.message
    },
    region: {
      average: regionAverage,
      percentile: calculateDynamicPercentile(
        result.overallPercentage, 
        regionAverage, 
        15
      ),
      sampleSize: dynamicData.region?.sampleSize || 0,
      confidence: dynamicData.region?.confidence || 'none',
      dataSource: 'real',
      message: dynamicData.region?.message
    },
    domainComparisons,
    lastUpdated: dynamicData.lastUpdated,
    dataQuality: dynamicData.dataQuality
  };
}

/**
 * Calculate percentile using real standard deviation when available
 */
function calculateDynamicPercentile(userScore: number, average: number, standardDeviation: number): number {
  const zScore = (userScore - average) / standardDeviation;
  
  // Convert z-score to percentile (simplified normal distribution approximation)
  let percentile = 50;
  
  if (zScore > 0) {
    percentile = 50 + Math.min(zScore * 16, 49); // Cap at 99th percentile
  } else {
    percentile = 50 + Math.max(zScore * 16, -49); // Floor at 1st percentile  
  }
  
  return Math.round(Math.max(1, Math.min(99, percentile)));
}