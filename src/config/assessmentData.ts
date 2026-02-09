import type { AssessmentQuestion } from '../types';

export const quickAssessmentQuestions: AssessmentQuestion[] = [
  // THREAT Domain Questions (Q1-Q2)
  {
    id: 'q1',
    domain: 'threat',
    text: 'How does your organization assess the relevance of threats?',
    options: [
      {
        value: 'A',
        text: 'We consume generic threat feeds, but there\'s no structured process',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'We review threats based on recent incidents or alerts',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'We align threats to our critical assets and business functions',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'We use a threat model to prioritize actors and campaigns relevant to us',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q2',
    domain: 'threat',
    text: 'How well does your team understand adversaries targeting your sector?',
    options: [
      {
        value: 'A',
        text: 'We have little to no insight on threat actors or TTPs',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'We rely on internal alerts and vendor reports',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'We track relevant threat groups regularly',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'We analyze threat actors proactively and simulate scenarios',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },

  // SITUATION Domain Questions (Q3-Q4)
  {
    id: 'q3',
    domain: 'situation',
    text: 'How prepared is your team to anticipate future threats?',
    options: [
      {
        value: 'A',
        text: 'We\'re mostly reactive and respond as issues arise',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'We adjust posture based on evolving alerts or advisories',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'We monitor threat trends and adjust controls periodically',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'We forecast threats and simulate what-if scenarios regularly',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q4',
    domain: 'situation',
    text: 'What level of situational awareness do your executives receive?',
    options: [
      {
        value: 'A',
        text: 'None or very minimal',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'High-level updates during major incidents',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'Quarterly or periodic threat briefings',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'Tailored, actionable reports aligned with business or mission priorities',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },

  // RESPONSE Domain Questions (Q5-Q6)
  {
    id: 'q5',
    domain: 'response',
    text: 'How integrated is threat intelligence in your incident response process?',
    options: [
      {
        value: 'A',
        text: 'It\'s not integrated',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'It\'s used reactively during critical incidents',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'It supports enrichment and detection tuning',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'It informs IR planning, playbooks, and automated containment',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q6',
    domain: 'response',
    text: 'How does your CTI function support detection and response?',
    options: [
      {
        value: 'A',
        text: 'We don\'t have a dedicated CTI function',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'CTI is shared on request or during escalations',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'CTI feeds into IR and detection workflows',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'We have bi-directional integration between CTI, SOC, and IR',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },

  // RISK Domain Questions (Q7-Q8)
  {
    id: 'q7',
    domain: 'risk',
    text: 'How does your organization prioritize vulnerabilities?',
    options: [
      {
        value: 'A',
        text: 'Based on severity scores (e.g., CVSS) only',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'We sometimes use threat intel to assess priority',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'We use threat intel to adjust patching priorities regularly',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'Threat intel drives a risk-based, business-aligned patch strategy',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q8',
    domain: 'risk',
    text: 'How is threat intelligence used in your risk management practices?',
    options: [
      {
        value: 'A',
        text: 'It\'s not currently used',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'Used occasionally in risk assessments',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'Regularly influences specific risk decisions',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'Embedded in enterprise risk evaluation and mitigation plans',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },

  // PROGRAM Domain Questions (Q9-Q11)
  {
    id: 'q9',
    domain: 'program',
    text: 'What best describes your CTI program maturity?',
    options: [
      {
        value: 'A',
        text: 'No formal CTI function exists',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'Some informal or ad hoc CTI efforts',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'A defined CTI function with repeatable processes',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'A mature CTI program with budget, KPIs, and exec support',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q10',
    domain: 'program',
    text: 'How is threat intelligence aligned to business or mission goals?',
    options: [
      {
        value: 'A',
        text: 'It\'s largely disconnected from strategic goals',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'Sometimes mapped to cybersecurity priorities',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'Aligned with cybersecurity and operational strategy',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'Fully integrated into enterprise and risk objectives',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  },
  {
    id: 'q11',
    domain: 'program',
    text: 'How does your organization measure the value of CTI?',
    options: [
      {
        value: 'A',
        text: 'We don\'t measure it',
        score: 1,
        level: 'Ad hoc'
      },
      {
        value: 'B',
        text: 'We track activity (e.g., reports produced)',
        score: 2,
        level: 'Emerging'
      },
      {
        value: 'C',
        text: 'We measure CTI\'s impact on detection/response',
        score: 3,
        level: 'Defined & Repeatable'
      },
      {
        value: 'D',
        text: 'We track its effect on risk reduction and decision quality',
        score: 4,
        level: 'Optimized & Integrated'
      }
    ]
  }
];

// Domain information for display
export const domainInfo = {
  threat: {
    name: 'THREAT',
    fullName: 'Understanding & Monitoring the Threat Environment',
    color: 'threat',
    description: 'Focus on threat assessment relevance and adversary understanding',
    icon: '🟠'
    // icon: '🟧'
  },
  situation: {
    name: 'SITUATION',
    fullName: 'Situational Awareness & Strategic Foresight',
    color: 'situation',
    description: 'Focus on future threat preparation and executive awareness',
    icon: '🟢'
    // icon: '🟩'
  },
  response: {
    name: 'RESPONSE',
    fullName: 'Incident Response & Intelligence Enablement',
    color: 'response',
    description: 'Focus on CTI integration in incident response and detection',
    icon: '🔵'
    // icon: '🟦'
  },
  risk: {
    name: 'RISK',
    fullName: 'Threat-Informed Risk & Vulnerability Management',
    color: 'risk',
    description: 'Focus on vulnerability prioritization and risk management',
    icon: '🟣'
    // icon: '🟪'
  },
  program: {
    name: 'PROGRAM',
    fullName: 'CTI Program Management, Measurement, Governance',
    color: 'program',
    description: 'Focus on program maturity, business alignment, and value measurement',
    icon: '🟣'
    // icon: '🟪'
  }
};

// Maturity level descriptions
export const maturityLevels = {
  0: { name: 'Ad hoc', description: 'No capability', points: 1 },
  1: { name: 'Emerging', description: 'Partial implementation', points: 2 },
  2: { name: 'Defined & Repeatable', description: 'Largely implemented', points: 3 },
  3: { name: 'Optimized & Integrated', description: 'Fully implemented', points: 4 }
};