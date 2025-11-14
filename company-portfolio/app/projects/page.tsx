'use client';

import Link from 'next/link';
import { projects } from './data';

export default function ProjectsIndexPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <header className="sticky top-0 z-40 border-b border-white/20 dark:border-white/10 bg-white/70 dark:bg-gray-900/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/company-portfolio" className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-md bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 shadow-sm" />
            <span className="font-semibold text-gray-900 dark:text-gray-100">Acme Studio</span>
          </Link>
          <nav className="hidden sm:flex items-center space-x-6 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/company-portfolio#services" className="hover:text-gray-900 dark:hover:text-gray-200">Services</Link>
            <Link href="/company-portfolio/projects" className="text-gray-900 dark:text-gray-200 font-medium">Projects</Link>
            <Link href="/company-portfolio#contact" className="hover:text-gray-900 dark:hover:text-gray-200">Contact</Link>
          </nav>
        </div>
      </header>

      <main className="px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Projects
              </span>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Selected case studies across web and mobile.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((p) => (
              <Link
                key={p.slug}
                href={`/company-portfolio/projects/${p.slug}`}
                className="group rounded-xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur overflow-hidden hover:shadow-2xl hover:shadow-blue-600/10 transition-all"
              >
                <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-850" />
                <div className="p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {p.title}
                    </h3>
                    <span className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                      {p.subtitle}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1.5">
                    {p.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {p.tags.map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-1 rounded bg-white/80 dark:bg-white/5 backdrop-blur border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}


