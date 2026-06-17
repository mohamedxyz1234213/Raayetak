export default function TrendChart({ data, fields, height = 180 }) {
  if (!data || !data.length) {
    return (
      <div className="chart-empty">
        <p>No data to display</p>
      </div>
    );
  }

  const width = 600;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;

  const allValues = data.flatMap((point) =>
    fields.map((field) => Number(point[field.key]) || 0)
  );
  const minValue = Math.min(...allValues, 0);
  const maxValue = Math.max(...allValues, 1);
  const range = Math.max(maxValue - minValue, 1);

  const xStep = data.length > 1 ? innerWidth / (data.length - 1) : innerWidth;

  function xFor(index) {
    return padding.left + xStep * index;
  }

  function yFor(value) {
    return padding.top + innerHeight - ((Number(value) - minValue) / range) * innerHeight;
  }

  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="trend-chart"
        role="img"
        aria-label="Trends over time"
      >
        <g className="chart-grid">
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = padding.top + innerHeight * tick;
            const value = maxValue - range * tick;
            return (
              <g key={tick}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="2 4"
                />
                <text
                  x={padding.left - 6}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="var(--text-tertiary)"
                >
                  {Math.round(value)}
                </text>
              </g>
            );
          })}
        </g>
        <g className="chart-axis">
          {data.map((point, index) => {
            const x = xFor(index);
            return (
              <text
                key={point.date || index}
                x={x}
                y={height - 8}
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-tertiary)"
              >
                {point.date ? point.date.slice(5) : ""}
              </text>
            );
          })}
        </g>
        {fields.map((field) => {
          const points = data
            .map((point, index) => `${xFor(index)},${yFor(point[field.key])}`)
            .join(" ");
          const lastIndex = data.length - 1;
          return (
            <g key={field.key} className="chart-line">
              <polyline
                fill="none"
                stroke={field.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={points}
              />
              {data.map((point, index) => (
                <circle
                  key={index}
                  cx={xFor(index)}
                  cy={yFor(point[field.key])}
                  r={index === lastIndex ? 4 : 2.5}
                  fill={field.color}
                />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="chart-legend">
        {fields.map((field) => (
          <span key={field.key} className="chart-legend-item">
            <span className="chart-swatch" style={{ background: field.color }} />
            {field.label}
          </span>
        ))}
      </div>
    </div>
  );
}
