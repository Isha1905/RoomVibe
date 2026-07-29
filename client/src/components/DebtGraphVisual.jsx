/**
 * Renders an actual node-edge graph (SVG) comparing raw pairwise debts
 * against the simplified settlement plan, side by side — circles for
 * people, arrows for who-owes-whom. This is the visual proof of the
 * debt-simplification algorithm's effect.
 *
 * @param {Array<{from, to, amount}>} rawDebts   - from/to are people's display names
 * @param {Array<{from, to, amount}>} simplifiedDebts
 * @param {Array<string>} people - all unique person names involved, used to lay out nodes
 */
function DebtGraphVisual({ rawDebts, simplifiedDebts, people }) {
  if (!people || people.length === 0) {
    return (
      <p className="text-sm text-center py-8" style={{ color: "var(--text-secondary)" }}>
        Add some expenses to see the debt graph.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <GraphPanel
        title={`Before · ${rawDebts.length} debts`}
        edges={rawDebts}
        people={people}
        edgeColor="var(--accent-pink)"
        nodeColor="var(--color-candy-pink)"
      />
      <GraphPanel
        title={`After · ${simplifiedDebts.length} transactions`}
        edges={simplifiedDebts}
        people={people}
        edgeColor="var(--accent-lavender)"
        nodeColor="var(--color-candy-lavender)"
      />
    </div>
  );
}

function GraphPanel({ title, edges, people, edgeColor, nodeColor }) {
  const width = 360;
  const height = 320;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 50;

  // Arrange people evenly around a circle
  const positions = {};
  people.forEach((name, i) => {
    const angle = (2 * Math.PI * i) / people.length - Math.PI / 2;
    positions[name] = {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  });

  const markerId = `arrow-${title.replace(/\W/g, "")}`;

  return (
    <div
      className="p-4 rounded-2xl"
      style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
    >
      <h4 className="font-display text-sm font-medium mb-2 text-center" style={{ color: "var(--text-primary)" }}>
        {title}
      </h4>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ maxHeight: "320px" }}>
        <defs>
          <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 Z" fill={edgeColor} />
          </marker>
        </defs>

        {edges.map((edge, i) => {
          const from = positions[edge.from];
          const to = positions[edge.to];
          if (!from || !to) return null;

          // Pull the line endpoint back from the node center so the arrowhead
          // doesn't render underneath the circle
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const nodeR = 22;
          const x1 = from.x + (dx / dist) * nodeR;
          const y1 = from.y + (dy / dist) * nodeR;
          const x2 = to.x - (dx / dist) * (nodeR + 6);
          const y2 = to.y - (dy / dist) * (nodeR + 6);
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;

          return (
            <g key={i}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={edgeColor}
                strokeWidth="1.5"
                markerEnd={`url(#${markerId})`}
                opacity="0.85"
              />
              <rect
                x={midX - 16}
                y={midY - 8}
                width="32"
                height="14"
                rx="4"
                fill="var(--bg-card)"
              />
              <text
                x={midX}
                y={midY + 2}
                textAnchor="middle"
                fontSize="9"
                fill={edgeColor}
                fontWeight="600"
              >
                ₹{Math.round(edge.amount)}
              </text>
            </g>
          );
        })}

        {people.map((name) => {
          const pos = positions[name];
          const initials = name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          return (
            <g key={name}>
              <circle cx={pos.x} cy={pos.y} r="22" fill={nodeColor} stroke="var(--bg-card)" strokeWidth="2" />
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--color-candy-text)"
              >
                {initials}
              </text>
              <text
                x={pos.x}
                y={pos.y + 36}
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-secondary)"
              >
                {name.split(" ")[0]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default DebtGraphVisual;
