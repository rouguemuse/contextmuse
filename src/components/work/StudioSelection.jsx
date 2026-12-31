import React, { useState } from 'react';
import { ArrowUpRight, ArrowRight } from 'lucide-react';

const projects = [
  ['EDR Party Rentals', 'CLIENT WEBSITE', 'Can you deliver it on Saturday?', 'Dates, delivery zones and package options come before a family spends an hour planning a party.', '/assets/images/edrpartyrentals-screenshot.webp', '/case-studies/edr-party-rentals/'],
  ['Wolf Ridge Dumpsters', 'QUOTE + LEAD SYSTEM', 'How big is a 20-yard dumpster?', 'Help a homeowner choose by the job while giving a contractor a shorter path to a quote.', '/assets/captures/wolfridge-live.jpg', '/work/lone-wolf-dumpsters/'],
  ['GenSort Studio', 'ORIGINAL SOFTWARE', 'Which version was the keeper?', 'A side-by-side workspace for choosing between dozens of almost identical images.', '/assets/images/gensort-compare.webp', '/work/gensort-studio/'],
  ['INNcontrol Coils', 'FIELD OPERATIONS', 'How do you price a hotel one room at a time?', 'A field estimator connects the room survey to the scope of work.', '/assets/images/inncontrol-commercial-platform.webp', '/systems/client-builds/#inncontrol'],
  ['Revision Atlas', 'WRITING TOOLS', 'Where does the story slow down?', 'Move between individual scenes and the shape of a whole manuscript.', '/assets/images/revision-atlas-cover.webp', '/work/revision-atlas/'],
];

export default function StudioSelection({ home = false }) {
  const [index, setIndex] = useState(0);
  const [name, type, title, explanation, image, href] = projects[index];

  return (
    <section className={home ? 'studio-proof studio-proof-v2' : 'studio-proof'} aria-label="Featured projects">
      <div className="proof-heading">
        <div>
          <p className="studio-kicker">{home ? 'Selected work / proof in the wild' : '03 / Selected work'}</p>
          {home ? <h2>Real problems.<br /><em>Useful things built.</em></h2> : <h1>Selected <em>work.</em></h1>}
        </div>
        <a className="proof-all-link" href={home ? '/work/' : '#content-index'}>{home ? 'Explore all work' : 'Browse the index'} <ArrowUpRight size={16} /></a>
      </div>

      <div className={home ? 'proof-picker proof-picker-v2' : 'proof-picker'} role="group" aria-label="Choose a project">
        {projects.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
            <small>0{i + 1}</small><span>{label}</span><ArrowUpRight size={14} />
          </button>
        ))}
      </div>

      <div className={home ? 'proof-spread proof-spread-v2' : 'proof-spread'} aria-live="polite">
        <a className={home ? 'proof-image-link proof-image-link-v2' : 'proof-image-link'} href={href} aria-label={'Read the ' + name + ' case study'}>
          <img key={image} src={image} alt={name + ' project interface'} loading="lazy" />
          <span className="proof-image-index">C&amp;M / 0{index + 1}</span>
          <span className="proof-image-open">OPEN PROJECT <ArrowUpRight size={15} /></span>
        </a>
        <div className={home ? 'proof-copy-v2' : ''}>
          <p className="studio-kicker">{type}</p>
          <p className="proof-project-name">{name}</p>
          <h3>{title}</h3>
          <p className="proof-explanation">{explanation}</p>
          <a className="proof-open" href={href}>Read the case study <ArrowRight size={16} /></a>
          <div className="proof-progress" aria-label={'Project ' + (index + 1) + ' of ' + projects.length}>
            <span style={{ width: ((index + 1) / projects.length) * 100 + '%' }} />
          </div>
          <p className="proof-count">0{index + 1} <span>/</span> 0{projects.length}</p>
        </div>
      </div>
    </section>
  );
}
