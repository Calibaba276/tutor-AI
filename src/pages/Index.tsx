
import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';
import About from '../components/About';
import FAQ from '../components/FAQ';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import { getValidSession } from '@/utils/authUtils';
import { hasExistingUserOnboarding } from '@/lib/onboardingRepo';

const Index = () => {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const run = async () => {
      try {
        const session = await getValidSession();
        if (!session?.user) {
          setChecking(false);
          return;
        }
        const exists = await hasExistingUserOnboarding().catch(() => false);
        navigate(exists ? '/chat' : '/onboarding', { replace: true });
        return;
      } finally {
        setChecking(false);
      }
    };
    run();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-white">
      {checking ? (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <img src='../src/images/tutor-ai.png' alt="Tutor AI Logo" className="w-24 h-24 mx-auto animate-pulse" />
            <p className="text-muted-foreground text-lg mt-2">Loading...</p>
          </div>
        </div>
      ) : (
        <>
          <Header />
          <Hero />
          <About />
          <HowItWorks />
          <Features />
          <FAQ />
          <Footer />
        </>
      )}
    </div>
  );
};

export default Index;
