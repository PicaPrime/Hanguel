// Answer box for Hangul. Three ways in:
//  1. the on-screen keyboard,
//  2. an English keyboard, with keys mapped to the Korean layout (r → ㄱ, k → ㅏ),
//  3. a real Korean keyboard/IME, with composition handled so Enter doesn't fire early.
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { t } from '../i18n/index.js';
import { backspaceKey, typeKey } from '../lib/hangul.js';
import { useProgress } from '../state/ProgressContext.jsx';
import HangulKeyboard, { QWERTY_TO_JAMO } from './HangulKeyboard.jsx';
import { KeyboardIcon } from './Icons.jsx';

const HangulInput = forwardRef(function HangulInput(
  { value, onChange, onSubmit, disabled, highlight, label = t('Your answer in Hangeul'), id = 'hangul-answer' },
  ref,
) {
  const { settings, updateSettings } = useProgress();
  const inputRef = useRef(null);
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus({ preventScroll: true }) }));

  const set = (next) => {
    onChange(next);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) el.setSelectionRange(next.length, next.length);
    });
  };

  const toJamo = (ch) => QWERTY_TO_JAMO[ch] ?? QWERTY_TO_JAMO[ch.toLowerCase()];

  // English letters added at the end become Korean keys (d → ㅇ, k → ㅏ). Done on
  // change rather than keydown so it also works for keyboards that don't send key events.
  const handleChange = (raw) => {
    // Hangeul answers never contain digits; a number key meant for a choice must not land here.
    const next = raw.replace(/[0-9]/g, '');
    if (next === value) return;
    if (settings.qwertyMap && next.startsWith(value)) {
      const added = next.slice(value.length);
      if (added && /^[A-Za-z ]+$/.test(added)) {
        set([...added].reduce((text, ch) => (toJamo(ch) ? typeKey(text, toJamo(ch)) : text + ch), value));
        return;
      }
    }
    onChange(next);
  };

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // a Korean IME is composing
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit?.();
      return;
    }
    // Backspace removes one letter, not the whole block, like a Korean keyboard.
    const atEnd = e.currentTarget.selectionStart === value.length && e.currentTarget.selectionEnd === value.length;
    if (settings.qwertyMap && e.key === 'Backspace' && atEnd && value && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      set(backspaceKey(value));
    }
  };

  return (
    <div className="hinput">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className="hinput__row">
        <input
          id={id}
          ref={inputRef}
          className="hinput__field"
          lang="ko"
          value={value}
          disabled={disabled}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          inputMode={settings.onScreenKeys ? 'none' : 'text'}
          placeholder="한글"
        />
        <button
          type="button"
          className={`icon-btn${settings.onScreenKeys ? ' is-on' : ''}`}
          onClick={() => updateSettings({ onScreenKeys: !settings.onScreenKeys })}
          aria-pressed={settings.onScreenKeys}
          aria-label={t('Show the on-screen Korean keyboard')}
          title={t('On-screen Korean keyboard')}
        >
          <KeyboardIcon />
        </button>
      </div>
      <p className="hinput__hint">
        {settings.qwertyMap
          ? t('Typing on an English keyboard? Keys follow the Korean layout: d = ㅇ, k = ㅏ, l = ㅣ.')
          : t('Type with your Korean keyboard, or use the keys below.')}{' '}
        <button type="button" className="link-btn" onClick={() => updateSettings({ qwertyMap: !settings.qwertyMap })}>
          {settings.qwertyMap ? t('I have a Korean keyboard') : t('Map my English keys')}
        </button>
      </p>
      {settings.onScreenKeys && !disabled && (
        <HangulKeyboard
          highlight={highlight}
          onKey={(j) => set(typeKey(value, j))}
          onBackspace={() => set(backspaceKey(value))}
          onSpace={() => set(`${value} `)}
        />
      )}
    </div>
  );
});

export default HangulInput;
