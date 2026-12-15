// Coordinates on the 1448 × 1086 artwork, including the stagger between rows.
const rows = [
  { letters: '1234567890', x: 368, y: 610, pitch: 79 },
  { letters: 'QWERTYUIOP', x: 394, y: 675, pitch: 81 },
  { letters: 'ASDFGHJKL', x: 324, y: 744, pitch: 84 },
  { letters: 'ZXCVBNM,.', x: 363, y: 817, pitch: 85 },
];

export default function Typewriter() {
  return (
    <div className="typewriter" aria-hidden="true">
      <img className="tw-carriage" src="/assets/zackweb-typewriter.webp" alt="" />
      <img className="tw-body" src="/assets/zackweb-typewriter.webp" alt="" />
      <img className="tw-roller" src="/assets/zackweb-typewriter.webp" alt="" />
      <svg viewBox="0 0 1448 1086" className="tw-keys">
        <defs>
          <image id="tw-art" href="/assets/zackweb-typewriter.webp" width="1448" height="1086" />
          <clipPath id="tw-cap"><ellipse rx="35" ry="25" /></clipPath>
          <clipPath id="tw-space"><rect x="-343" y="-17" width="686" height="34" rx="17" /></clipPath>
        </defs>
        {rows.map(({ letters, x, y, pitch }) => Array.from(letters, (letter, index) => {
          const cx = x + index * pitch;
          return (
            <g key={letter} transform={`translate(${cx} ${y})`} data-key={letter}>
              <ellipse rx="37" ry="26" fill="#281407" />
              <g clipPath="url(#tw-cap)" transform="translate(0 11)">
                <use href="#tw-art" x={-cx} y={-y} />
                <ellipse rx="35" ry="25" fill="#9f541c" opacity=".45" />
              </g>
            </g>
          );
        }))}
        <g data-key=" " transform="translate(726 883)">
          <rect x="-343" y="-17" width="686" height="34" rx="17" fill="#100b07" />
          <g clipPath="url(#tw-space)" transform="translate(0 10)">
            <use href="#tw-art" x="-726" y="-883" />
          </g>
        </g>
      </svg>
    </div>
  );
}
