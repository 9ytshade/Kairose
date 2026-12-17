import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrustStrip from './components/TrustStrip';
import Gallery from './components/Gallery';
import AboutCreator from './components/AboutCreator';
import FaqSection from './components/FaqSection';
import InquirySection from './components/InquirySection';
import Footer from './components/Footer';
import ProjectModal from './components/ProjectModal';
import { PORTFOLIO_ITEMS } from './data/portfolioData';

function getProjectFromUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('work');
  if (!workId) return null;
  return PORTFOLIO_ITEMS.find((item) => item.id === workId) || null;
}

export default function App() {
  const [selectedProject, setSelectedProject] = useState(getProjectFromUrl);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [inquiryContext, setInquiryContext] = useState(null);

  // Sync URL query parameter (?work=<id>) when selecting or closing a project
  const selectProject = useCallback((project) => {
    setSelectedProject(project);
    if (typeof window === 'undefined') return;

    const url = new URL(window.location.href);
    if (project) {
      url.searchParams.set('work', project.id);
    } else {
      url.searchParams.delete('work');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  // Support browser back/forward navigation on deep-linked projects
  useEffect(() => {
    const handlePopState = () => {
      setSelectedProject(getProjectFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openInquiry = useCallback((context = null) => {
    setInquiryContext(context && typeof context === 'object' && !context.nativeEvent ? context : null);
    setIsInquiryModalOpen(true);
  }, []);

  const closeInquiry = useCallback(() => {
    setIsInquiryModalOpen(false);
    setInquiryContext(null);
  }, []);

  return (
    <div className="min-h-screen bg-obsidian text-bone selection:bg-electric selection:text-white relative">
      {/* Keyboard Skip Navigation Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-5 focus:py-3 focus:rounded-full focus:bg-bone focus:text-obsidian focus:font-semibold focus:shadow-xl"
      >
        Skip to main content
      </a>

      {/* Navigation */}
      <Navbar onOpenInquiry={() => openInquiry()} />

      {/* Main Content */}
      <main id="main-content">
        <Hero
          onOpenProject={(proj) => selectProject(proj)}
          onOpenInquiry={(ctx) => openInquiry(ctx)}
        />

        <TrustStrip />

        <Gallery onSelectProject={(proj) => selectProject(proj)} />

        <AboutCreator onOpenInquiry={(ctx) => openInquiry(ctx)} />

        <FaqSection />

        <InquirySection />
      </main>

      {/* Footer */}
      <Footer />

      {/* Cinema Project Modal (URL-synced for direct sharing) */}
      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          onClose={() => selectProject(null)}
          onOpenInquiry={(ctx) => {
            selectProject(null);
            openInquiry(ctx);
          }}
        />
      )}

      {/* Context-Aware Commission Inquiry Modal */}
      {isInquiryModalOpen && (
        <InquirySection
          isOpenModal={true}
          initialContext={inquiryContext}
          onCloseModal={closeInquiry}
        />
      )}
    </div>
  );
}
