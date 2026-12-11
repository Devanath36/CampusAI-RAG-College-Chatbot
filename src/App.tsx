/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { SystemStatusProvider } from './context/SystemStatusContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CapabilityStrip } from './components/CapabilityStrip';
import { AskCollegeSection } from './components/AskCollegeSection';
import { ProblemSolutionSection } from './components/ProblemSolutionSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { AboutSection } from './components/AboutSection';
import { FeatureGridSection } from './components/FeatureGridSection';
import { StudentExperienceSection } from './components/StudentExperienceSection';
import { KnowledgeBasePreviewSection } from './components/KnowledgeBasePreviewSection';
import { UnknownQuestionSection } from './components/UnknownQuestionSection';
import { EcosystemSection } from './components/EcosystemSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { FooterSection } from './components/FooterSection';

import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AuthPage } from './components/auth/AuthPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DocumentInspectorModal } from './components/DocumentInspectorModal';
import { GlobalErrorNotification } from './components/GlobalErrorNotification';
import { AuthUser } from './types';

function AppContent() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Authentication State
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem('campusai_auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  // Main view routing: 'landing' | 'auth' | 'dashboard' | 'admin'
  const [currentView, setCurrentView] = useState<'landing' | 'auth' | 'dashboard' | 'admin'>(() => {
    try {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'auth') return 'auth';
      if (hash === 'admin') return 'admin';
      if (hash === 'dashboard') return 'dashboard';
      const stored = localStorage.getItem('campusai_auth_user');
      if (stored) {
        const user = JSON.parse(stored);
        return user.role === 'admin' ? 'admin' : 'dashboard';
      }
      return 'landing';
    } catch {
      return 'landing';
    }
  });

  const [authInitialRole, setAuthInitialRole] = useState<'student' | 'admin'>('student');
  const [authInitialMode, setAuthInitialMode] = useState<'signin' | 'register'>('signin');
  const [initialChatQuery, setInitialChatQuery] = useState<string | undefined>(undefined);

  // Document Inspector Modal State
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectedDocTitle, setInspectedDocTitle] = useState('');
  const [inspectedDocPage, setInspectedDocPage] = useState('');

  // Synchronize URL hash with current view
  useEffect(() => {
    window.location.hash = currentView;
  }, [currentView]);

  const handleStartChat = (query?: string) => {
    setInitialChatQuery(query);
    if (authUser) {
      setCurrentView(authUser.role === 'admin' ? 'admin' : 'dashboard');
    } else {
      setAuthInitialRole('student');
      setAuthInitialMode('signin');
      setCurrentView('auth');
    }
  };

  const handleOpenAuth = (role: 'student' | 'admin' = 'student', mode: 'signin' | 'register' = 'signin') => {
    setAuthInitialRole(role);
    setAuthInitialMode(mode);
    setCurrentView('auth');
  };

  const handleAuthSuccess = (user: AuthUser, token: string) => {
    setAuthUser(user);
    localStorage.setItem('campusai_auth_user', JSON.stringify(user));
    localStorage.setItem('campusai_auth_token', token);

    if (user.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('campusai_auth_user');
    localStorage.removeItem('campusai_auth_token');
    setAuthUser(null);
    setCurrentView('auth');
  };

  const handleInspectDocument = (title: string, page: string) => {
    setInspectedDocTitle(title);
    setInspectedDocPage(page);
    setInspectorOpen(true);
  };

  const handleExploreKnowledge = () => {
    if (authUser) {
      setCurrentView(authUser.role === 'admin' ? 'admin' : 'dashboard');
    } else {
      const kbSection = document.getElementById('knowledge-base');
      if (kbSection) {
        kbSection.scrollIntoView({ behavior: 'smooth' });
      } else {
        setCurrentView('landing');
      }
    }
  };

  const handleViewHowItWorks = () => {
    if (currentView !== 'landing') {
      setCurrentView('landing');
      setTimeout(() => {
        const howSection = document.getElementById('how-it-works');
        if (howSection) howSection.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const howSection = document.getElementById('how-it-works');
      if (howSection) howSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectCapability = (category: string) => {
    handleStartChat(`What are the official rules and guidelines regarding ${category}?`);
  };

  // 1. AUTHENTICATION VIEW
  if (currentView === 'auth') {
    return (
      <AuthPage
        initialRole={authInitialRole}
        initialMode={authInitialMode}
        onAuthSuccess={handleAuthSuccess}
        onBackToLanding={() => setCurrentView('landing')}
      />
    );
  }

  // 2. ADMIN DASHBOARD VIEW (Protected)
  if (currentView === 'admin') {
    return (
      <ProtectedRoute
        authUser={authUser}
        requiredRole="admin"
        onAuthSuccess={handleAuthSuccess}
        onBackToLanding={() => setCurrentView('landing')}
        onSwitchRole={(role) => setCurrentView(role === 'admin' ? 'admin' : 'dashboard')}
      >
        {authUser && (
          <AdminDashboard
            user={authUser}
            onLogout={handleLogout}
            onSwitchToStudentView={() => setCurrentView('dashboard')}
          />
        )}
      </ProtectedRoute>
    );
  }

  // 3. STUDENT AI CHAT DASHBOARD VIEW (Protected)
  if (currentView === 'dashboard') {
    return (
      <ProtectedRoute
        authUser={authUser}
        requiredRole="student"
        onAuthSuccess={handleAuthSuccess}
        onBackToLanding={() => setCurrentView('landing')}
        onSwitchRole={(role) => setCurrentView(role === 'admin' ? 'admin' : 'dashboard')}
      >
        {authUser && (
          <StudentDashboard
            user={authUser}
            onLogout={handleLogout}
            initialQuery={initialChatQuery}
          />
        )}
      </ProtectedRoute>
    );
  }

  // 4. LANDING PAGE VIEW (Public)
  return (
    <div className={`min-h-screen flex flex-col selection:bg-cyan-500 selection:text-slate-950 font-sans antialiased transition-colors duration-200 ${
      isDark ? 'bg-[#070B14] text-[#F8FAFC]' : 'bg-[#F8FAFC] text-[#0F172A]'
    }`}>
      
      {/* Sticky Top Navigation Bar with Theme Toggle */}
      <Navbar
        onStartChat={() => handleStartChat()}
        onOpenAuth={(mode) => handleOpenAuth('student', mode === 'signup' ? 'register' : 'signin')}
        onExploreKnowledge={handleExploreKnowledge}
      />

      <main className="flex-1 w-full pt-16">
        {/* Hero Section + Hero AI Chat Preview */}
        <HeroSection
          onStartChat={handleStartChat}
          onExploreKnowledge={handleExploreKnowledge}
          onInspectDocument={handleInspectDocument}
        />

        {/* Capability Strip */}
        <CapabilityStrip
          onSelectCategory={handleSelectCapability}
        />

        {/* Ask Your College Interactive Inquiry Section */}
        <AskCollegeSection
          onOpenFullChat={(initialQ) => handleStartChat(initialQ)}
          onInspectDocument={handleInspectDocument}
        />

        {/* Problem -> Solution Section */}
        <ProblemSolutionSection
          onTryCampusAI={() => handleStartChat()}
        />

        {/* How It Works (4-Step RAG Pipeline) */}
        <HowItWorksSection />

        {/* Genuine About Section with full RAG pipeline flow */}
        <AboutSection />

        {/* Feature Grid */}
        <FeatureGridSection
          onFeatureClick={(featureTitle) => handleStartChat(`Explain official policy for ${featureTitle}`)}
        />

        {/* Student Experience Product Showcase */}
        <StudentExperienceSection
          onStartChat={(q) => handleStartChat(q)}
        />

        {/* Knowledge Base Preview */}
        <KnowledgeBasePreviewSection
          onSelectDoc={(doc) => handleInspectDocument(doc.title, 'Page 1')}
          onAskDocQuery={(q) => handleStartChat(q)}
        />

        {/* Unknown Question Demonstration */}
        <UnknownQuestionSection />

        {/* Admin + Student Ecosystem */}
        <EcosystemSection
          onStartStudentDemo={() => handleStartChat()}
          onOpenAdminUpload={() => handleOpenAuth('admin', 'signin')}
        />

        {/* Final Call to Action */}
        <FinalCtaSection
          onLaunchAssistant={() => handleStartChat()}
          onViewHowItWorks={handleViewHowItWorks}
        />
      </main>

      {/* Footer */}
      <FooterSection
        onStartChat={() => handleStartChat()}
        onOpenAdmin={() => handleOpenAuth('admin', 'signin')}
        onExploreKnowledge={handleExploreKnowledge}
      />

      {/* Document Citation & Excerpt Inspector Modal */}
      <DocumentInspectorModal
        isOpen={inspectorOpen}
        documentTitle={inspectedDocTitle}
        pageNumber={inspectedDocPage}
        onClose={() => setInspectorOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SystemStatusProvider>
        <AppContent />
        <GlobalErrorNotification />
      </SystemStatusProvider>
    </ThemeProvider>
  );
}
