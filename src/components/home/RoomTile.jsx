import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function RoomTile({ room, index, onPick }) {
  const ref = useRef(null);

  const handleClick = (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    if (!ref.current || !onPick) return;
    e.preventDefault();
    onPick(room, ref.current.getBoundingClientRect());
  };

  const handleKeyDown = (e) => {
    if (e.key === ' ') {
      e.preventDefault();
      if (ref.current && onPick) {
        onPick(room, ref.current.getBoundingClientRect());
      }
    }
  };

  // Each drawing uses the same 4 × 4 grid as the studio mark.
  const drawing = {
    build: [0,1,2,3].map(n => <rect key={n} x={5+n*7} y={5+n*7} width="38" height="38" />),
    blueprints: [0,1,2,3].map(n => <path key={n} transform={'translate(0 '+n*9+')'} d="M3 18 32 4 61 18 32 32Z"/>),
    work: [0,1,2,3].map(n => <path key={n} transform={'rotate('+n*90+' 32 32)'} d="M4 27V4H27V16H16V27Z"/>),
    lab: [0,1,2,3].map(n => <ellipse key={n} cx="32" cy="32" rx="30" ry="11" transform={'rotate('+n*45+' 32 32)'}/>),
  };
  return (
    <Link ref={ref} to={room.path} data-room-id={room.id} onClick={handleClick} onKeyDown={handleKeyDown}
      style={{backgroundColor: room.color, color: room.text}} className="studio-room">
      <span className="studio-number">{room.num} <ArrowUpRight size={20}/></span>
      <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">{drawing[room.id]}</svg>
      <div><h2>{room.title}</h2><p>{room.blurb}</p></div>
    </Link>
  );
}
