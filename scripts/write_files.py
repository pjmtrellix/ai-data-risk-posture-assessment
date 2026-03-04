#!/usr/bin/env python3
"""Helper script to write updated source files."""
import os
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def write_file(rel_path, content):
    path = os.path.join(BASE, rel_path)
    with open(path, 'w') as f:
        f.write(content)
    print(f"Wrote {rel_path} ({len(content)} bytes)")

# ── assessmentData.ts ──
write_file("src/config/assessmentData.ts", r"""import type { AssessmentQuestion, RiskPosture, RiskPostureMapping, AssessmentSection } from '../types';

// All 10 assessment questions: A=10, B=5, C=1
export const assessmentQuestions: AssessmentQuestion[] = [
	// Section 1: Policy (3 questions)
	{
		id: 'q1',
		section: 'policy',
		text: 'Does your organization have a formal Acceptable Use Policy (AUP) specifically for Generative AI?',
		options: [
			{ value: 'A', text: "No formal policy exists; usage is at the employee's discretion.", score: 10 },
			{ value: 'B', text: 'We have a general data handling policy, and have added some AI language.', score: 5 },
			{ value: 'C', text: 'Yes, a dedicated AI policy defines authorized tools and prohibited data types.', score: 1 },
		],
	},
	{
		id: 'q2',
		section: 'policy',
		text: 'How are you addressing emerging global AI regulations (e.g., EU AI Act, local mandates)?',
		options: [
			{ value: 'A', text: "We haven't yet evaluated how these regulations apply to us.", score: 10 },
			{ value: 'B', text: "We are tracking them, but haven't updated our internal controls.", score: 5 },
			{ value: 'C', text: 'Our policies are proactively mapped to current and emerging regulatory requirements.', score: 1 },
		],
	},
	{
		id: 'q3',
		section: 'policy',
		text: 'Does your organization have policies for how AI tools and agents interact with internal databases that contain sensitive information, including "read/write" access permissions?',
		options: [
			{ value: 'A', text: 'No; there are no specific rules regarding which databases AI can or cannot touch.', score: 10 },
			{ value: 'B', text: "We have general data access rules, but they haven't been updated for AI-driven queries or agents.", score: 5 },
			{ value: 'C', text: 'Yes; we have a "Strict-Allow" list and explicit blacklists for sensitive data repositories.', score: 1 },
		],
	},
	// Section 2: Training (3 questions)
	{
		id: 'q4',
		section: 'training',
		text: 'How often is AI-specific risk training provided to your workforce?',
		options: [
			{ value: 'A', text: 'We have not conducted an AI-specific risk training yet.', score: 10 },
			{ value: 'B', text: 'Once a year, as part of general security awareness.', score: 5 },
			{ value: 'C', text: 'Regularly, with updates as new AI capabilities and risks emerge.', score: 1 },
		],
	},
	{
		id: 'q5',
		section: 'training',
		text: 'Would you describe the leadership and staff at your organization as advocates for safe AI adoption who model best practices?',
		options: [
			{ value: 'A', text: 'No; most see AI as a "magic box" without understanding data privacy risks.', score: 10 },
			{ value: 'B', text: 'Not really; there is some awareness, but unsanctioned AI use is likely high.', score: 5 },
			{ value: 'C', text: 'Absolutely; our team understands acceptable use and the risks of inputting confidential information into AI models.', score: 1 },
		],
	},
	{
		id: 'q6',
		section: 'training',
		text: 'Do you use "in-the-moment" training (e.g., real-time alerts when a user tries to upload or paste sensitive data into an AI tool)?',
		options: [
			{ value: 'A', text: 'No, we have no way of intercepting these actions.', score: 10 },
			{ value: 'B', text: 'We rely on post-incident reviews or periodic audits.', score: 5 },
			{ value: 'C', text: 'Yes, we provide real-time feedback/blocking to reinforce policy.', score: 1 },
		],
	},
	// Section 3: Technology (4 questions)
	{
		id: 'q7',
		section: 'technology',
		text: 'How does your organization manage web browsers used to access AI sites and applications with enterprise data?',
		options: [
			{ value: 'A', text: 'Employees may use their preferred browser, including on personal devices, when handling enterprise data.', score: 10 },
			{ value: 'B', text: 'Enterprise preferred browsers are suggested and pre-installed, but managed enterprise profiles are not strictly enforced.', score: 5 },
			{ value: 'C', text: 'Enterprise-managed browser profiles are enforced, with integrated content inspection tools for data inspection. Non-managed browser access is disabled.', score: 1 },
		],
	},
	{
		id: 'q8',
		section: 'technology',
		text: 'How do you prevent sensitive data (PII, PHI, or Intellectual Property) from being uploaded to public AI sites?',
		options: [
			{ value: 'A', text: 'We rely entirely on employee judgement.', score: 10 },
			{ value: 'B', text: 'We block access to known AI sites entirely (limiting productivity).', score: 5 },
			{ value: 'C', text: 'We use Data Loss Prevention (DLP) to monitor and block sensitive data in real-time.', score: 1 },
		],
	},
	{
		id: 'q9',
		section: 'technology',
		text: 'Can your team see in real-time when sensitive data is shared with URL-based AI tools across your environment and take immediate action from a central location?',
		options: [
			{ value: 'A', text: 'No; we manually correlate from different tools and platforms.', score: 10 },
			{ value: 'B', text: 'We can get reporting on past events and trends.', score: 5 },
			{ value: 'C', text: 'Yes, we have a unified view of potential AI data exfiltration events and can take immediate action from that view.', score: 1 },
		],
	},
	{
		id: 'q10',
		section: 'technology',
		text: 'Can you detect and automate action if an AI tool is making bulk transfers or unauthorized queries to a sensitive database?',
		options: [
			{ value: 'A', text: "No; we don't have any activity monitoring capabilities associated with our databases.", score: 10 },
			{ value: 'B', text: 'We see the activity and create an alert, but have no way to terminate the session.', score: 5 },
			{ value: 'C', text: 'Yes; we have comprehensive database activity monitoring and create rules to terminate sessions automatically for suspicious activity.', score: 1 },
		],
	},
];

// Risk posture mappings based on total score
export const riskPostureMappings: RiskPostureMapping[] = [
	{
		minScore: 80,
		maxScore: 100,
		riskPosture: 'High',
		label: 'Exposed',
		description: "AI governance is in the early stages. Current controls provide limited visibility into AI data risk interactions and Shadow AI usage, leaving the organization's sensitive information at risk of data leakage.",
	},
	{
		minScore: 40,
		maxScore: 79,
		riskPosture: 'Medium',
		label: 'Inconsistent',
		description: 'The organization has some AI data risk controls in place, but gaps exist that can lead to compromise and data breaches.',
	},
	{
		minScore: 10,
		maxScore: 39,
		riskPosture: 'Low',
		label: 'Optimized',
		description: 'A mature framework is in place. Policy, training, and technology work together to provide strong visibility and control, allowing the organization to safely maximize AI productivity while protecting sensitive data.',
	},
];

// Section labels and metadata
export const sectionLabels: Record<AssessmentSection, { name: string; color: string; description: string }> = {
	policy: {
		name: 'Policy',
		color: 'blue',
		description: 'AI governance policies, acceptable use, and regulatory compliance',
	},
	training: {
		name: 'Training',
		color: 'green',
		description: 'Workforce AI risk awareness and real-time training capabilities',
	},
	technology: {
		name: 'Technology',
		color: 'purple',
		description: 'Browser management, data loss prevention, and monitoring controls',
	},
};

// Get risk posture from total score
export function getRiskPosture(totalScore: number): RiskPostureMapping {
	const mapping = riskPostureMappings.find(
		(m) => totalScore >= m.minScore && totalScore <= m.maxScore
	);
	return mapping ?? riskPostureMappings[0];
}
""")

print("assessmentData.ts written successfully")
