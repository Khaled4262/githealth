/**
 * PhotosSection — the photos shown in the lion panel, after the lion.
 *
 * Two steps: "Browse photos" picks images and previews them (not saved yet);
 * "Add photos" saves the picked ones. Saved photos can be removed with their ×.
 *
 * @param {{ photos: ReturnType<typeof import('../../hooks/usePhotos.js').usePhotos> }} props
 */
import { useEffect, useRef, useState } from 'react';
import { CloseIcon, FolderIcon, ImageIcon } from '../Icons/Icons.jsx';
import { pluralize } from '../../utils/text.js';

export default function PhotosSection({ photos }) {
  const inputRef = useRef(null);
  const [picked, setPicked] = useState([]); // [{ file, url }] previews, not saved yet
  const [message, setMessage] = useState(null); // { text, isError } | null
  const [isBusy, setIsBusy] = useState(false);

  // Free the preview URLs when they're replaced or the panel closes.
  useEffect(() => () => picked.forEach(({ url }) => URL.revokeObjectURL(url)), [picked]);

  function handleBrowse(event) {
    const files = [...(event.target.files ?? [])].filter((file) => file.type.startsWith('image/'));
    event.target.value = '';
    setMessage(null);
    setPicked(files.map((file) => ({ file, url: URL.createObjectURL(file) })));
  }

  async function handleAdd() {
    setIsBusy(true);
    const { added, failed } = await photos.addFiles(picked.map(({ file }) => file));
    setIsBusy(false);
    setPicked([]);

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
        <ul className="photos__grid" aria-label="Saved photos">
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

      {picked.length > 0 && (
        <ul className="photos__grid photos__grid--picked" aria-label="Picked, not added yet">
          {picked.map(({ file, url }) => (
            <li key={url} className="photos__item">
              <img src={url} alt={file.name} className="photos__thumb" />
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
        onChange={handleBrowse}
      />
      <button
        type="button"
        className="button settings-menu__action"
        onClick={() => inputRef.current?.click()}
      >
        <FolderIcon />
        Browse photos
      </button>
      <button
        type="button"
        className="button settings-menu__action"
        disabled={picked.length === 0 || isBusy}
        onClick={handleAdd}
      >
        <ImageIcon />
        {isBusy ? 'Adding…' : picked.length > 0 ? `Add ${pluralize(picked.length, 'photo')}` : 'Add photos'}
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
