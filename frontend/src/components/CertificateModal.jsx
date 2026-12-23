import { useEffect, useId, useRef } from 'react';
import Icon from './Icon';

/**
 * Accessible native <dialog> lightbox modal for inspecting certification and
 * internship completion images at full size, with optional PDF download.
 */
export default function CertificateModal({ item, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any">.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    let pressedOutside = false;
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e) => {
      pressedOutside = outside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    onClose();
  };

  const title = item?.title || item?.name;

  return (
    <dialog
      ref={dialogRef}
      className="cert-modal glass glass--lit"
      closedby="any"
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
    >
      {item && (
        <div className="cert-modal__inner">
          <div className="cert-modal__head">
            <div>
              <h1 id={titleId} className="cert-modal__title">
                {title}
              </h1>
              <p className="cert-modal__meta mono">
                {item.issuer} · {item.date}
                {item.credentialId ? ` · ${item.credentialId}` : ''}
              </p>
            </div>

            <div className="cert-modal__actions">
              {item.pdf && (
                <a
                  className="cert-modal__pdf mono"
                  href={item.pdf}
                  download="Mainflow-Internship-Certificate-131.pdf"
                >
                  <Icon name="download" size={14} />
                  PDF
                </a>
              )}
              <button
                type="button"
                className="cert-modal__close"
                onClick={handleClose}
                aria-label="Close certificate preview"
                autoFocus
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          </div>

          <div className="cert-modal__frame">
            <img
              className="cert-modal__img"
              src={item.image}
              alt={item.imageAlt || title}
              width={item.imageWidth || 1262}
              height={item.imageHeight || 892}
              style={{
                aspectRatio: `${item.imageWidth || 1262} / ${item.imageHeight || 892}`,
              }}
            />
          </div>
        </div>
      )}
    </dialog>
  );
}
