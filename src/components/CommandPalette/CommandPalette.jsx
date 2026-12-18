/**
 * CommandPalette — Ctrl K (⌘ K on Mac) opens a searchable list of actions.
 *
 * Built on the native <dialog>, which gives focus trapping, Escape to close and
 * a backdrop for free. Type to filter, ↑/↓ to move, Enter to run.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {() => void} props.onClose
 * @param {{ id: string, label: string, hint?: string, run: () => void }[]} props.commands
 */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import './CommandPalette.css';

export default function CommandPalette({ isOpen, onClose, commands }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((command) => words.every((word) => command.label.toLowerCase().includes(word)));
  }, [commands, query]);

  // Open/close the native dialog to match the prop, remembering where focus was.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    setQuery('');
    setActiveIndex(0);
    dialog.showModal();
    inputRef.current?.focus();

    return () => {
      dialog.close();
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen]);

  function run(command) {
    onClose();
    // Let the dialog close (and focus return) before the command acts.
    requestAnimationFrame(() => command.run());
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((index) => (index + step + filtered.length) % filtered.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const command = filtered[activeIndex];
      if (command) run(command);
    }
  }

  const activeId = filtered[activeIndex] ? `${listId}-${filtered[activeIndex].id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Command palette"
      onCancel={(event) => {
        event.preventDefault(); // we close through state so React stays in charge
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose(); // click on the backdrop
      }}
    >
      <input
        ref={inputRef}
        className="palette__input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={activeId}
        aria-autocomplete="list"
        placeholder="Type a command…"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />
      <ul id={listId} className="palette__list" role="listbox" aria-label="Commands">
        {filtered.map((command, index) => (
          <li
            key={command.id}
            id={`${listId}-${command.id}`}
            role="option"
            aria-selected={index === activeIndex}
            className={`palette__item${index === activeIndex ? ' palette__item--active' : ''}`}
            onPointerMove={() => setActiveIndex(index)}
            onClick={() => run(command)}
          >
            <span>{command.label}</span>
            {command.hint && <span className="palette__hint">{command.hint}</span>}
          </li>
        ))}
        {filtered.length === 0 && <li className="palette__empty">No matching commands</li>}
      </ul>
    </dialog>
  );
}
