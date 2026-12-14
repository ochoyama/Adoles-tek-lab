import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import type { AssignedTrack } from '../data/diagnostic';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export type LeadStatus = 'new' | 'contacted' | 'enrolled';

export interface LeadRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  targetStartDate: string;
  assignedTrack: AssignedTrack;
  diagnosticAnswers: string[];
  status: LeadStatus;
  createdAt: Timestamp | null;
}

interface AdminDashboardProps {
  onBackToAssessment: () => void;
}

type TrackFilter = 'All' | AssignedTrack;

export function AdminDashboard({ onBackToAssessment }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const isAuthorizedAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) {
      setLeads([]);
      setLoadingLeads(false);
      return;
    }

    setLoadingLeads(true);
    setLoadError(null);
    const path = 'leads';
    const leadsQuery = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));

    const unsubscribe = onSnapshot(
      leadsQuery,
      (snapshot) => {
        const nextLeads: LeadRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            fullName: String(data.fullName ?? ''),
            email: String(data.email ?? ''),
            phone: String(data.phone ?? ''),
            targetStartDate: String(data.targetStartDate ?? ''),
            assignedTrack: (data.assignedTrack as AssignedTrack) ?? 'Fullstack',
            diagnosticAnswers: Array.isArray(data.diagnosticAnswers)
              ? (data.diagnosticAnswers as string[])
              : [],
            status: (data.status as LeadStatus) ?? 'new',
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
          };
        });
        setLeads(nextLeads);
        setLoadingLeads(false);
      },
      (error) => {
        setLoadingLeads(false);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch (wrapped) {
          setLoadError(
            wrapped instanceof Error ? wrapped.message : 'Unable to load leads from Firestore.'
          );
        }
      }
    );

    return unsubscribe;
  }, [authReady, isAuthorizedAdmin]);

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Google sign-in could not be completed.'
      );
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const handleStatusChange = async (leadId: string, nextStatus: LeadStatus) => {
    setUpdatingId(leadId);
    const path = `leads/${leadId}`;
    try {
      await updateDoc(doc(db, 'leads', leadId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch (wrapped) {
        setLoadError(
          wrapped instanceof Error ? wrapped.message : 'Failed to update lead status.'
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    setUpdatingId(leadId);
    const path = `leads/${leadId}`;
    try {
      await deleteDoc(doc(db, 'leads', leadId));
      setConfirmDeleteId(null);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch (wrapped) {
        setLoadError(wrapped instanceof Error ? wrapped.message : 'Failed to delete lead.');
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesTrack = trackFilter === 'All' || lead.assignedTrack === trackFilter;
      const matchesSearch =
        !q ||
        lead.fullName.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q);
      return matchesTrack && matchesSearch;
    });
  }, [leads, searchQuery, trackFilter]);

  const counts = useMemo(() => {
    return {
      total: leads.length,
      frontend: leads.filter((l) => l.assignedTrack === 'Frontend').length,
      backend: leads.filter((l) => l.assignedTrack === 'Backend').length,
      fullstack: leads.filter((l) => l.assignedTrack === 'Fullstack').length,
    };
  }, [leads]);

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <p className="font-mono text-xs text-cyan-400 mb-1">
              Adoles tek Lab · Admissions Console
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Incoming Applicant Leads
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white border border-slate-700 rounded-lg transition-colors min-h-[40px] cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToAssessment}
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all min-h-[40px] cursor-pointer"
            >
              Open Intake Quiz
            </button>
          </div>
        </div>

        {/* Auth Gates */}
        {!authReady ? (
          <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-sm">
            Checking administrator session...
          </div>
        ) : !user ? (
          <div className="mt-8 max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-xl p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-xl font-bold text-white">Administrator Sign-In Required</h2>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Applicant contact details and assigned tech stack records are protected. Sign in
                  with the authorized academy administrator Google account ({ADMIN_EMAIL}) to
                  view and manage incoming leads.
                </p>

                {authError && (
                  <p className="mt-3 text-xs text-red-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{authError}</span>
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSignIn}
                  className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-lg transition-all min-h-[44px] cursor-pointer"
                >
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  <span>Sign in with Google</span>
                </button>
              </div>
            </div>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="mt-8 max-w-lg mx-auto bg-slate-900 border border-red-900/60 rounded-xl p-6 sm:p-8">
            <h2 className="text-xl font-bold text-white">Access Restricted</h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              You are signed in as <span className="font-mono text-white">{user.email}</span>. Only
              the verified administrator account (<span className="font-mono">{ADMIN_EMAIL}</span>)
              can view applicant contact details.
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 rounded-lg cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            {/* KPI Bar */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Total Leads</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-white mt-1">
                  {counts.total}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Frontend Track</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-cyan-400 mt-1">
                  {counts.frontend}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Backend Track</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-blue-400 mt-1">
                  {counts.backend}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Fullstack Track</p>
                <p className="font-mono tabular-nums text-2xl font-bold text-emerald-400 mt-1">
                  {counts.fullstack}
                </p>
              </div>
            </div>

            {/* Filter & Search Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applicant name, email, or phone..."
                  aria-label="Search applicant leads"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-900 border border-slate-800 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>

              <div
                role="tablist"
                aria-label="Filter leads by assigned track"
                className="inline-flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg self-start md:self-auto"
              >
                {(['All', 'Frontend', 'Backend', 'Fullstack'] as TrackFilter[]).map((track) => {
                  const active = trackFilter === track;
                  return (
                    <button
                      key={track}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTrackFilter(track)}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {track}
                    </button>
                  );
                })}
              </div>
            </div>

            {loadError && (
              <div
                role="alert"
                className="p-4 rounded-xl bg-red-950/60 border border-red-800 text-sm text-red-200 flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{loadError}</span>
              </div>
            )}

            {/* Populated / Loading / Empty Leads Table */}
            {loadingLeads ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3" aria-label="Loading leads">
                <div className="h-10 bg-slate-800/70 rounded" />
                <div className="h-10 bg-slate-800/50 rounded" />
                <div className="h-10 bg-slate-800/30 rounded" />
              </div>
            ) : filteredLeads.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">
                <Users className="w-8 h-8 text-slate-500 mx-auto mb-3" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-white">No leads found</h2>
                <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
                  {leads.length === 0
                    ? 'When prospective students finish the tech stack quiz and submit their application, their contact details and track match will appear here.'
                    : 'No applicants match your current search or track filter.'}
                </p>
                {leads.length === 0 && (
                  <button
                    type="button"
                    onClick={onBackToAssessment}
                    className="mt-5 inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg cursor-pointer"
                  >
                    Submit First Assessment
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800 bg-slate-950/60 text-xs font-mono text-slate-400">
                          <th className="py-3.5 px-4 font-medium">Applicant</th>
                          <th className="py-3.5 px-4 font-medium">Contact</th>
                          <th className="py-3.5 px-4 font-medium">Assigned Track</th>
                          <th className="py-3.5 px-4 font-medium">Target Start</th>
                          <th className="py-3.5 px-4 font-medium">Status</th>
                          <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-sm">
                        {filteredLeads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-950/40 transition-colors">
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-white">{lead.fullName}</p>
                              <p className="font-mono text-xs text-slate-400 mt-0.5">
                                Quiz: {lead.diagnosticAnswers.join(' · ') || '—'}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-slate-200">{lead.email}</p>
                              <p className="font-mono tabular-nums text-xs text-slate-400 mt-0.5">
                                {lead.phone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`font-mono text-xs font-semibold ${
                                  lead.assignedTrack === 'Frontend'
                                    ? 'text-cyan-400'
                                    : lead.assignedTrack === 'Backend'
                                    ? 'text-blue-400'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {lead.assignedTrack} Track
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-slate-300">
                              {lead.targetStartDate}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Status for ${lead.fullName}`}
                                value={lead.status}
                                disabled={updatingId === lead.id}
                                onChange={(e) =>
                                  void handleStatusChange(lead.id, e.target.value as LeadStatus)
                                }
                                className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="enrolled">Enrolled</option>
                              </select>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              {confirmDeleteId === lead.id ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={updatingId === lead.id}
                                    onClick={() => void handleDeleteLead(lead.id)}
                                    className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(lead.id)}
                                  aria-label={`Delete lead ${lead.fullName}`}
                                  className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-red-400 rounded-md hover:bg-slate-800 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Mobile Stacked Lead Cards */}
                <div className="md:hidden space-y-4">
                  {filteredLeads.map((lead) => (
                    <article
                      key={lead.id}
                      className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-semibold text-white">{lead.fullName}</h3>
                          <p className="font-mono text-xs text-cyan-400 mt-0.5">
                            {lead.assignedTrack} Track · Start {lead.targetStartDate}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            confirmDeleteId === lead.id
                              ? void handleDeleteLead(lead.id)
                              : setConfirmDeleteId(lead.id)
                          }
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                            confirmDeleteId === lead.id
                              ? 'bg-red-600 text-white'
                              : 'text-slate-400 border border-slate-800'
                          }`}
                        >
                          {confirmDeleteId === lead.id ? 'Confirm Delete' : 'Delete'}
                        </button>
                      </div>

                      <div className="text-sm text-slate-300 space-y-1">
                        <p className="break-all">{lead.email}</p>
                        <p className="font-mono tabular-nums text-xs text-slate-400">{lead.phone}</p>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                        <span className="text-xs text-slate-400">
                          Answers: {lead.diagnosticAnswers.join(' · ') || '—'}
                        </span>
                        <select
                          aria-label={`Status for ${lead.fullName}`}
                          value={lead.status}
                          disabled={updatingId === lead.id}
                          onChange={(e) =>
                            void handleStatusChange(lead.id, e.target.value as LeadStatus)
                          }
                          className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-medium text-white"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="enrolled">Enrolled</option>
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
