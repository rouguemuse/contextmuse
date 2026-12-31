import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';

export default function HeroPanel() {
  return (
    <section className="studio-intro studio-intro-v2">
      <div className="hero-topline">
        <p className="studio-kicker">Context &amp; Muse <span>/</span> Independent design + systems studio</p>
        <span className="hero-coordinate">ATX · 30°N 97°W</span>
      </div>

      <div className="hero-main">
        <p className="hero-overline">For the work that doesn't fit a template.</p>
        <h1>What happens<br /><em>after the click?</em></h1>
        <p className="studio-line">I design and build the systems behind the experience: commercial websites, useful software, and tools that make complicated work easier to move through.</p>
        <div className="studio-actions hero-actions">
          <Link to="/build">Start a project <ArrowUpRight size={18} /></Link>
          <Link to="/work">Explore the work <ArrowRight size={16} /></Link>
        </div>
        <p className="studio-price">Custom websites · Digital products · Operational software <span>—</span> <Link to="/method">How I work</Link></p>
      </div>

      <div className="hero-schematic" aria-hidden="true">
        <div className="schematic-label">FROM FRICTION TO FUNCTION <span>01—03</span></div>
        <svg viewBox="0 0 620 174" role="presentation">
          <defs>
            <linearGradient id="hero-route" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#D9A62E" stopOpacity=".35" />
              <stop offset=".52" stopColor="#6FC2B0" />
              <stop offset="1" stopColor="#D9A62E" />
            </linearGradient>
            <pattern id="hero-grid" width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#DFDACE" opacity=".2" />
            </pattern>
          </defs>
          <rect width="620" height="174" fill="url(#hero-grid)" />
          <path d="M34 88 H168 C198 88 198 40 230 40 H366 C398 40 398 132 430 132 H586" fill="none" stroke="url(#hero-route)" strokeWidth="2" />
          <path d="M34 88 H168 C198 88 198 40 230 40 H366 C398 40 398 132 430 132 H586" fill="none" stroke="#D9A62E" strokeWidth="1" strokeDasharray="3 9" className="hero-route-dash" />
          <g fill="#202628" stroke="#D9A62E" strokeWidth="1.5">
            <circle cx="34" cy="88" r="7" /><circle cx="230" cy="40" r="7" /><circle cx="430" cy="132" r="7" /><circle cx="586" cy="132" r="7" />
          </g>
          <g fill="#EDE9E0" fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="1.2">
            <text x="24" y="116">QUESTION</text>
            <text x="202" y="18">SYSTEM</text>
            <text x="397" y="158">OUTCOME</text>
            <text x="535" y="112">↗</text>
          </g>
          <g fill="#8EAAA2" fontFamily="IBM Plex Mono, monospace" fontSize="8">
            <text x="102" y="72">01 / LISTEN</text>
            <text x="292" y="65">02 / DESIGN</text>
            <text x="482" y="116">03 / BUILD</text>
          </g>
        </svg>
      </div>
      <div className="studio-note"><span>Have a problem that doesn't fit a box?</span> <Link to="/build">Show me what you're working with ↗</Link></div>
    </section>
  );
}
