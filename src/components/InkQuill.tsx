// The two vanes share a curved spine. The barbs sweep towards the tip,
// with wider, softer filaments near the base and a few natural splits.
function vane(side: number) {
  const spine = (t: number) => -85 * t ** 2 + 48 * t ** 4;
  const y = (t: number) => -67 - 294 * t;
  const groups = ['', '', '', ''];
  const barbs = [];
  for (let i = 0; i < 148; i++) {
    const t = i / 148;
    const down = Math.max(0, 1 - t * 4);
    const noise = Math.sin(i * 136.9 + side);
    const width = (side === 1 ? 47 : 38) * Math.pow(Math.sin(Math.PI * t), .68);
    const length = width * (1 + .04 * noise) + down * (11 + 5 * noise);
    const end = t + (1 - t) * (.2 + .05 * Math.sin(Math.PI * t) + .08 * down * noise);
    const x = spine(end) + side * length;
    const split = [36, 65, 104, 131].includes(i + side * 5);
    const curl = down * (22 + 9 * noise);
    const start = `M${spine(t)} ${y(t)}`;
    const sweep = `Q${x - side * curl} ${y(t) - 14 + curl} ${x} ${y(end)}`;
    barbs.push(start + sweep + `Q${x - side * curl} ${y(t) - 17 + curl} ${spine(t)} ${y(t) - (split ? 1 : 4)}Z`);
    groups[i % 4] += start + sweep;
  }
  return (
    <g key={side}>
      <path d={barbs.join('')} fill={side > 0 ? 'url(#quill-pearl)' : 'url(#quill-ash)'} />
      {groups.map((d, i) => <path key={i} d={d} fill="none" stroke={i % 2 ? '#241508' : '#fff4cf'} strokeOpacity={i < 2 ? .28 : .13} strokeWidth={i === 1 ? 1.25 : .78} />)}
    </g>
  );
}

const vanes = [-1, 1].map(vane);

export default function InkQuill() {
  return (
    <svg className="ink-quill" viewBox="0 0 460 510" aria-hidden="true">
      <defs>
        <linearGradient id="quill-pearl" x1="0" y1="1" x2=".24" y2="0">
          <stop stopColor="#b09067" /><stop offset=".19" stopColor="#fff8e6" />
          <stop offset=".53" stopColor="#f9e6c8" /><stop offset=".68" stopColor="#af9e87" />
          <stop offset=".81" stopColor="#443c38" /><stop offset="1" stopColor="#171413" />
        </linearGradient>
        <linearGradient id="quill-ash" x1="1" y1="1" x2=".65" y2="0">
          <stop stopColor="#dfc59f" /><stop offset=".22" stopColor="#fff4df" />
          <stop offset=".48" stopColor="#bfac96" /><stop offset=".67" stopColor="#57493e" />
          <stop offset=".85" stopColor="#211d1b" /><stop offset="1" stopColor="#120e0c" />
        </linearGradient>
        <linearGradient id="quill-gold">
          <stop stopColor="#623713" /><stop offset=".21" stopColor="#d49547" />
          <stop offset=".4" stopColor="#ffe8ab" /><stop offset=".76" stopColor="#b67831" /><stop offset="1" stopColor="#482612" />
        </linearGradient>
      </defs>
      <g data-quill="">
        <g data-plume="">
          {vanes}
          <path d="M-5 -50Q-2 -95 -18 -197T-37 -361Q-42 -291 -13 -197Q2 -127 5 -50Z" fill="#8c6a40" />
          <path d="M-3 -50Q-1 -102 -16 -197T-37 -361Q-44 -293 -14 -197Q2 -126 3 -50Z" fill="#ffe7b0" />
          <path d="M0 -54Q-8 -182 -35 -260" fill="none" stroke="#fffbe5" strokeWidth="1.4" opacity=".8" />
        </g>
        <path d="M-4 -58L-4 -36Q-5 -31 -10 -26Q-2 -14 0 0Q2 -14 10 -26Q5 -31 4 -36L4 -58Z" fill="url(#quill-gold)" stroke="#4c2c14" strokeWidth=".85" />
        <path d="M-3.5 -15Q1 -10 4 -16L0 0Z" fill="#151211" />
        <path d="M0 -23V0M-6 -26L0 -32 6 -26" fill="none" stroke="#351f13" strokeWidth="1.2" />
        <circle cy="-23" r="1.9" fill="#281709" />
        <rect x="-6" y="-61" width="12" height="19" rx="2" fill="#8a2719" />
        {[-61, -57, -48, -44].map(y => <rect key={y} x="-6.5" y={y} width="13" height="2.6" rx="1" fill="url(#quill-gold)" />)}
      </g>
    </svg>
  );
}
