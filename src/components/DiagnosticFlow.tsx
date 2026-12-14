import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Lock,
  LogOut,
  RotateCcw,
  Terminal,
  UserPlus,
} from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  buildFitReasons,
  DIAGNOSTIC_QUESTIONS,
  evaluateTrack,
  TRACK_PROFILES,
  type AnswerChoice,
  type AssignedTrack,
} from '../data/diagnostic';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';

export type IntakeStage = 'welcome' | 'quiz' | 'verdict' | 'apply' | 'submitted';

interface DiagnosticFlowProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  stage: IntakeStage;
  onStageChange: (stage: IntakeStage) => void;
  onBackHome: () => void;
  onOpenAdmin: () => void;
}

interface SubmittedReceipt {
  leadId: string;
  fullName: string;
  email: string;
  phone: string;
  targetStartDate: string;
  assignedTrack: AssignedTrack;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+()\-\s]{7,30}$/;

function getDefaultStartDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().split('T')[0];
}

export function DiagnosticFlow({
  user,
  authReady,
  isAdmin,
  stage,
  onStageChange,
  onBackHome,
  onOpenAdmin,
}: DiagnosticFlowProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<(AnswerChoice | null)[]>([null, null, null]);
  const [assignedTrack, setAssignedTrack] = useState<AssignedTrack>('Fullstack');

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Application form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [targetStartDate, setTargetStartDate] = useState(getDefaultStartDate);
  const [selectedApplicationTrack, setSelectedApplicationTrack] =
    useState<AssignedTrack>('Fullstack');
  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    targetStartDate?: string;
    submit?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);

  // Pre-fill applicant name and email from their signed-up account
  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const currentQuestion = DIAGNOSTIC_QUESTIONS[questionIndex];
  const currentAnswer = answers[questionIndex];
  const progressPercent = Math.round(((questionIndex + 1) / DIAGNOSTIC_QUESTIONS.length) * 100);

  const handleSignUpWithGoogle = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to complete sign-up. Please try again.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAnswers([null, null, null]);
    setQuestionIndex(0);
    setReceipt(null);
    onStageChange('welcome');
  };

  const handleStartQuiz = () => {
    setAnswers([null, null, null]);
    setQuestionIndex(0);
    setReceipt(null);
    setFormErrors({});
    onStageChange('quiz');
  };

  const handleSelectOption = (choice: AnswerChoice) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = choice;
      return next;
    });
  };

  const handleNextQuestion = () => {
    if (!currentAnswer) return;

    if (questionIndex < DIAGNOSTIC_QUESTIONS.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      return;
    }

    const completedAnswers = answers.map((item) => item ?? 'C') as AnswerChoice[];
    const verdict = evaluateTrack(completedAnswers);
    setAssignedTrack(verdict);
    setSelectedApplicationTrack(verdict);
    onStageChange('verdict');
  };

  const handlePrevQuestion = () => {
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
    } else {
      onStageChange('welcome');
    }
  };

  const validateApplication = () => {
    const errors: typeof formErrors = {};
    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      errors.fullName = 'Enter your full name (2 to 100 characters).';
    }
    if (!EMAIL_REGEX.test(email.trim()) || email.trim().length > 150) {
      errors.email = 'Enter a valid email address.';
    }
    if (!PHONE_REGEX.test(phone.trim())) {
      errors.phone = 'Enter a valid phone number (7–30 digits, +, -, or spaces).';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(targetStartDate)) {
      errors.targetStartDate = 'Select a valid target start date.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitApplication = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !validateApplication() || isSubmitting) return;

    setIsSubmitting(true);
    setFormErrors({});

    const leadId = crypto.randomUUID();
    const completedAnswers = answers.map((item) => item ?? 'C') as AnswerChoice[];
    const path = `leads/${leadId}`;

    try {
      await setDoc(doc(db, 'leads', leadId), {
        ownerUid: user.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        targetStartDate,
        assignedTrack: selectedApplicationTrack,
        diagnosticAnswers: completedAnswers,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setReceipt({
        leadId,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        targetStartDate,
        assignedTrack: selectedApplicationTrack,
      });
      onStageChange('submitted');
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch (wrapped) {
        setFormErrors({
          submit:
            wrapped instanceof Error
              ? 'Unable to save your application right now. Please verify your entries and try again.'
              : 'Unable to save your application right now.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const completedChoices = answers.map((item) => item ?? 'C') as AnswerChoice[];
  const trackProfile = TRACK_PROFILES[assignedTrack];
  const fitReasons = buildFitReasons(assignedTrack, completedChoices);

  return (
    <section className="py-10 sm:py-16 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* AUTH GATE: Only signed-up users can take the assessment */}
        {!authReady ? (
          <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-300">
            Verifying your account session...
          </div>
        ) : !user ? (
          <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-950 border border-blue-800 text-cyan-400">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-xs text-cyan-400 mb-1.5">
                  Member Access · Free Student Sign-Up
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Sign Up to Take Your Tech Stack Assessment
                </h1>
                <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Create your Adoles tek Lab student account to unlock the 1-minute diagnostic quiz,
                  receive your personalized recommendation across Frontend, Backend, or Fullstack,
                  and submit your class application.
                </p>

                {authError && (
                  <p className="mt-4 text-xs text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void handleSignUpWithGoogle()}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 rounded-lg transition-all min-h-[44px] cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" aria-hidden="true" />
                    <span>{authLoading ? 'Signing up...' : 'Sign Up with Google'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Signed-in student bar */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center gap-2 text-slate-300">
                <span className="font-medium text-white">
                  {user.displayName || 'Registered Student'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-400">{user.email}</span>
              </div>
              <div className="flex items-center gap-4">
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="font-medium text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    Admin Leads
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {/* STAGE 1: WELCOME SCREEN */}
            {stage === 'welcome' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                <div className="lg:col-span-7 flex flex-col justify-center">
                  <p className="font-mono text-xs sm:text-sm text-cyan-400 tracking-wide mb-3">
                    Adoles tek Lab · Tech Stack Qualification
                  </p>
                  <h1 className="text-[clamp(2.15rem,4vw,3.4rem)] font-bold tracking-tight leading-[1.08] text-white [text-wrap:balance]">
                    Find the Exact Programming Track Built for Your Goals.
                  </h1>
                  <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                    Answer three quick questions about what you enjoy building, which tools excite
                    you, and where you want your career to go. Our 1-minute diagnostic analyzes your
                    answers and matches you directly to our Frontend, Backend, or Fullstack
                    engineering class.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={handleStartQuiz}
                      className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 cursor-pointer"
                    >
                      <span>Start 1-Minute Assessment</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={onBackHome}
                      className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 bg-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                    >
                      Back to Home
                    </button>
                  </div>

                  <div className="mt-10 pt-8 border-t border-slate-800 grid grid-cols-3 gap-6">
                    <div>
                      <p className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-white">
                        3 Steps
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">60-second intake quiz</p>
                    </div>
                    <div>
                      <p className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-white">
                        3 Tracks
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">
                        Frontend · Backend · Fullstack
                      </p>
                    </div>
                    <div>
                      <p className="font-mono tabular-nums text-lg sm:text-xl font-semibold text-white">
                        1-on-1
                      </p>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">
                        Live instructor code review
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                      <Terminal className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                      <span>track-matcher.ts</span>
                    </div>
                    <span className="font-mono text-xs text-slate-500">TypeScript</span>
                  </div>
                  <pre className="p-5 font-mono text-xs sm:text-[13px] leading-relaxed text-slate-300 overflow-x-auto flex-1">
                    <code>{`type Track = 'Frontend' | 'Backend' | 'Fullstack';

export function matchStudentTrack(answers: Choice[]): Track {
  const tally = countPreferences(answers);

  if (tally.visual >= 2) return 'Frontend';
  if (tally.systems >= 2) return 'Backend';
  return 'Fullstack';
}

// Tracks available at Adoles tek Lab:
// - Frontend Engineering (8 weeks)
// - Backend Systems (8 weeks)
// - Fullstack Development (12 weeks)`}</code>
                  </pre>
                  <div className="px-5 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
                    <span>Instant diagnostic verdict</span>
                    <span className="font-mono text-cyan-400">Unlocked for Member</span>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 2: DIAGNOSTIC QUESTIONNAIRE */}
            {stage === 'quiz' && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
                  <div className="mb-8">
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-2.5">
                      <span className="font-mono tabular-nums font-medium text-cyan-400">
                        Question {currentQuestion.stepNumber} of {DIAGNOSTIC_QUESTIONS.length} ·{' '}
                        {currentQuestion.category}
                      </span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {progressPercent}%
                      </span>
                    </div>
                    <div
                      className="w-full h-2 bg-slate-800 rounded-full overflow-hidden"
                      role="progressbar"
                      aria-valuenow={progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Diagnostic assessment progress"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-cyan-400 transition-all duration-200 ease-out"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {currentQuestion.prompt}
                  </h2>

                  <div className="mt-6 space-y-3" role="radiogroup" aria-label={currentQuestion.prompt}>
                    {currentQuestion.options.map((option) => {
                      const isSelected = currentAnswer === option.choice;
                      return (
                        <button
                          key={option.choice}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectOption(option.choice)}
                          className={`w-full text-left p-4 sm:p-5 rounded-xl border transition-all duration-150 flex items-start gap-4 cursor-pointer min-h-[64px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                            isSelected
                              ? 'bg-blue-950/70 border-cyan-400 text-white'
                              : 'bg-slate-950/60 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-950'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold border ${
                              isSelected
                                ? 'bg-cyan-400 text-slate-950 border-cyan-300'
                                : 'bg-slate-900 text-slate-400 border-slate-700'
                            }`}
                          >
                            {option.choice}
                          </span>
                          <span className="text-sm sm:text-base leading-relaxed flex-1">
                            {option.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={handlePrevQuestion}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>{questionIndex === 0 ? 'Welcome' : 'Previous'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      disabled={!currentAnswer}
                      className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm sm:text-base font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px] ${
                        currentAnswer
                          ? 'text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 cursor-pointer'
                          : 'text-slate-500 bg-slate-800 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      <span>
                        {questionIndex === DIAGNOSTIC_QUESTIONS.length - 1
                          ? 'Reveal My Ideal Track'
                          : 'Next Question'}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 3: DYNAMIC TECH STACK VERDICT */}
            {stage === 'verdict' && (
              <div className="space-y-6">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
                    <div>
                      <p className="font-mono text-xs sm:text-sm text-cyan-400 mb-2">
                        Diagnostic Complete · {trackProfile.duration} · {trackProfile.cadence}
                      </p>
                      <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                        Your Ideal Track: {trackProfile.displayName}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={handleStartQuiz}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden="true" />
                        <span>Retake Quiz</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onStageChange('apply')}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                      >
                        <span>Apply for {assignedTrack} Class</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
                    <div className="lg:col-span-7 space-y-8">
                      <div>
                        <h3 className="text-base font-semibold text-white mb-4">
                          Why {trackProfile.displayName} fits your answers
                        </h3>
                        <ul className="space-y-3.5">
                          {fitReasons.map((reason) => (
                            <li key={reason} className="flex items-start gap-3">
                              <span
                                className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-950 text-cyan-400 border border-blue-800"
                                aria-hidden="true"
                              >
                                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                              </span>
                              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                                {reason}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-6 border-t border-slate-800">
                        <h3 className="text-base font-semibold text-white mb-4">
                          Core skills you will master
                        </h3>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {trackProfile.coreSkills.map((skill, idx) => (
                            <li
                              key={skill}
                              className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 text-sm text-slate-200 flex gap-2.5"
                            >
                              <span className="font-mono tabular-nums text-xs text-cyan-400 mt-0.5 shrink-0">
                                0{idx + 1}.
                              </span>
                              <span>{skill}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="lg:col-span-5 flex flex-col justify-between bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                          <Code2 className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                          <span>{trackProfile.codeFileName}</span>
                        </div>
                        <span className="font-mono text-xs text-slate-500">
                          {assignedTrack} Sample
                        </span>
                      </div>
                      <pre className="p-5 font-mono text-xs leading-relaxed text-cyan-100/90 overflow-x-auto flex-1">
                        <code>{trackProfile.codePreview}</code>
                      </pre>
                      <div className="p-5 border-t border-slate-800 bg-slate-900/50">
                        <button
                          type="button"
                          onClick={() => onStageChange('apply')}
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all min-h-[44px] cursor-pointer"
                        >
                          <span>Apply for {assignedTrack} Class</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 4: LEAD CAPTURE & APPLICATION FORM */}
            {stage === 'apply' && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
                    <div>
                      <p className="font-mono text-xs text-cyan-400 mb-1.5">
                        Adoles tek Lab Admissions · Matched Track: {selectedApplicationTrack}
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        Apply for {selectedApplicationTrack} Class
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStageChange('verdict')}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-white cursor-pointer py-2"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back to Recommendation</span>
                    </button>
                  </div>

                  <form onSubmit={handleSubmitApplication} noValidate className="mt-6 space-y-5">
                    {formErrors.submit && (
                      <div
                        role="alert"
                        className="p-4 rounded-lg bg-red-950/60 border border-red-800 text-sm text-red-200 flex items-start gap-2.5"
                      >
                        <AlertCircle
                          className="w-4 h-4 text-red-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{formErrors.submit}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="lead-name"
                          className="block text-sm font-medium text-slate-200 mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="lead-name"
                          type="text"
                          autoComplete="name"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (formErrors.fullName) {
                              setFormErrors((p) => ({ ...p, fullName: undefined }));
                            }
                          }}
                          placeholder="Adaeze Nwosu"
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-slate-950 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                            formErrors.fullName ? 'border-red-500' : 'border-slate-700'
                          }`}
                        />
                        {formErrors.fullName && (
                          <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{formErrors.fullName}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="lead-email"
                          className="block text-sm font-medium text-slate-200 mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="lead-email"
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (formErrors.email) {
                              setFormErrors((p) => ({ ...p, email: undefined }));
                            }
                          }}
                          placeholder="you@example.com"
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-slate-950 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                            formErrors.email ? 'border-red-500' : 'border-slate-700'
                          }`}
                        />
                        {formErrors.email && (
                          <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{formErrors.email}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="lead-phone"
                          className="block text-sm font-medium text-slate-200 mb-1.5"
                        >
                          Phone Number
                        </label>
                        <input
                          id="lead-phone"
                          type="tel"
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (formErrors.phone) {
                              setFormErrors((p) => ({ ...p, phone: undefined }));
                            }
                          }}
                          placeholder="+1 (555) 234-5678"
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-slate-950 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                            formErrors.phone ? 'border-red-500' : 'border-slate-700'
                          }`}
                        />
                        {formErrors.phone && (
                          <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{formErrors.phone}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="lead-date"
                          className="block text-sm font-medium text-slate-200 mb-1.5"
                        >
                          Target Start Date
                        </label>
                        <input
                          id="lead-date"
                          type="date"
                          value={targetStartDate}
                          onChange={(e) => {
                            setTargetStartDate(e.target.value);
                            if (formErrors.targetStartDate) {
                              setFormErrors((p) => ({ ...p, targetStartDate: undefined }));
                            }
                          }}
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm font-mono tabular-nums bg-slate-950 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                            formErrors.targetStartDate ? 'border-red-500' : 'border-slate-700'
                          }`}
                        />
                        {formErrors.targetStartDate && (
                          <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{formErrors.targetStartDate}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="lead-track"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Assigned Tech Stack Track
                      </label>
                      <select
                        id="lead-track"
                        value={selectedApplicationTrack}
                        onChange={(e) =>
                          setSelectedApplicationTrack(e.target.value as AssignedTrack)
                        }
                        className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                      >
                        <option value="Frontend">Frontend Track (8 Weeks)</option>
                        <option value="Backend">Backend Track (8 Weeks)</option>
                        <option value="Fullstack">Fullstack Track (12 Weeks)</option>
                      </select>
                    </div>

                    <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <p className="text-xs text-slate-400">
                        Your application will be recorded under your Adoles tek Lab student account.
                      </p>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 rounded-lg transition-all whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                      >
                        <span>
                          {isSubmitting
                            ? 'Submitting Application...'
                            : `Submit ${selectedApplicationTrack} Application`}
                        </span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* STAGE 5: CONFIRMATION RECEIPT */}
            {stage === 'submitted' && receipt && (
              <div className="max-w-2xl mx-auto">
                <div
                  role="status"
                  aria-live="polite"
                  className="bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4">
                    <CheckCircle2
                      className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <p className="font-mono text-xs text-emerald-400">
                        Application Recorded · Ref {receipt.leadId.slice(0, 8)}
                      </p>
                      <h2 className="text-2xl font-bold text-white mt-1">
                        Thank you, {receipt.fullName}.
                      </h2>
                      <p className="text-sm sm:text-base text-slate-300 mt-2 leading-relaxed">
                        Your application for the{' '}
                        <span className="font-semibold text-white">
                          {receipt.assignedTrack} Track
                        </span>{' '}
                        has been submitted to Adoles tek Lab admissions. An instructor will contact
                        you ahead of your target start date.
                      </p>

                      <dl className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-xs text-slate-400">Assigned Track</dt>
                          <dd className="font-semibold text-cyan-300 mt-0.5">
                            {receipt.assignedTrack}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-400">Target Start Date</dt>
                          <dd className="font-mono tabular-nums font-semibold text-white mt-0.5">
                            {receipt.targetStartDate}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-400">Email</dt>
                          <dd className="text-slate-200 mt-0.5 break-all">{receipt.email}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-slate-400">Phone</dt>
                          <dd className="font-mono tabular-nums text-slate-200 mt-0.5">
                            {receipt.phone}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={onBackHome}
                          className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all min-h-[44px] cursor-pointer"
                        >
                          Back to Home
                        </button>
                        <button
                          type="button"
                          onClick={handleStartQuiz}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4" aria-hidden="true" />
                          <span>Retake Assessment</span>
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={onOpenAdmin}
                            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-cyan-400 hover:text-cyan-300 border border-cyan-900 rounded-lg transition-colors min-h-[44px] cursor-pointer"
                          >
                            View Admin Leads
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
