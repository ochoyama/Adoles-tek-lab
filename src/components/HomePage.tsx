import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import {
  DELIVERABLES,
  MAIN_BENEFITS,
  TESTIMONIALS,
  TRACK_OFFERINGS,
  type TrackKey,
} from '../data/academy';
import { MediaFrame } from './MediaFrame';

interface HomePageProps {
  isSignedIn: boolean;
  onGoToAssessment: () => void;
}

const TRACK_KEYS: TrackKey[] = ['frontend', 'backend', 'fullstack'];

export function HomePage({ isSignedIn, onGoToAssessment }: HomePageProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackKey>('fullstack');
  const activeTrack = TRACK_OFFERINGS[selectedTrack];

  const featuredTestimonials = TESTIMONIALS.slice(0, 2);
  const thirdTestimonial = TESTIMONIALS[2];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="pt-12 pb-16 lg:pt-16 lg:pb-20 border-b border-slate-800 bg-gradient-to-b from-slate-950 via-blue-950/60 to-slate-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="font-mono text-xs sm:text-sm text-cyan-400 tracking-tight mb-3">
                Adoles tek Lab · Frontend, Backend &amp; Fullstack Training Academy
              </p>

              <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold tracking-tight leading-[1.08] text-white [text-wrap:balance]">
                Ship Real Web Software With Live Engineering Mentors.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Hands-on programming tutoring tailored to how software teams actually work—covering
                modern React interfaces, Node.js &amp; Python backend APIs, relational databases, and
                fullstack cloud deployment.
              </p>

              <ul id="benefits" className="mt-7 space-y-4" aria-label="Main academy benefits">
                {MAIN_BENEFITS.map((benefit) => (
                  <li key={benefit.id} className="flex items-start gap-3">
                    <span
                      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-950 text-cyan-400 border border-blue-700"
                      aria-hidden="true"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </span>
                    <div>
                      <p className="text-sm sm:text-base font-semibold text-white leading-snug">
                        {benefit.title}
                      </p>
                      <p className="text-sm text-slate-300 leading-relaxed mt-0.5">
                        {benefit.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onGoToAssessment}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 cursor-pointer"
                >
                  <span>{isSignedIn ? 'Take Stack Assessment' : 'Sign Up & Take Assessment'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href="#what-we-do"
                  className="inline-flex items-center text-sm font-semibold text-cyan-300 hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2"
                >
                  Explore what we offer
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <MediaFrame
                src="/src/assets/images/hero_coding_mentorship_1797185035470.jpg"
                alt="Senior software engineer mentoring a student during a live pair-programming session at Adoles tek Lab"
                fallbackTitle="Live Pair Programming & Code Review Studio"
                className="w-full rounded-xl min-h-[280px] lg:h-full border-blue-800/70"
              />
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-white">
                3 Tracks
              </p>
              <p className="text-sm text-slate-400 mt-1">Frontend, Backend &amp; Fullstack</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-white">
                1:1 &amp; Small Group
              </p>
              <p className="text-sm text-slate-400 mt-1">Max 4 students per group cohort</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-white">
                3 hrs / wk
              </p>
              <p className="text-sm text-slate-400 mt-1">Live guided coding sessions</p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-white">
                8–12 Weeks
              </p>
              <p className="text-sm text-slate-400 mt-1">From fundamentals to deployed app</p>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT WE DO & CURRICULUM TRACKS */}
      <section id="what-we-do" className="py-16 lg:py-24 bg-slate-950 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="font-mono text-xs sm:text-sm text-cyan-400 mb-2">
                What You Get at Adoles tek Lab
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                Structured mentorship, weekly code reviews, and deployed projects.
              </h2>
            </div>

            <div
              id="tracks"
              role="tablist"
              aria-label="Preview programming track curriculum"
              className="inline-flex items-center p-1 bg-slate-900 rounded-lg border border-slate-800 self-start lg:self-auto"
            >
              {TRACK_KEYS.map((key) => {
                const isActive = selectedTrack === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedTrack(key)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {key === 'frontend' ? 'Frontend' : key === 'backend' ? 'Backend' : 'Fullstack'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10">
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-cyan-400 mb-3">
                  <span>{activeTrack.duration}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeTrack.cadence}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {activeTrack.label}
                </h3>

                <p className="mt-2 text-sm font-mono text-blue-300">{activeTrack.stack}</p>

                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  {activeTrack.summary}
                </p>

                <div className="mt-6 pt-6 border-t border-slate-800">
                  <p className="text-xs font-semibold text-white mb-3">
                    Core syllabus covered in live sessions
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {activeTrack.modules.map((mod, idx) => (
                      <li key={mod} className="text-sm text-slate-300 leading-relaxed flex gap-2.5">
                        <span className="font-mono tabular-nums text-xs font-medium text-cyan-400 mt-1 shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-cyan-400">Capstone deliverable</p>
                  <p className="text-sm font-medium text-white mt-0.5">{activeTrack.capstone}</p>
                </div>
                <button
                  type="button"
                  onClick={onGoToAssessment}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
                >
                  <span>Match My Track</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-6">
              <MediaFrame
                src={
                  selectedTrack === 'backend'
                    ? '/src/assets/images/track_backend_systems_1797185037463.jpg'
                    : '/src/assets/images/track_frontend_studio_1797185036642.jpg'
                }
                alt={
                  selectedTrack === 'backend'
                    ? 'Backend API and system architecture diagramming workstation at Adoles tek Lab'
                    : 'Frontend TypeScript and React interface workspace at Adoles tek Lab'
                }
                fallbackTitle={activeTrack.label}
                className="rounded-xl aspect-[4/3] border-slate-800"
              />

              <div className="bg-blue-950/80 border border-blue-800/80 rounded-xl p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-mono text-cyan-300 mb-1.5">
                    Included across every cohort
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    {selectedTrack === 'backend'
                      ? 'Real Postgres & API Load Testing'
                      : 'Direct Async Code Feedback'}
                  </h3>
                  <p className="mt-2 text-sm text-blue-100 leading-relaxed">
                    {selectedTrack === 'backend'
                      ? 'Every backend student works with real relational databases, query plans, and automated integration tests rather than toy JSON files.'
                      : 'Stuck on a TypeScript error or failing database migration between live classes? Share your repository branch and get clear guidance the same day.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {DELIVERABLES.map((item) => (
              <div
                key={item.number}
                className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="font-mono tabular-nums text-xs font-medium text-cyan-400 mb-3">
                    {item.number}.
                  </p>
                  <h3 className="text-lg font-semibold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-400 mt-1.5">{item.meta}</p>
                  <p className="text-sm text-slate-300 leading-relaxed mt-3">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-16 lg:py-24 bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs sm:text-sm text-cyan-400 mb-2">Student Outcomes</p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Hear from engineers who learned to ship production code here.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {featuredTestimonials.map((item) => (
              <article
                key={item.id}
                className="bg-slate-950 border border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-mono text-cyan-400 mb-3">
                    {item.track} · {item.outcome}
                  </p>
                  <blockquote className="text-base sm:text-lg text-slate-200 leading-relaxed">
                    “{item.quote}”
                  </blockquote>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800 flex items-center gap-4">
                  {item.imageSrc && (
                    <MediaFrame
                      src={item.imageSrc}
                      alt={item.imageAlt ?? item.name}
                      fallbackTitle={item.name}
                      className="w-14 h-14 rounded-lg shrink-0 border-slate-700"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="text-sm text-slate-400">
                      {item.role} · {item.organization}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {thirdTestimonial && (
            <article className="bg-blue-950/70 border border-blue-800/80 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-mono text-cyan-300 mb-2">
                  {thirdTestimonial.track} · {thirdTestimonial.outcome}
                </p>
                <blockquote className="text-base sm:text-lg text-blue-50 leading-relaxed">
                  “{thirdTestimonial.quote}”
                </blockquote>
              </div>
              <div className="lg:col-span-4 lg:border-l lg:border-blue-800 lg:pl-8">
                <p className="text-sm font-semibold text-white">{thirdTestimonial.name}</p>
                <p className="text-sm text-blue-200 mt-0.5">
                  {thirdTestimonial.role} · {thirdTestimonial.organization}
                </p>
              </div>
            </article>
          )}
        </div>
      </section>

      {/* BOTTOM CALL TO ACTION */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-slate-950 to-blue-950/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="font-mono text-xs sm:text-sm text-cyan-400 mb-3">
            Not sure which class fits you best?
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
            Sign Up &amp; Discover Your Ideal Programming Track in 60 Seconds.
          </h2>
          <p className="mt-4 text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Create your free Adoles tek Lab account, answer three focused questions about your
            goals, and get matched directly to Frontend, Backend, or Fullstack tutoring before you
            apply.
          </p>
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onGoToAssessment}
              className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              <span>{isSignedIn ? 'Open Tech Stack Assessment' : 'Sign Up to Take Assessment'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
