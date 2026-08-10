import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLiveQuery } from 'dexie-react-hooks';
import { ScreenHeader, Pill, PrimaryButton, SliderRow } from '../components/ui';
import { RippleIntensitySelector } from '../components/RippleIntensitySelector';
import { BelievabilitySlider } from '../components/BelievabilitySlider';
import { useThemes, useFeelings } from '../hooks/useData';
import { db, uid, getStreakState, setStreakState } from '../lib/db';
import { getCurrentWeekKey } from '../lib/weeks';
import { suggestTheme } from '../lib/themeSuggestion';
import { DEFAULT_LOCATIONS, FREQUENCY_OPTIONS } from '../lib/types';
import { getNewlyUnlockedBadges } from '../lib/badges';
import type { Badge } from '../lib/badges';

export function LogThoughtScreen({
  onClose,
  onBadgeUnlocked,
  editThoughtId,
}: {
  onClose: () => void;
  onBadgeUnlocked: (badge: Badge) => void;
  editThoughtId?: string;
}) {
  const themes = useThemes();
  const feelings = useFeelings();
  const editingThought = useLiveQuery(
    () => (editThoughtId ? db.thoughts.get(editThoughtId) : undefined),
    [editThoughtId]
  );
  const loadedEditId = useRef<string | null>(null);

  const [text, setText] = useState('');
  const [intensity, setIntensity] = useState(0);
  const [selectedFeelings, setSelectedFeelings] = useState<string[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [suggestedThemeId, setSuggestedThemeId] = useState<string | null>(null);
  const [location, setLocation] = useState<string>('Home');
  const [customLocation, setCustomLocation] = useState('');
  const [showCustomLocation, setShowCustomLocation] = useState(false);
  const [stress, setStress] = useState(3);
  const [tiredness, setTiredness] = useState(3);
  const [hunger, setHunger] = useState(3);
  const [believability, setBelievability] = useState(3);
  const [frequency, setFrequency] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showContext, setShowContext] = useState(false);
  const [newFeelingInput, setNewFeelingInput] = useState('');
  const [showFeelingInput, setShowFeelingInput] = useState(false);
  const [newThemeInput, setNewThemeInput] = useState('');
  const [showThemeInput, setShowThemeInput] = useState(false);
  const [secondaryThoughts, setSecondaryThoughts] = useState<string[]>([]);
  const [newSecondaryInput, setNewSecondaryInput] = useState('');
  const [showSecondaryInput, setShowSecondaryInput] = useState(false);
  const [saving, setSaving] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!editThoughtId) textareaRef.current?.focus();
  }, [editThoughtId]);

  // Pre-fill the form once the thought being edited has loaded (only once, so the
  // user's in-progress edits aren't clobbered by later live-query re-renders).
  useEffect(() => {
    if (!editingThought || loadedEditId.current === editingThought.id) return;
    loadedEditId.current = editingThought.id;
    setText(editingThought.text);
    setIntensity(editingThought.intensity);
    setSelectedFeelings(editingThought.feelingIds);
    setSelectedThemes(editingThought.themeIds);
    setSecondaryThoughts(editingThought.secondaryThoughts ?? []);
    const isDefaultLocation = (DEFAULT_LOCATIONS as string[]).includes(editingThought.location);
    setLocation(isDefaultLocation ? editingThought.location : 'Home');
    setShowCustomLocation(!isDefaultLocation);
    setCustomLocation(isDefaultLocation ? '' : editingThought.location);
    setStress(editingThought.stress);
    setTiredness(editingThought.tiredness);
    setHunger(editingThought.hunger);
    setBelievability(editingThought.believability ?? 3);
    setFrequency(editingThought.frequency ?? '');
    setNotes(editingThought.notes ?? '');
    const hasContext =
      !isDefaultLocation ||
      editingThought.location !== 'Home' ||
      editingThought.stress !== 3 ||
      editingThought.tiredness !== 3 ||
      editingThought.hunger !== 3 ||
      editingThought.believability !== undefined ||
      !!editingThought.frequency ||
      !!editingThought.notes;
    if (hasContext) setShowContext(true);
  }, [editingThought]);

  // Live theme suggestion as the user types (debounced lightly via effect)
  useEffect(() => {
    if (text.trim().length < 6 || themes.length === 0) {
      setSuggestedThemeId(null);
      return;
    }
    const t = setTimeout(() => {
      const suggestion = suggestTheme(text, themes);
      if (suggestion && !selectedThemes.includes(suggestion.id)) {
        setSuggestedThemeId(suggestion.id);
      } else {
        setSuggestedThemeId(null);
      }
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, themes.length]);

  function toggleFeeling(id: string) {
    setSelectedFeelings((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  }

  function toggleTheme(id: string) {
    setSelectedThemes((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
    setSuggestedThemeId(null);
  }

  async function addCustomFeeling() {
    const label = newFeelingInput.trim();
    if (!label) return;
    const id = uid();
    await db.feelings.add({ id, label, isCustom: true });
    setSelectedFeelings((prev) => [...prev, id]);
    setNewFeelingInput('');
    setShowFeelingInput(false);
  }

  function addSecondaryThought() {
    const text = newSecondaryInput.trim();
    if (text) {
      setSecondaryThoughts((prev) => [...prev, text]);
    }
    setNewSecondaryInput('');
  }

  function closeSecondaryInput() {
    addSecondaryThought();
    setShowSecondaryInput(false);
  }

  function removeSecondaryThought(index: number) {
    setSecondaryThoughts((prev) => prev.filter((_, i) => i !== index));
  }

  async function addCustomTheme() {
    const label = newThemeInput.trim();
    if (!label) return;
    const id = uid();
    await db.themes.add({ id, label, isCustom: true, createdAt: Date.now() });
    setSelectedThemes((prev) => [...prev, id]);
    setNewThemeInput('');
    setShowThemeInput(false);
  }

  function acceptSuggestion() {
    if (suggestedThemeId) {
      setSelectedThemes((prev) => [...prev, suggestedThemeId]);
      setSuggestedThemeId(null);
    }
  }

  const suggestedTheme = themes.find((t) => t.id === suggestedThemeId);

  async function handleSave() {
    if (!text.trim() || intensity === 0 || saving) return;
    setSaving(true);

    const finalLocation = showCustomLocation && customLocation.trim() ? customLocation.trim() : location;

    if (editThoughtId) {
      await db.thoughts.update(editThoughtId, {
        text: text.trim(),
        secondaryThoughts: secondaryThoughts.length > 0 ? secondaryThoughts : undefined,
        intensity,
        feelingIds: selectedFeelings,
        themeIds: selectedThemes,
        location: finalLocation,
        stress,
        tiredness,
        hunger,
        believability,
        frequency: frequency || undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
      return;
    }

    await db.thoughts.add({
      id: uid(),
      text: text.trim(),
      secondaryThoughts: secondaryThoughts.length > 0 ? secondaryThoughts : undefined,
      intensity,
      feelingIds: selectedFeelings,
      themeIds: selectedThemes,
      location: finalLocation,
      stress,
      tiredness,
      hunger,
      believability,
      frequency: frequency || undefined,
      notes: notes.trim() || undefined,
      createdAt: Date.now(),
      weekKey: getCurrentWeekKey(),
    });

    const streak = await getStreakState();
    const newTotal = streak.totalThoughtsLogged + 1;
    await setStreakState({ ...streak, totalThoughtsLogged: newTotal });

    const newBadges = getNewlyUnlockedBadges(
      { ...streak, totalThoughtsLogged: newTotal },
      streak.unlockedBadgeIds
    );
    if (newBadges.length > 0) {
      const updated = await getStreakState();
      await setStreakState({ ...updated, unlockedBadgeIds: [...updated.unlockedBadgeIds, ...newBadges.map((b) => b.id)] });
      onBadgeUnlocked(newBadges[0]);
    }

    onClose();
  }

  const canSave = text.trim().length > 0 && intensity > 0;

  return (
    <div className="log-screen">
      <ScreenHeader title={editThoughtId ? 'Edit thought' : "What's on your mind?"} onBack={onClose} />

      <div className="log-body">
        <textarea
          ref={textareaRef}
          className="log-textarea"
          placeholder="Write the thought exactly as it came to you..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
        />

        <div className="secondary-chain">
          {secondaryThoughts.map((s, i) => (
            <div key={i} className="secondary-chain-item">
              <span className="secondary-chain-connector">↳</span>
              <span className="secondary-chain-text">{s}</span>
              <button
                type="button"
                className="secondary-chain-remove"
                aria-label="Remove this thought"
                onClick={() => removeSecondaryThought(i)}
              >
                ×
              </button>
            </div>
          ))}
          {showSecondaryInput ? (
            <div className="secondary-chain-item">
              <span className="secondary-chain-connector">↳</span>
              <input
                autoFocus
                className="secondary-chain-input"
                placeholder="And then I thought..."
                value={newSecondaryInput}
                onChange={(e) => setNewSecondaryInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addSecondaryThought()}
                onBlur={closeSecondaryInput}
              />
            </div>
          ) : (
            <button type="button" className="secondary-chain-add" onClick={() => setShowSecondaryInput(true)}>
              + Add a thought that followed
            </button>
          )}
        </div>

        <section className="log-section">
          <RippleIntensitySelector value={intensity} onChange={setIntensity} />
        </section>

        <section className="log-section">
          <h2 className="log-section-title">How does it feel?</h2>
          <div className="pill-wrap">
            {feelings.map((f) => (
              <Pill key={f.id} label={f.label} selected={selectedFeelings.includes(f.id)} onClick={() => toggleFeeling(f.id)} />
            ))}
            {showFeelingInput ? (
              <input
                autoFocus
                className="inline-add-input"
                placeholder="Custom feeling..."
                value={newFeelingInput}
                onChange={(e) => setNewFeelingInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomFeeling()}
                onBlur={addCustomFeeling}
              />
            ) : (
              <button className="pill-add-btn" onClick={() => setShowFeelingInput(true)}>
                + Custom
              </button>
            )}
          </div>
        </section>

        <section className="log-section">
          <h2 className="log-section-title">Theme</h2>
          <AnimatePresence>
            {suggestedTheme && (
              <motion.button
                className="suggestion-chip"
                onClick={acceptSuggestion}
                initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                animate={{ opacity: 1, height: 'auto', marginBottom: 10 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              >
                <span className="suggestion-dot" /> Suggested: <strong>{suggestedTheme.label}</strong> · tap to add
              </motion.button>
            )}
          </AnimatePresence>
          <div className="pill-wrap">
            {themes.map((t) => (
              <Pill key={t.id} label={t.label} tone="clay" selected={selectedThemes.includes(t.id)} onClick={() => toggleTheme(t.id)} />
            ))}
            {showThemeInput ? (
              <input
                autoFocus
                className="inline-add-input"
                placeholder="Custom theme..."
                value={newThemeInput}
                onChange={(e) => setNewThemeInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCustomTheme()}
                onBlur={addCustomTheme}
              />
            ) : (
              <button className="pill-add-btn" onClick={() => setShowThemeInput(true)}>
                + Custom
              </button>
            )}
          </div>
        </section>

        <button className="context-toggle" onClick={() => setShowContext((s) => !s)}>
          <span>{showContext ? '− Hide context' : '+ Add context (where, how often, how true it feels...)'}</span>
        </button>

        <AnimatePresence>
          {showContext && (
            <motion.section
              className="log-section context-section"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <h2 className="log-section-title">Where am I?</h2>
              <div className="pill-wrap">
                {DEFAULT_LOCATIONS.map((loc) => (
                  <Pill
                    key={loc}
                    label={loc}
                    tone="sage"
                    selected={!showCustomLocation && location === loc}
                    onClick={() => {
                      setLocation(loc);
                      setShowCustomLocation(false);
                    }}
                  />
                ))}
                <Pill label="Custom" tone="sage" selected={showCustomLocation} onClick={() => setShowCustomLocation(true)} />
              </div>
              {showCustomLocation && (
                <input
                  className="inline-add-input"
                  placeholder="Where are you?"
                  value={customLocation}
                  onChange={(e) => setCustomLocation(e.target.value)}
                  style={{ marginTop: 8 }}
                />
              )}

              <h2 className="log-section-title context-subheading">How often is this coming up?</h2>
              <div className="pill-wrap">
                {FREQUENCY_OPTIONS.map((f) => (
                  <Pill key={f} label={f} tone="sage" selected={frequency === f} onClick={() => setFrequency(f === frequency ? '' : f)} />
                ))}
              </div>

              <h2 className="log-section-title context-subheading">How true does this feel?</h2>
              <BelievabilitySlider value={believability} onChange={setBelievability} />

              <div className="slider-stack">
                <SliderRow label="Stress level" value={stress} onChange={setStress} />
                <SliderRow label="Physical tiredness" value={tiredness} onChange={setTiredness} />
                <SliderRow label="Hunger" value={hunger} onChange={setHunger} />
              </div>

              <textarea
                className="log-notes"
                placeholder="Optional notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      <div className="log-footer">
        <PrimaryButton onClick={handleSave} disabled={!canSave}>
          {saving ? 'Saving...' : editThoughtId ? 'Save changes' : 'Save thought'}
        </PrimaryButton>
      </div>
    </div>
  );
}
