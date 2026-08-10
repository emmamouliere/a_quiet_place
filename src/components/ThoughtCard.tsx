import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { db } from '../lib/db';
import type { Thought } from '../lib/types';

function labelFor(ids: string[], pool: { id: string; label: string }[]) {
  return ids.map((id) => pool.find((p) => p.id === id)?.label).filter(Boolean) as string[];
}

export function ThoughtCard({
  thought,
  themes,
  feelings,
  onEdit,
}: {
  thought: Thought;
  themes: { id: string; label: string }[];
  feelings: { id: string; label: string }[];
  onEdit: (thoughtId: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [menuOpen]);

  async function handleDelete() {
    await db.thoughts.delete(thought.id);
  }

  return (
    <div className="ui-card thought-detail-card">
      <div className="thought-detail-top">
        <span className="thought-detail-time">{format(new Date(thought.createdAt), 'EEE d MMM, h:mm a')}</span>
        <div className="thought-detail-top-right" ref={menuRef}>
          <span className="thought-detail-intensity" data-level={thought.intensity}>
            {'●'.repeat(thought.intensity)}{'○'.repeat(5 - thought.intensity)}
          </span>
          <button
            type="button"
            className="thought-menu-btn"
            aria-label="Thought options"
            onClick={() => {
              setMenuOpen((v) => !v);
              setConfirmingDelete(false);
            }}
          >
            ⋯
          </button>
          {menuOpen && (
            <div className="thought-menu">
              {confirmingDelete ? (
                <>
                  <span className="thought-menu-confirm-text">Delete this thought?</span>
                  <button type="button" className="thought-menu-item thought-menu-danger" onClick={handleDelete}>
                    Yes, delete
                  </button>
                  <button type="button" className="thought-menu-item" onClick={() => setConfirmingDelete(false)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="thought-menu-item"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(thought.id);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="thought-menu-item thought-menu-danger"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <p className="thought-detail-text">{thought.text}</p>
      {thought.secondaryThoughts && thought.secondaryThoughts.length > 0 && (
        <div className="thought-detail-chain">
          {thought.secondaryThoughts.map((s, i) => (
            <div key={i} className="thought-detail-chain-item">
              <span className="secondary-chain-connector">↳</span>
              <span>{s}</span>
            </div>
          ))}
        </div>
      )}
      <div className="thought-detail-tags">
        {labelFor(thought.themeIds, themes).map((label) => (
          <span key={label} className="tag tag-theme">{label}</span>
        ))}
        {labelFor(thought.feelingIds, feelings).map((label) => (
          <span key={label} className="tag tag-feeling">{label}</span>
        ))}
        <span className="tag tag-location">{thought.location}</span>
        {thought.frequency && <span className="tag tag-meta">{thought.frequency}</span>}
        {thought.believability !== undefined && (
          <span className="tag tag-meta">Belief {thought.believability}/5</span>
        )}
      </div>
    </div>
  );
}
