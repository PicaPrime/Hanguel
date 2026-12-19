import { currentLanguage, LANGUAGES, setLanguage, t } from '../i18n/index.js';

/** English or Bangla, for the whole app. Progress is kept: only the words around the Korean change. */
export default function LanguageSwitch() {
  return (
    <div className="segmented segmented--small lang-switch" role="group" aria-label={t('Language')}>
      {LANGUAGES.map(({ id, name, short }) => (
        <button
          key={id}
          type="button"
          lang={id}
          className={id === currentLanguage() ? 'is-on' : ''}
          aria-pressed={id === currentLanguage()}
          aria-label={name}
          title={name}
          onClick={() => setLanguage(id)}
        >
          {short}
        </button>
      ))}
    </div>
  );
}
