/**
 * PhotosSection — up to 3 of your own photos, shown in the photo widget after
 * the lion, and a switch for whether the widget turns through them by itself.
 *
 * "Add photos" opens the file picker and saves what you pick straight away
 * (only as many as still fit). Saved photos can be removed with their ×.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../../hooks/usePhotos.js').usePhotos>} props.photos
 * @param {boolean} props.autoplay
 * @param {(autoplay: boolean) => void} props.onChangeAutoplay
 */
import { useRef, useState } from 'react';
import SegmentedControl from '../SegmentedControl/SegmentedControl.jsx';
import { CloseIcon, ImageIcon } from '../Icons/Icons.jsx';
import { MAX_PHOTOS } from '../../utils/photos.js';
import { pluralize } from '../../utils/text.js';

function describeResult({ added, failed, overLimit }) {
  const parts = [`Added ${pluralize(added, 'photo')}.`];
  if (failed > 0)
    parts.push(`${pluralize(failed, 'file')} couldn't be added (not an image, or storage is full).`);
  if (overLimit > 0) parts.push(`${pluralize(overLimit, 'photo')} left out: the limit is ${MAX_PHOTOS}.`);
  return { text: parts.join(' '), isError: failed > 0 || overLimit > 0 };
}

const AUTOPLAY_OPTIONS = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];

export default function PhotosSection({ photos, autoplay, onChangeAutoplay }) {
  const inputRef = useRef(null);
  const [message, setMessage] = useState(null); // { text, isError } | null
  const [isBusy, setIsBusy] = useState(false);

  const count = photos.photos.length;
  const isFull = count >= MAX_PHOTOS;

  async function handlePick(event) {
    const files = [...(event.target.files ?? [])];
    event.target.value = ''; // let the same file be picked again later
    if (files.length === 0) return;

    setIsBusy(true);
    setMessage(describeResult(await photos.addFiles(files)));
    setIsBusy(false);
  }

  return (
    <section className="settings-menu__section">
      <div className="settings-menu__row">
        <h3 className="settings-menu__label">Photos</h3>
        <span className="settings-menu__field-label">
          {count} of {MAX_PHOTOS}
        </span>
      </div>

      {count > 0 && (
        <ul className="photos__grid" aria-label="Saved photos">
          {photos.photos.map((photo, index) => (
            <li key={photo.id} className="photos__item">
              <img src={photo.src} alt={`Your photo ${index + 1}`} className="photos__thumb" />
              <button
                type="button"
                className="photos__remove"
                aria-label={`Remove photo ${index + 1}`}
                title="Remove"
                onClick={() => {
                  photos.removePhoto(photo.id);
                  setMessage(null);
                }}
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
        onChange={handlePick}
      />
      <button
        type="button"
        className="button settings-menu__action"
        disabled={isFull || isBusy}
        onClick={() => inputRef.current?.click()}
      >
        <ImageIcon />
        {isBusy ? 'Adding…' : isFull ? `Photo limit reached (${MAX_PHOTOS})` : 'Add photos'}
      </button>
      <div className="settings-menu__row">
        <span className="settings-menu__field-label">Change photos automatically</span>
        <SegmentedControl
          label="Change photos automatically"
          options={AUTOPLAY_OPTIONS}
          value={autoplay ? 'on' : 'off'}
          onChange={(value) => onChangeAutoplay(value === 'on')}
        />
      </div>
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
