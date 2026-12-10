/**
 * Multi-layer translucent aurora blobs and a 3D perspective horizon grid
 * behind the viewport. Purely decorative and fixed so scroll height stays untouched.
 */
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="aurora__blob aurora__blob--mint" />
      <span className="aurora__blob aurora__blob--cyan" />
      <span className="aurora__blob aurora__blob--violet" />
      <span className="aurora__blob aurora__blob--magenta" />
      <span className="aurora__grid" />
      <span className="aurora__horizon" />
    </div>
  );
}
