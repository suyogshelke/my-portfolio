/**
 * Uiverse-inspired 3D rotating cube + orbital ring loader shown while
 * the portfolio payload loads.
 */
export default function Loader() {
  return (
    <div className="loader" role="status" aria-live="polite" aria-label="Loading portfolio">
      <div className="loader__stage">
        <span className="loader__ring" aria-hidden="true" />
        <span className="loader__ring loader__ring--outer" aria-hidden="true" />
        <div className="loader__cube" aria-hidden="true">
          <span className="loader__face loader__face--front" />
          <span className="loader__face loader__face--back" />
          <span className="loader__face loader__face--right" />
          <span className="loader__face loader__face--left" />
          <span className="loader__face loader__face--top" />
          <span className="loader__face loader__face--bottom" />
        </div>
        <span className="loader__initials mono">SS</span>
      </div>
      <p className="loader__text mono">Initializing 3D workspace</p>
    </div>
  );
}
