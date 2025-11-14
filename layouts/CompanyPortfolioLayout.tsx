/**
 * Company Portfolio & Profile Layout
 *
 * Clean, professional company profile + portfolio layout.
 * Sections: Hero, About, Services, Portfolio, Team, Testimonials, CTA.
 */

'use client';

import React from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { ArrowRight, Award, Briefcase, Building2, Check, Quote, Users, MapPin, Phone, Mail, Cpu, Layers, BadgeCheck, ShieldCheck } from 'lucide-react';

export interface PortfolioItem {
	id: string;
	title: string;
	subtitle?: string;
	description?: string;
	tags?: string[];
	image?: string;
	link?: string;
}

export interface ServiceItem {
	id: string;
	title: string;
	description: string;
	icon?: React.ReactNode;
}

export interface TeamMember {
	id: string;
	name: string;
	role: string;
	initials?: string;
	avatarUrl?: string;
}

export interface Testimonial {
	id: string;
	quote: string;
	author: string;
	role?: string;
}

export interface CompanyPortfolioLayoutProps {
	children?: React.ReactNode;
	headerTitle?: string;
	headerLogo?: React.ReactNode;
	actions?: React.ReactNode;
	companyName?: string;
	tagline?: string;
	about?: {
		heading?: string;
		description?: string;
		highlights?: string[];
	};
	services?: ServiceItem[];
	portfolio?: PortfolioItem[];
	team?: TeamMember[];
	testimonials?: Testimonial[];
	contactCta?: {
		heading?: string;
		subheading?: string;
		buttonText?: string;
	};
	values?: { title: string; description: string; icon?: React.ReactNode }[];
	stats?: { label: string; value: string; detail?: string }[];
	clients?: { name: string }[];
	techStack?: { name: string }[];
	certifications?: { name: string }[];
	locations?: { city: string; country?: string; address?: string; phone?: string; email?: string }[];
	faqs?: { q: string; a: string }[];
}

export const CompanyPortfolioLayout: React.FC<CompanyPortfolioLayoutProps> = ({
	children,
	headerTitle,
	headerLogo,
	actions,
	companyName = 'Your Company',
	tagline = 'We design and build digital products that customers love.',
	about,
	services = [],
	portfolio = [],
	team = [],
	testimonials = [],
	contactCta,
	values,
	stats,
	clients,
	techStack,
	certifications,
	locations,
	faqs,
}) => {
	const { config } = useLayout();
	const { colors } = useColorScheme();

	const aboutData = {
		heading: about?.heading || 'About Us',
		description:
			about?.description ||
			`${companyName} is a modern studio focused on delivering high‑quality software, delightful design, and measurable outcomes. We collaborate closely with our clients to ship on time with exceptional quality.`,
		highlights:
			about?.highlights || [
				'10+ years of delivery across SaaS, FinTech, and GovTech',
				'End‑to‑end product design and development',
				'WCAG‑aware, responsive, and theme‑ready UI systems',
			],
	};

	const serviceItems: ServiceItem[] =
		services.length > 0
			? services
			: [
					{ id: 's1', title: 'Product Design', description: 'From discovery to high‑fidelity UI and interaction design' },
					{ id: 's2', title: 'Web & Mobile Apps', description: 'React/Next.js, Node.js, and cloud‑ready deployments' },
					{ id: 's3', title: 'Backend & APIs', description: 'Secure, scalable APIs with robust data models' },
					{ id: 's4', title: 'Data & Analytics', description: 'Dashboards, insights, and actionable reporting' },
			  ];

	const portfolioItems: PortfolioItem[] =
		portfolio.length > 0
			? portfolio
			: [
					{
						id: 'p1',
						title: 'SaaS Analytics Platform',
						subtitle: 'Web Application',
						description: 'Real‑time KPIs, role‑based access, and exportable reports.',
						tags: ['Next.js', 'Node', 'PostgreSQL'],
					},
					{
						id: 'p2',
						title: 'FinTech Mobile App',
						subtitle: 'iOS • Android',
						description: 'Secure transactions, KYC, and push notifications.',
						tags: ['React Native', 'OAuth2', 'Stripe'],
					},
					{
						id: 'p3',
						title: 'Gov Services Portal',
						subtitle: 'Web Application',
						description: 'Citizen services, accessibility, and multilingual UI.',
						tags: ['Next.js', 'WCAG2', 'i18n'],
					},
			  ];

	const teamMembers: TeamMember[] =
		team.length > 0
			? team
			: [
					{ id: 't1', name: 'John Doe', role: 'Founder & CEO', initials: 'JD' },
					{ id: 't2', name: 'Jane Smith', role: 'Design Lead', initials: 'JS' },
					{ id: 't3', name: 'Mike Johnson', role: 'Engineering Lead', initials: 'MJ' },
					{ id: 't4', name: 'Emily Davis', role: 'Product Manager', initials: 'ED' },
			  ];

	const testimonialItems: Testimonial[] =
		testimonials.length > 0
			? testimonials
			: [
					{
						id: 'ts1',
						quote:
							'They delivered on time with outstanding quality. The new product experience exceeded our expectations.',
						author: 'Sarah Wilson',
						role: 'VP Product, TechCorp',
					},
			  ];

	const cta = {
		heading: contactCta?.heading || 'Let’s build something great together',
		subheading:
			contactCta?.subheading || 'Tell us about your goals and we’ll get back with a tailored plan.',
		buttonText: contactCta?.buttonText || 'Contact Us',
	};

	const valuesData =
		values && values.length
			? values
			: [
					{
						title: 'Quality',
						description: 'We obsess over details and don’t ship until it feels right.',
						icon: <BadgeCheck className="h-5 w-5" />,
					},
					{
						title: 'Velocity',
						description: 'Small, focused teams delivering value in short cycles.',
						icon: <Layers className="h-5 w-5" />,
					},
					{
						title: 'Trust',
						description: 'Transparent communication and reliable delivery.',
						icon: <Award className="h-5 w-5" />,
					},
			  ];

	const statsData =
		stats && stats.length
			? stats
			: [
					{ label: 'Years', value: '10+', detail: 'In business' },
					{ label: 'Projects', value: '120+', detail: 'Delivered' },
					{ label: 'Clients', value: '100+', detail: 'Worldwide' },
					{ label: 'Uptime', value: '99.9%', detail: 'Production' },
			  ];

	const clientsData =
		clients && clients.length
			? clients
			: [{ name: 'TechCorp' }, { name: 'FinHub' }, { name: 'GovSuite' }, { name: 'RetailX' }, { name: 'Healthio' }];

	const techData =
		techStack && techStack.length
			? techStack
			: [{ name: 'Next.js' }, { name: 'Node.js' }, { name: 'TypeScript' }, { name: 'PostgreSQL' }, { name: 'TailwindCSS' }, { name: 'AWS' }];

	const certsData =
		certifications && certifications.length
			? certifications
			: [{ name: 'ISO-ready process' }, { name: 'WCAG-aware UI' }, { name: 'Security-first reviews' }];

	const locationsData =
		locations && locations.length
			? locations
			: [
					{ city: 'Kathmandu', country: 'Nepal', phone: '+977-1-555-5555', email: 'hello@example.com' },
					{ city: 'Remote', country: 'Global', email: 'remote@example.com' },
			  ];

	const faqsData =
		faqs && faqs.length
			? faqs
			: [
					{ q: 'What services do you offer?', a: 'End-to-end: discovery, design, development, QA, and delivery.' },
					{ q: 'How do we start?', a: 'Share your goals. We schedule a short call and propose a plan.' },
					{ q: 'What’s the engagement model?', a: 'Fixed-scope, time & materials, or dedicated team as needed.' },
			  ];

	return (
		<div className="flex min-h-screen bg-white dark:bg-gray-950">
			<div className="flex flex-col flex-1">
				{config.header.enabled && (
					<div
						className={cn(
							'bg-white dark:bg-gray-900 relative z-50',
							`border-b ${colors.border} dark:${colors.borderDark}`,
						)}
					>
						<AppHeader
							title={headerTitle || companyName}
							logo={headerLogo}
							actions={
								<>
									{actions}
									<button
										className={cn(
											'px-4 py-2 text-sm font-medium rounded-lg text-white',
											colors.bg,
										)}
									>
										Get a Quote
									</button>
								</>
							}
							showSidebarToggle={false}
						/>
					</div>
				)}

				<main className="flex-1 overflow-y-auto">
					{children || (
						<div>
							{/* Hero */}
							<section className="relative px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
								<div className="max-w-6xl mx-auto text-center">
									<div className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-medium mb-5">
										<Building2 className="h-4 w-4 mr-2" />
										{companyName}
									</div>
									<h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-gray-100 mb-4">
										{tagline}
									</h1>
									<p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-6 sm:mb-8">
										We craft accessible, theme‑aware, and performant products for web and mobile.
									</p>
									<div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
										<button
											className={cn(
												'px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg text-white flex items-center space-x-2 hover:opacity-90 transition-opacity',
												colors.bg,
											)}
										>
											<span>View Portfolio</span>
											<ArrowRight className="h-5 w-5" />
										</button>
										<button className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg border-2 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
											About Company
										</button>
									</div>
								</div>
							</section>

							{/* About / Company Profile */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
								<div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
									<div className="lg:col-span-2">
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
											{aboutData.heading}
										</h2>
										<p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
											{aboutData.description}
										</p>
									</div>
									<div className="lg:pl-6">
										<ul className="space-y-3">
											{aboutData.highlights.map((item, i) => (
												<li key={i} className="flex items-start">
													<Check className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
													<span className="text-gray-700 dark:text-gray-300">{item}</span>
												</li>
											))}
										</ul>
									</div>
								</div>
							</section>

							{/* Stats & Clients strip */}
							<section className="px-4 sm:px-6 lg:px-8 py-10 bg-gray-50 dark:bg-gray-900">
								<div className="max-w-6xl mx-auto">
									<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
										{statsData.map((s, i) => (
											<div key={i} className="text-center p-4 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
												<div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{s.value}</div>
												<div className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{s.label}</div>
												{s.detail && <div className="text-xs text-gray-400 mt-1">{s.detail}</div>}
											</div>
										))}
									</div>
									<div className="mt-6 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
										{clientsData.map((c, i) => (
											<div key={i} className="px-3 py-1.5 text-xs sm:text-sm rounded bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300">
												{c.name}
											</div>
										))}
									</div>
								</div>
							</section>

							{/* Mission & Values */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
								<div className="max-w-6xl mx-auto">
									<div className="text-center mb-10 sm:mb-12">
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">Mission & Values</h2>
										<p className="text-gray-600 dark:text-gray-400 text-lg">
											Principles that guide how we design, build, and deliver.
										</p>
									</div>
									<div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
										{valuesData.map((v, i) => (
											<div key={i} className="p-5 sm:p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
												<div className={cn('inline-flex p-2 rounded-lg mb-3', colors.bgLight, `dark:${colors.bgDark}`)}>
													<div className={colors.text}>{v.icon || <BadgeCheck className="h-5 w-5" />}</div>
												</div>
												<h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1.5">{v.title}</h3>
												<p className="text-gray-600 dark:text-gray-400 text-sm">{v.description}</p>
											</div>
										))}
									</div>
								</div>
							</section>

							{/* Tech Stack */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
								<div className="max-w-6xl mx-auto">
									<div className="flex items-center justify-between mb-6 sm:mb-8">
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Tech Stack</h2>
										<div className="flex items-center text-gray-600 dark:text-gray-400 text-sm">
											<Cpu className="h-4 w-4 mr-2" />
											Modern, proven technologies
										</div>
									</div>
									<div className="flex flex-wrap gap-3 sm:gap-4">
										{techData.map((t, i) => (
											<span key={i} className="px-3 py-1.5 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm text-gray-800 dark:text-gray-200">
												{t.name}
											</span>
										))}
									</div>
									{certsData.length > 0 && (
										<div className="mt-6 flex flex-wrap items-center gap-3">
											{certsData.map((c, i) => (
												<span key={i} className="inline-flex items-center px-2.5 py-1 text-xs rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
													<ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
													{c.name}
												</span>
											))}
										</div>
									)}
								</div>
							</section>

							{/* Services */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
								<div className="max-w-6xl mx-auto">
									<div className="text-center mb-10 sm:mb-12">
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3">
											Services
										</h2>
										<p className="text-gray-600 dark:text-gray-400 text-lg">
											End‑to‑end capabilities to ship and scale
										</p>
									</div>
									<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
										{serviceItems.map((svc) => (
											<div
												key={svc.id}
												className="p-5 sm:p-6 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:shadow-lg transition-shadow"
											>
												<div className={cn('inline-flex p-2 rounded-lg mb-3', colors.bgLight, `dark:${colors.bgDark}`)}>
													<div className={colors.text}>{svc.icon || <Briefcase className="h-5 w-5" />}</div>
												</div>
												<h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
													{svc.title}
												</h3>
												<p className="text-gray-600 dark:text-gray-400 text-sm">
													{svc.description}
												</p>
											</div>
										))}
									</div>
								</div>
							</section>

							{/* Portfolio */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
								<div className="max-w-6xl mx-auto">
									<div className="flex items-end justify-between mb-6 sm:mb-8">
										<div>
											<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Portfolio</h2>
											<p className="text-gray-600 dark:text-gray-400 mt-1">
												Selected work across industries
											</p>
										</div>
										<a
											className={cn(
												'inline-flex items-center text-sm font-medium',
												colors.text,
											)}
											href="#"
										>
											View all
											<ArrowRight className="h-4 w-4 ml-1" />
										</a>
									</div>
									<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
										{portfolioItems.map((item) => (
											<div key={item.id} className="group rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden hover:shadow-lg transition-shadow">
												<div className="aspect-video bg-gray-100 dark:bg-gray-800" />
												<div className="p-5 sm:p-6">
													<div className="flex items-center justify-between">
														<h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
															{item.title}
														</h3>
														{item.subtitle && (
															<span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
																{item.subtitle}
															</span>
														)}
													</div>
													{item.description && (
														<p className="text-sm text-gray-600 dark:text-gray-400 mt-1.5">
															{item.description}
														</p>
													)}
													{item.tags && item.tags.length > 0 && (
														<div className="flex flex-wrap gap-2 mt-3">
															{item.tags.map((t, i) => (
																<span key={i} className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
																	{t}
																</span>
															))}
														</div>
													)}
													<div className="mt-4">
														<a href={item.link || '#'} className={cn('inline-flex items-center text-sm font-medium hover:underline', colors.text)}>
															View case study
															<ArrowRight className="h-3.5 w-3.5 ml-1" />
														</a>
													</div>
												</div>
											</div>
										))}
									</div>
								</div>
							</section>

							{/* Team & Testimonials */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
								<div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12">
									<div>
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Our Team</h2>
										<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
											{teamMembers.map((m) => (
												<div key={m.id} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
													<div className="flex items-center space-x-3">
														<div className="h-12 w-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
															{m.initials || m.name.slice(0, 2).toUpperCase()}
														</div>
														<div>
															<p className="font-semibold text-gray-900 dark:text-gray-100">{m.name}</p>
															<p className="text-sm text-gray-600 dark:text-gray-400">{m.role}</p>
														</div>
													</div>
												</div>
											))}
										</div>
									</div>
									<div>
										<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">What clients say</h2>
										<div className="space-y-4">
											{testimonialItems.map((t) => (
												<div key={t.id} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
													<div className="flex items-start space-x-3">
														<div className={cn('p-2 rounded-lg', 'bg-purple-100 dark:bg-purple-900/30')}>
															<Quote className="h-4 w-4 text-purple-600 dark:text-purple-400" />
														</div>
														<div>
															<p className="text-gray-800 dark:text-gray-200">
																“{t.quote}”
															</p>
															<p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
																<span className="font-medium text-gray-900 dark:text-gray-100">{t.author}</span>
																{t.role ? ` • ${t.role}` : ''}
															</p>
														</div>
													</div>
												</div>
											))}
											<div className="flex items-center space-x-4 pt-2">
												<div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
													<Award className="h-4 w-4" />
													<span>Top Rated Partner</span>
												</div>
												<div className="flex items-center space-x-2 text-gray-600 dark:text-gray-400">
													<Users className="h-4 w-4" />
													<span>100+ Clients</span>
												</div>
											</div>
										</div>
									</div>
								</div>
							</section>

							{/* Locations & Contact Snapshot */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-white dark:bg-gray-950">
								<div className="max-w-6xl mx-auto">
									<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6">Locations</h2>
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
										{locationsData.map((l, i) => (
											<div key={i} className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
												<div className="flex items-start">
													<MapPin className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3 mt-0.5" />
													<div>
														<p className="font-semibold text-gray-900 dark:text-gray-100">
															{l.city}{l.country ? `, ${l.country}` : ''}
														</p>
														{l.address && <p className="text-sm text-gray-600 dark:text-gray-400">{l.address}</p>}
														<div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
															{l.phone && (
																<span className="inline-flex items-center">
																	<Phone className="h-4 w-4 mr-1.5" /> {l.phone}
																</span>
															)}
															{l.email && (
																<span className="inline-flex items-center">
																	<Mail className="h-4 w-4 mr-1.5" /> {l.email}
																</span>
															)}
														</div>
													</div>
												</div>
											</div>
										))}
									</div>
								</div>
							</section>

							{/* FAQs */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
								<div className="max-w-4xl mx-auto">
									<h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">FAQs</h2>
									<div className="divide-y divide-gray-200 dark:divide-gray-800 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
										{faqsData.map((f, i) => (
											<div key={i} className="p-5 sm:p-6">
												<p className="font-semibold text-gray-900 dark:text-gray-100">{f.q}</p>
												<p className="mt-1.5 text-gray-600 dark:text-gray-400">{f.a}</p>
											</div>
										))}
									</div>
								</div>
							</section>

							{/* CTA */}
							<section className="px-4 sm:px-6 lg:px-8 py-16 sm:py-20 bg-gradient-to-r from-blue-600 to-purple-600">
								<div className="max-w-4xl mx-auto text-center">
									<h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
										{cta.heading}
									</h2>
									<p className="text-lg sm:text-xl text-blue-100 mb-6 sm:mb-8">
										{cta.subheading}
									</p>
									<button className="px-6 py-3 sm:px-8 sm:py-4 text-lg font-semibold rounded-lg bg-white text-blue-600 hover:bg-gray-100 transition-colors inline-flex items-center space-x-2">
										<span>{cta.buttonText}</span>
										<ArrowRight className="h-5 w-5" />
									</button>
								</div>
							</section>
						</div>
					)}
				</main>

				{config.footer.enabled && <AppFooter />}
			</div>
		</div>
	);
};

export default CompanyPortfolioLayout;


