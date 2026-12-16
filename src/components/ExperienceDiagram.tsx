// The three segments meet at the painted milestones in the 1920 × 819 print.
const trail = [
  'M203 679 C292 626 336 620 437 557 S558 524 596 529',
  'M596 529 C687 535 757 612 846 504 C902 458 988 462 1061 497',
  'M1061 497 C1160 536 1267 617 1370 503 Q1433 430 1527 441',
];

export default function ExperienceDiagram({ selected }: { selected: number }) {
  return (
    <div className="evolution-art" aria-hidden="true">
      <svg viewBox="0 0 1920 819" fill="none">
        {trail.map((segment, index) => (
          <path key={segment} d={segment} pathLength="1" data-lit={index <= selected} />
        ))}
      </svg>
      <span className="evolution-leaf" />
      <span className="evolution-leaf" />
      <span className="evolution-leaf" />
    </div>
  );
}
