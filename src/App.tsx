import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { DiagnosticFlow, type IntakeStage } from './components/DiagnosticFlow';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { Navbar, type AppView } from './components/Navbar';
import { ADMIN_EMAIL, auth, db, handleFirestoreError, OperationType } from './lib/firebase';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [intakeStage, setIntakeStage] = useState<IntakeStage>('welcome');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);

      if (currentUser && currentUser.emailVerified && currentUser.email) {
        const userRef = doc(db, 'users', currentUser.uid);
        const path = `users/${currentUser.uid}`;
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              fullName: currentUser.displayName?.trim() || currentUser.email.split('@')[0],
              email: currentUser.email,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          // Non-fatal background sync guard; surface structured diagnostics in console
          try {
            handleFirestoreError(error, OperationType.WRITE, path);
          } catch {
            // Handled cleanly in console
          }
        }
      }
    });

    return unsubscribe;
  }, []);

  const isAdmin = Boolean(
    authReady && user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  // If a non-admin ever lands on admin view (e.g. after sign-out), immediately return to home
  useEffect(() => {
    if (activeView === 'admin' && authReady && !isAdmin) {
      setActiveView('home');
    }
  }, [activeView, authReady, isAdmin]);

  const handleNavigateHome = (sectionId?: string) => {
    setActiveView('home');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavigateAssessment = () => {
    setActiveView('assessment');
    setIntakeStage('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateAdmin = () => {
    if (!isAdmin) return;
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
        <Navbar
          activeView={activeView}
          isAdmin={isAdmin}
          onNavigateHome={handleNavigateHome}
          onNavigateAssessment={handleNavigateAssessment}
          onNavigateAdmin={handleNavigateAdmin}
        />

        <main className="flex-1">
          {activeView === 'admin' && isAdmin ? (
            <AdminDashboard onBackToAssessment={handleNavigateAssessment} />
          ) : activeView === 'assessment' ? (
            <DiagnosticFlow
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              stage={intakeStage}
              onStageChange={setIntakeStage}
              onBackHome={() => handleNavigateHome()}
              onOpenAdmin={handleNavigateAdmin}
            />
          ) : (
            <HomePage
              isSignedIn={Boolean(user)}
              onGoToAssessment={handleNavigateAssessment}
            />
          )}
        </main>

        <Footer
          isAdmin={isAdmin}
          onNavigateHome={handleNavigateHome}
          onNavigateAssessment={handleNavigateAssessment}
          onNavigateAdmin={handleNavigateAdmin}
        />
      </div>
    </ErrorBoundary>
  );
}
