const stops = [180, 540, 900];

export default function ExperienceDiagram({ selected }: { selected: number }) {
  return (
    <svg className="evolution-art" viewBox="0 0 1080 235" fill="none" aria-hidden="true" focusable="false">
      <g className="evolution-route">
        <path pathLength="1" d="M284 108h152m208 0h152M180 212v23m360-23v23m360-23v23" />
        {[360, 720].map(x => <circle key={x} cx={x} cy="108" r="4" />)}
      </g>
      {stops.map((x, index) =>
        <circle key={x} className="evolution-medallion" data-active={selected === index} cx={x} cy="108" r="104" pathLength="1" />)}

      <g className="evolution-illustration" data-active={selected === 0}>
        <rect className="evolution-shade" x="133" y="71" width="113" height="67" rx="4" />
        <rect className="evolution-sheet" x="122" y="80" width="113" height="67" rx="4" />
        <path d="M122 97h113m-66 7v34m10-32h42m-42 7h35m-35 7h42m-42 7h27M138 113l-5 5 5 5m13-10 5 5-5 5m-5-12-5 14" />
        {[132, 140, 148].map(x => <circle key={x} cx={x} cy="89" r="1.9" />)}
      </g>

      <g className="evolution-illustration" data-active={selected === 1} transform="translate(540 108) scale(.82) translate(-540 -111)">
        <path d="M466 93h9q10 0 10-11v-9q0-10 11-10h30m28 0h25q10 0 10 10v9q0 11 10 11h14M468 105h145m-161 8v23q0 11 11 11h17m69-22v14m47 8h13q15 0 15-13v-21" />
        <path className="evolution-sheet" d="m540 80 23 13v25l-23 13-23-13V93Z" />
        <path className="evolution-shade" d="m540 105 23-12v25l-23 13Z" />
        <path d="m517 93 23 12v26" />
        {[[458, 102, 15], [541, 58, 13], [627, 102, 17], [491, 148, 10], [587, 148, 10]].map(([x, y, r]) =>
          <g key={x} transform={`translate(${x} ${y})`}>
            <path className="evolution-sheet" d={`M0 ${-r} ${r} ${-r / 2}v${r}L0 ${r} ${-r} ${r / 2}v${-r}Z`} />
            <path className="evolution-shade" d={`M0 0 ${r} ${-r / 2}v${r}L0 ${r}Z`} />
            <path d={`M${-r} ${-r / 2} 0 0v${r}`} />
          </g>)}
        <path className="evolution-sheet" d="M526 145c0-8 30-8 30 0v25c0 8-30 8-30 0Z" />
        <ellipse cx="541" cy="145" rx="15" ry="5" />
        <path d="M526 153c0 7 30 7 30 0m-30 9c0 7 30 7 30 0" />
      </g>

      <g className="evolution-illustration" data-active={selected === 2}>
        <path className="evolution-shade" d="M843 145h92v7h-92Zm7-7h78v7h-78Zm7-8h64v8h-64Z" />
        <path className="evolution-sheet" d="M861 86h55v44h-55Z" />
        {[865, 879, 893, 907].map(x => (
          <rect key={x} className="evolution-shade" x={x} y="87" width="6" height="43" rx="1" />
        ))}
        <path className="evolution-sheet" d="M850 81l39-24 39 24v6h-78Z" />
        <path d="m861 79 28-17 28 17ZM850 81h78" />
        <path className="evolution-sheet" d="M949 104c4 6 12 9 23 10v10c0 17-12 26-23 32-11-6-23-15-23-32v-10c11-1 19-4 23-10Z" />
        <path d="M949 111c4 4 11 7 17 8v5c0 13-9 22-17 27-8-5-17-14-17-27v-5c6-1 13-4 17-8Z" />
        <g className="evolution-detail">
          <rect x="942" y="126" width="14" height="12" rx="2" />
          <path d="M945 126v-3a4 4 0 1 1 8 0v3m-4 4v4" />
        </g>
      </g>
    </svg>
  );
}
