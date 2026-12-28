import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function HeroPanel() {
  return (
    <section className="studio-intro">
      <p className="studio-kicker">Context &amp; Muse · Independent studio · Austin, TX</p>
      <div>
        <h1>What happens<br /><em>after the click?</em></h1>
        <p className="studio-line">I’m Jayme Volstad. I build custom websites and software around the questions your customers ask and the work your team does by hand.</p>
        <div className="studio-actions">
          <Link to="/build">Start a custom project <ArrowUpRight size={18} /></Link>
          <Link to="/work">See the work</Link>
        </div>
        <p className="studio-price">Websites from $2,500 · <Link to="/method">Process &amp; pricing</Link></p>
      </div>
      <div className="studio-note"><span>An interactive story or a research tool?</span> <Link to="/build">Tell me the idea ↗</Link></div>
    </section>
  );
}
