import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layout } from '../components/layout';
import { Button, Input, Select } from '../components/ui';
import { useAssessmentStore } from '../hooks/useAssessmentStore';
import type { UserInfo } from '../types';

const registrationSchema = z.object({
	name: z.string().min(2, 'Name must be at least 2 characters'),
	email: z.string().email('Please enter a valid email address'),
	industry: z.string().min(1, 'Please select an industry'),
	region: z.string().min(1, 'Please select a region'),
	companySize: z.string().min(1, 'Please select company size'),
	title: z.string().min(2, 'Job title must be at least 2 characters'),
});

type RegistrationForm = z.infer<typeof registrationSchema>;

const industryOptions = [
	{ value: 'technology', label: 'Technology' },
	{ value: 'financial-services', label: 'Financial Services' },
	{ value: 'healthcare', label: 'Healthcare' },
	{ value: 'government', label: 'Government' },
	{ value: 'defense', label: 'Defense & Aerospace' },
	{ value: 'energy', label: 'Energy & Utilities' },
	{ value: 'manufacturing', label: 'Manufacturing' },
	{ value: 'telecommunications', label: 'Telecommunications' },
	{ value: 'education', label: 'Education' },
	{ value: 'consulting', label: 'Consulting' },
	{ value: 'retail', label: 'Retail' },
	{ value: 'transportation', label: 'Transportation' },
	{ value: 'other', label: 'Other' },
];

const regionOptions = [
	{ value: 'north-america', label: 'North America' },
	{ value: 'europe', label: 'Europe' },
	{ value: 'asia-pacific', label: 'Asia Pacific' },
	{ value: 'middle-east-africa', label: 'Middle East & Africa' },
	{ value: 'south-america', label: 'South America' },
	{ value: 'australia', label: 'Australia & Oceania' },
];

const companySizeOptions = [
	{ value: 'less-than-50', label: 'Less than 50 employees' },
	{ value: '50-200', label: '50-200 employees' },
	{ value: '200-1000', label: '200-1,000 employees' },
	{ value: '1000-5000', label: '1,000-5,000 employees' },
	{ value: 'more-than-5000', label: 'More than 5,000 employees' },
];

export const RegistrationPage: React.FC = () => {
	const navigate = useNavigate();
	const { setUserInfo, resetAssessment } = useAssessmentStore();

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
		setValue,
	} = useForm<RegistrationForm>({
		resolver: zodResolver(registrationSchema),
	});

	useEffect(() => {
		const savedUserInfo = sessionStorage.getItem('userInfo');
		if (savedUserInfo) {
			try {
				const userInfo: UserInfo = JSON.parse(savedUserInfo);
				setValue('name', userInfo.name);
				setValue('email', userInfo.email);
				setValue('industry', userInfo.industry);
				setValue('region', userInfo.region);
				setValue('companySize', userInfo.companySize);
				setValue('title', userInfo.title);
			} catch (error) {
				console.error('Failed to parse saved user info:', error);
			}
		}
	}, [setValue]);

	const onSubmit = async (data: RegistrationForm) => {
		try {
			resetAssessment();
			const userInfo: UserInfo = { ...data };
			setUserInfo(userInfo);
			navigate('/assessment');
		} catch (error) {
			console.error('Registration error:', error);
		}
	};

	const handleBack = () => navigate('/');

	return (
		<Layout title="User Registration" showNavigation={true} showFooter={true}>
			<div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
				<div className="w-full max-w-2xl">
					<motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
						<div className="text-center mb-8">
							<h1 className="text-3xl mb-4">Before We Start...</h1>
							<p className="max-w-lg mx-auto">
								Please provide some basic information to personalize your assessment experience.
							</p>
						</div>
						<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
							<div>
								<Input {...register('name')} label="Full Name *" placeholder="Enter your full name" error={errors.name?.message} autoComplete="name" />
							</div>
							<div>
								<Input
									{...register('email')}
									type="email"
									label="Contact Email *"
									placeholder="your.email@company.com"
									error={errors.email?.message}
									autoComplete="email"
								/>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Select
										{...register('industry')}
										label="Industry *"
										placeholder="Select your industry"
										options={industryOptions}
										error={errors.industry?.message}
									/>
								</div>
								<div>
									<Select {...register('region')} label="Region *" placeholder="Select your region" options={regionOptions} error={errors.region?.message} />
								</div>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div>
									<Select
										{...register('companySize')}
										label="Company Size *"
										placeholder="Select company size"
										options={companySizeOptions}
										error={errors.companySize?.message}
									/>
								</div>
								<div>
									<Input
										{...register('title')}
										label="Job Title *"
										placeholder="e.g., Security Analyst, CISO"
										error={errors.title?.message}
										autoComplete="organization-title"
									/>
								</div>
							</div>
							<p className="text-sm">
								<b className="text-black">Privacy Notice:</b> Your information is used solely for assessment personalization and results context. We do
								not share your data with third parties and implement enterprise-grade security measures.
							</p>
							<div className="flex flex-col sm:flex-row sm:justify-between gap-4 pt-4">
								<Button type="button" variant="outline-primary" onClick={handleBack} className="sm:w-auto">
									Back to Home
								</Button>
								<Button type="submit" loading={isSubmitting} className="flex-1 sm:flex-none sm:px-8">
									{isSubmitting ? 'Starting Assessment...' : 'Start Assessment'}
								</Button>
							</div>
						</form>

						<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} className="mt-8 text-center">
							<div className="inline-flex items-center space-x-4 text-sm text-gray-600">
								<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">10 Questions</div>
								<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">5-10 Minutes</div>
								<div className="pt-1 pb-[3px] px-3 border border-gray-600 rounded-md">3 Sections</div>
							</div>
						</motion.div>
					</motion.div>
				</div>
			</div>
		</Layout>
	);
};
