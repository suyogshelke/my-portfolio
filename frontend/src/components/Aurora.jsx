/**
 * Three slow-drifting blurred blobs behind the page. Purely decorative,
 * fixed so it never adds scroll height. CSS drives the drift; this
 * component just places the layers.
 */
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="aurora__blob aurora__blob--mint" />
      <span className="aurora__blob aurora__blob--cyan" />
      <span className="aurora__blob aurora__blob--violet" />
      <span className="aurora__grid" />
    </div>
  );
}
