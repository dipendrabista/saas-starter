'use client';

import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { projects } from '../data';

export default function ProjectDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const project = projects.find((p) => p.slug === slug);
  if (!project) return notFound();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <header className="sticky top-0 z-40 border-b border-white/20 dark:border-white/10 bg-white/70 dark:bg-gray-900/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/company-portfolio/projects" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-sm" />
            <span className="font-semibold text-gray-900 dark:text-gray-100">Acme Studio</span>
          </Link>
          <nav className="hidden sm:flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/company-portfolio/projects" className="text-gray-900 dark:text-gray-200 font-medium">Projects</Link>
            <Link href="/company-portfolio#contact" className="hover:text-gray-900 dark:hover:text-gray-200">Contact</Link>
          </nav>
        </div>
      </header>

      <main className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <nav className="text-sm mb-4 text-gray-500 dark:text-gray-400">
            <Link href="/company-portfolio" className="hover:underline">Home</Link>
            <span> / </span>
            <Link href="/company-portfolio/projects" className="hover:underline">Projects</Link>
            <span> / </span>
            <span className="text-gray-700 dark:text-gray-300">{project.title}</span>
          </nav>
          <h1 className="text-4xl font-extrabold mb-2">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              {project.title}
            </span>
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{project.description}</p>

          <div className="rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur overflow-hidden">
            <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-850" />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <span key={t} className="text-xs px-2 py-1 rounded bg-white/80 dark:bg-white/5 backdrop-blur border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300">
                {t}
              </span>
            ))}
          </div>

          <div className="mt-10 space-y-5">
            {project.content.map((paragraph, idx) => (
              <p key={idx} className="text-gray-700 dark:text-gray-300 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-10">
            <Link href="/company-portfolio/projects" className="text-blue-600 dark:text-blue-400 hover:underline">
              ← Back to projects
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}


