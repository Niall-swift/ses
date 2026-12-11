import React, { useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { ServicesSection } from './components/sections/ServicesSection';
import { OperationsSection } from './components/sections/OperationsSection';
import { SolutionsAndDiffsSection } from './components/sections/SolutionsAndDiffsSection';
import { ClientsSection } from './components/sections/ClientsSection';
import { ContactQuoteSection } from './components/sections/ContactQuoteSection';
import { MapRouteExperience } from './components/three/RouteJourney3D';

export default function App() {
  const [selectedService, setSelectedService] = useState('');
  const mainRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white bg-grid-light text-ses-navy">
      {/* Global Scroll Telemetry Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-ses-navy via-ses-blue to-ses-gold"
      />

      <Navbar />

      <main ref={mainRef} className="relative">
        {/* Full-Page Map Route (z-[1]) + 3D Truck Driving Behind Elements (z-[2]) */}
        <MapRouteExperience containerRef={mainRef} />

        {/* All Page Sections Sit Above the Map Truck at z-10 */}
        <HeroSection />
        <AboutSection />
        <ServicesSection onSelectService={setSelectedService} />
        <OperationsSection />
        <SolutionsAndDiffsSection />
        <ClientsSection />
        <ContactQuoteSection preselectedService={selectedService} />
      </main>
    </div>
  );
}
