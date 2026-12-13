'use client';
import { useEffect, useState } from 'react';

export function Controls() {
  const [edges, setEdges] = useState([true, true]);
  useEffect(() => {
    const rail = document.getElementById('draw-rail')!;
    function update() {
      setEdges([
        rail.scrollLeft <= 1,
        rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1,
      ]);
    }
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    rail.addEventListener('scroll', update);
    return () => {
      observer.disconnect();
      rail.removeEventListener('scroll', update);
    };
  }, []);
  function move(direction: number) {
    const rail = document.getElementById('draw-rail')!;
    rail.scrollBy({ left: direction * rail.firstElementChild!.clientWidth });
  }
  return (
    <div className="flex">
      {['Previous', 'Next'].map((label, i) => (
        <button
          type="button"
          key={label}
          disabled={edges[i]}
          aria-label={label + ' draw'}
          onClick={() => move(i ? 1 : -1)}
          className="size-[var(--me-target-min)] cursor-pointer text-xl text-me-primary hover:bg-me-primary-soft focus-visible:outline-me-focus disabled:cursor-default disabled:text-me-fg-muted disabled:opacity-50"
        >
          {i ? '→' : '←'}
        </button>
      ))}
    </div>
  );
}
