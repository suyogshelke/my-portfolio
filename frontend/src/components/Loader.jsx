/**
 * Shown for the moment between mount and the API responding. Mirrors the
 * hero's shape so the swap to real content doesn't shift the layout.
 */
export default function Loader() {
  return (
    <div className="loader" role="status" aria-live="polite">
      <div className="loader__mark">
        <span className="loader__ring" />
        <span className="loader__initials mono">SS</span>
      </div>
      <p className="loader__text mono">Loading content…</p>
    </div>
  );
}
