// What the app keeps, where, who else sees it, and how to remove it. Written from
// what the code does: change it whenever the app starts keeping or sending something new.
import { Link } from 'react-router';
import { t, tx } from '../i18n/index.js';

export default function Privacy() {
  return (
    <div className="settings privacy-page">
      <h1>{t('Privacy')}</h1>
      <p className="lead">
        {t('You can use the whole app without an account. It has no ads, and nothing in it follows what you do.')}
      </p>
      <p className="hint">{t('Last changed on 25 December 2026.')}</p>

      <section className="panel" aria-labelledby="p-device">
        <h2 id="p-device">{t('On this device')}</h2>
        <p>
          {t(
            'Your answers, review schedule, streak and settings are saved in this browser or app. Without an account they stay there. Resetting your progress in Settings, or clearing the browser’s data, removes them.',
          )}
        </p>
      </section>

      <section className="panel" aria-labelledby="p-account">
        <h2 id="p-account">{t('If you sign in')}</h2>
        <p>{t('Signing in with Google stores these in your account, so your progress follows you between devices:')}</p>
        <ul>
          <li>{t('your email address, name and photo link, which Google gives us')}</li>
          <li>{t('the name, goal and photo you add to your profile')}</li>
          <li>{t('your progress and settings')}</li>
        </ul>
        <p>
          {t(
            'They’re kept in a database run by Supabase. Other learners can’t see any of it. Whoever runs this app can open the database to keep it working. We don’t sell your details or use them for advertising.',
          )}
        </p>
      </section>

      <section className="panel" aria-labelledby="p-voice">
        <h2 id="p-voice">{t('Your voice')}</h2>
        <p>
          {t(
            'To check your speaking, your browser or phone turns your voice into text. Chrome and Android usually send it to Google, Edge to Microsoft and Safari to Apple. Recordings you make to compare yourself stay on this device and are never uploaded.',
          )}
        </p>
        <p>
          {tx('You can leave speaking out, or use offline recognition where your browser has it, in <link>Settings</link>.', {
            link: <Link to="/settings#practice" />,
          })}
        </p>
      </section>

      <section className="panel" aria-labelledby="p-others">
        <h2 id="p-others">{t('Other services')}</h2>
        <p>
          {t(
            'The app loads its lettering from Google Fonts, and the website is hosted by Vercel. Like any site you visit, they can see your internet address when your browser asks them for a file.',
          )}
        </p>
      </section>

      <section id="delete" className="panel" aria-labelledby="p-delete">
        <h2 id="p-delete">{t('Deleting your account')}</h2>
        <p>
          {tx(
            'Sign in, open <link>your profile</link> and choose “Delete account…”. Your account, name, goal, photo and progress are deleted straight away, and can’t be brought back. Progress saved on another device stays there until you clear it on that device.',
            { link: <Link to="/profile" /> },
          )}
        </p>
      </section>
    </div>
  );
}
