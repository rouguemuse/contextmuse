import React, { useState, useEffect } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import RoomShell from '@/components/room/RoomShell';
import StudioSelection from '@/components/work/StudioSelection';
import FlagshipShowcase from '@/components/work/FlagshipShowcase';
import InncontrolShowcase from '@/components/work/InncontrolShowcase';
import SignalShowcase from '@/components/work/SignalShowcase';
import SecondaryGallery from '@/components/work/SecondaryGallery';
import ProofViewer from '@/components/work/ProofViewer';
import { getProjectById } from '@/data/projects';
import { roomById } from '@/lib/rooms';



const PRODUCT_CASES = new Map([
  ['gensort', '/work/gensort-studio/'],
  ['gensort-studio', '/work/gensort-studio/'],
  ['cleansnap', '/work/cleansnap-studio/'],
  ['cleansnap-studio', '/work/cleansnap-studio/'],
]);

export default function Work() {
  const room = roomById('work');
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [openProjectId, setOpenProjectId] = useState(
    () => searchParams.get('case') || null
  );

  useEffect(() => {
    const requestedCase = searchParams.get('case');
    const migrated = PRODUCT_CASES.get(requestedCase);
    if (migrated) {
      window.location.replace(migrated);
      return;
    }
    if (requestedCase && getProjectById(requestedCase)) {
      setOpenProjectId(requestedCase);
    }
  }, [searchParams]);

  useEffect(() => {
    if (location.pathname === '/index' || location.hash === '#content-index') {
      const timer = setTimeout(() => {
        const el = document.getElementById('content-index');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    const demo = target?.closest('details');
    if (demo) { demo.open = true; target.scrollIntoView({ block: 'start' }); }
  }, [location.hash]);

  const handleOpenCaseStudy = (id) => {
    const route = PRODUCT_CASES.get(id);
    if (route) window.location.assign(route);
    else setOpenProjectId(id);
  };

  const handleCloseCaseStudy = () => {
    setOpenProjectId(null);
    if (searchParams.has('case')) {
      const next = new URLSearchParams(searchParams);
      next.delete('case');
      setSearchParams(next, { replace: true });
    }
  };

  const selectedProject = openProjectId ? getProjectById(openProjectId) : null;

  return (
    <RoomShell room={room} accentBarColor="#D9A62E">
      <div className="work-edition mx-auto w-full max-w-[1380px] min-w-0 px-4 pb-20 pt-8 sm:px-8 sm:pb-24 sm:pt-12 lg:px-12 space-y-12 font-sans">
        <StudioSelection />
        <section aria-labelledby="commission-title">
          <h2 id="commission-title" className="text-2xl font-bold">What would you like to build?</h2>
          <nav className="work-studies mt-4" aria-label="Start a project">
            <a href="/build/?service=web">Websites and booking ↗</a>
            <a href="/build/?service=systems">Software and automation ↗</a>
            <a href="/build/?service=research">Research and directories ↗</a>
            <a href="/build/?service=interactive">Interactive experiences ↗</a>
            <a href="/build/?service=identity">Brand collections ↗</a>
          </nav>
        </section>
        <nav className="work-studies" aria-label="More case studies">
          <a href="/work/cleansnap-studio/">CleanSnap Studio ↗</a>
          <a href="/work/website-audit-system/">Website Audit System ↗</a>
          <a href="/work/client-opportunity-engine/">Client Opportunity Engine ↗</a>
          <a href="/work/contest-atlas/">Contest Atlas ↗</a>
          <a href="/restaurant-builds/">Hospitality concepts ↗</a>
          <a href="/systems/client-builds/">All client builds ↗</a>
        </nav>
        <section className="work-demos" aria-label="Project demonstrations">
          <h2>Inside the builds</h2>
          <details><summary>Try the dumpster sizing tool</summary><FlagshipShowcase onOpenCaseStudy={setOpenProjectId} /></details>
          <details><summary>Explore field estimates and vehicle intake</summary><InncontrolShowcase onOpenCaseStudy={setOpenProjectId} /></details>
          <details><summary>Open Signal and the software collection</summary><SignalShowcase onOpenCaseStudy={handleOpenCaseStudy} /></details>
          <div id="civic-and-research" className="work-studies">
            <button onClick={() => setOpenProjectId('maps-with-teeth')}>Maps With Teeth ↗</button>
            <button onClick={() => setOpenProjectId('made-of-reasons')}>Made of Reasons ↗</button>
            <a href="/lab/design-intelligence/">Design research ↗</a>
            <a href="/website-system-check/">Try the website check ↗</a>
            <a href="/services/quote-lead-systems/">Commission a quote system ↗</a>
          </div>
        </section>
        {/* Section 04: Complete Work, Product & Research Index */}
        <SecondaryGallery onOpenCaseStudy={handleOpenCaseStudy} />

        {/* Interactive Case Study Walkthrough Modal */}
        {selectedProject && (
          <ProofViewer
            item={selectedProject}
            onClose={handleCloseCaseStudy}
            onSelectRelated={(id) => setOpenProjectId(id)}
          />
        )}
      </div>
    </RoomShell>
  );
}
