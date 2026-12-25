import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function HeroPanel() {
  return (
    <section className="studio-intro">
      <p className="studio-kicker">Independent design &amp; development · Austin, TX</p>
      <div>
        <h1>Websites &amp; tools<br /><em>built to fit.</em></h1>
        <p className="studio-line">I design and build custom websites, quoting systems and software around the way your business works.</p>
        <div className="studio-actions">
          <Link to="/build">Start a custom project <ArrowUpRight size={18} /></Link>
          <Link to="/work">See the work</Link>
        </div>
        <p className="studio-price">Custom builds from $2,500 · <Link to="/method">Process &amp; pricing</Link></p>
      </div>
      <div className="studio-note"><span>Have something else in mind?</span> <Link to="/build">Describe it in your own words ↗</Link></div>
    </section>
  );
}
