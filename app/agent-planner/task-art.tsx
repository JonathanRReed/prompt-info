const drawings: Record<string, [string, string]> = {
  quick: [
    'M2 2h18v2h2v10h-2v2H9v2H7v2H5v-4H2v-2H0V4h2z',
    'M5 8h3v3H5zm5 0h3v3h-3zm5 0h3v3h-3z',
  ],
  challenging: [
    'M8 0h8v2h3v3h2v8h-2v3h-3v3H8v-3H5v-3H3V5h2V2h3zM9 21h6v2H9z',
    'M7 7h3v3h4V7h3v5h-4v5h-2v-5H7z',
  ],
  discussion: [
    'M6 0h10v4h4v15H6zM2 4h2v17h12v2H2z',
    'M9 6h6v2H9zm0 4h8v2H9zm0 4h6v2H9z',
  ],
  focused: [
    'M4 1h10v2h3v3h2v7h-2v2h2v2h2v2h2v4h-4v-2h-2v-2h-2v-2H4v-2H2v-2H0V5h2V3h2z',
    'M5 5h9v2h1v5h-2v1H5v-2H4V7h1z',
  ],
  extended: [
    'M1 3h8v2h3v1h10v14H1z',
    'M4 9h2v2h2v2H6v2H4v-2h2v-2H4zm6 6h8v2h-8z',
  ],
  team: [
    'M8 0h8v7H8zM11 7h2v3h7v4h-2v-2H6v2H4v-4h7zM1 14h8v8H1zm14 0h8v8h-8z',
    'M10 2h4v2h-4zM3 16h4v2H3zm14 0h4v2h-4z',
  ],
};

export function TaskArt({ id }: { id: string }) {
  const drawing = drawings[id];
  if (!drawing) return null;
  return (
    <svg className="task-art" viewBox="0 0 26 26" aria-hidden="true" shapeRendering="crispEdges">
      <path d={drawing[0]} transform="translate(2 2)" fill="currentColor" opacity=".28" />
      <path d={drawing[0]} fill="currentColor" />
      <path d={drawing[1]} fill="var(--surface-0)" />
    </svg>
  );
}
