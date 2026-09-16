/**
 * GraphLegend — explains what the square colors mean.
 * Reuses the real .day-cell styles so the legend always matches the graph.
 */
export default function GraphLegend() {
  return (
    <div className="graph-legend" aria-hidden="true">
      <span>Not yet</span>
      <span className="day-cell" />
      <span className="day-cell day-cell--locked" />
      <span>Locked in</span>
    </div>
  );
}
