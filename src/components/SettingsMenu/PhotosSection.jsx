/**
 * PhotosSection — the photos shown in the lion panel, after the lion itself.
 * Add several at once; remove one with its × button.
 *
 * @param {{ photos: ReturnType<typeof import('../../hooks/usePhotos.js').usePhotos> }} props
 */
import { useRef, useState } from 'react';
import { CloseIcon, ImageIcon } from '../Icons/Icons.jsx';
import { pluralize } from '../../utils/text.js';

export default function PhotosSection({ photos }) {
  const inputRef = useRef(null);
  const [message, setMessage] = useState(null); // { text, isError } | null
  const [isBusy, setIsBusy] = useState(false);

  async function handleFiles(event) {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    if (files.length === 0) return;

    setIsBusy(true);
    const { added, failed } = await photos.addFiles(files);
    setIsBusy(false);

    if (failed === 0) {
      setMessage({ text: `Added ${pluralize(added, 'photo')}.`, isError: false });
    } else {
      setMessage({
        text: `Added ${pluralize(added, 'photo')}. ${pluralize(failed, 'file')} couldn't be added (not an image, or storage is full).`,
        isError: true,
      });
    }
  }

  return (
    <section className="settings-menu__section">
      <h3 className="settings-menu__label">Photos</h3>
      <p className="settings-menu__description">Shown in the lion panel, after the lion.</p>

      {photos.photos.length > 0 && (
        <ul className="photos__grid">
          {photos.photos.map((photo, index) => (
            <li key={photo.id} className="photos__item">
              <img src={photo.src} alt={`Your photo ${index + 1}`} className="photos__thumb" />
              <button
                type="button"
                className="photos__remove"
                aria-label={`Remove photo ${index + 1}`}
                title="Remove"
                onClick={() => photos.removePhoto(photo.id)}
              >
                <CloseIcon width={14} height={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFiles}
      />
      <button
        type="button"
        className="button settings-menu__action"
        disabled={isBusy}
        onClick={() => inputRef.current?.click()}
      >
        <ImageIcon />
        {isBusy ? 'Adding…' : 'Add photos'}
      </button>
      {message && (
        <p
          className={`settings-menu__status${message.isError ? ' settings-menu__status--error' : ''}`}
          role={message.isError ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}
    </section>
  );
}
