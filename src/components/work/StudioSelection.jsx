import React, { useState } from 'react';

const projects = [
  ['EDR Party Rentals', 'Client website', 'Can you deliver it on Saturday?', 'Dates, delivery zones and package options come before a family spends an hour planning a party.', '/assets/images/edrpartyrentals-screenshot.webp', '/case-studies/edr-party-rentals/'],
  ['Wolf Ridge Dumpsters', 'Quote system', 'How big is a 20-yard dumpster?', 'Help a homeowner choose by the job while giving a contractor a shorter path to a quote.', '/assets/captures/wolfridge-live.jpg', '/work/lone-wolf-dumpsters/'],
  ['GenSort Studio', 'Original software', 'Which version was the keeper?', 'A side-by-side workspace for choosing between dozens of almost identical images.', '/assets/images/gensort-compare.webp', '/work/gensort-studio/'],
  ['INNcontrol Coils', 'Field operations', 'How do you price a hotel one room at a time?', 'A field estimator connects the room survey to the scope of work.', '/assets/images/inncontrol-commercial-platform.webp', '/systems/client-builds/#inncontrol'],
  ['Revision Atlas', 'Writing tools', 'Where does the story slow down?', 'Move between individual scenes and the shape of a whole manuscript.', '/assets/images/revision-atlas-cover.webp', '/work/revision-atlas/'],
];
export default function StudioSelection({ home = false }) {
  const [index, setIndex] = useState(0);
  const [name, type, title, explanation, image, href] = projects[index];
  const items = home ? projects.slice(0,3) : projects;
  return (
    <section className="studio-proof" aria-label="Featured projects">
      <div className="proof-heading">
        <div>
          <p className="studio-kicker">{home ? 'Selected work' : '03 / Selected work'}</p>
          {home ? <h2>What people <em>actually ask.</em></h2> : <h1>Selected <em>work.</em></h1>}
        </div>
        <a href={home ? '/work/' : '#content-index'}>{home ? 'Explore all work' : 'Browse the index'} ↘</a>
      </div>
      <div className="proof-picker" role="group" aria-label="Choose a project">
        {items.map(([label], i) => <button key={label} type="button" aria-pressed={i===index} onClick={()=>setIndex(i)}><small>0{i+1}</small> {label}</button>)}
      </div>
      <div className="proof-spread" aria-live="polite">
        <a className="proof-image-link" href={href} aria-label={'Read the '+name+' case study'}><img key={image} src={image} alt={name+' interface'} loading={home?'lazy':'eager'}/></a>
        <div><p className="studio-kicker">{type}</p><h3>{title}</h3><p>{explanation}</p><a className="proof-open" href={href}>Read the case study ↗</a></div>
      </div>
    </section>
  );
}
