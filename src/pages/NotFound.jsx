import { Link } from 'react-router';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { t } from '../i18n/index.js';

export default function NotFound() {
  return (
    <div className="notfound">
      <PracticeSquare size="lg">
        <span className="notfound__glyph" lang="ko">
          ?
        </span>
      </PracticeSquare>
      <h1>{t('This page doesn’t exist')}</h1>
      <p>{t('The link may be old, or the lesson hasn’t been written yet.')}</p>
      <Link to="/" className="btn btn--primary">
        {t('Go to lessons')}
      </Link>
    </div>
  );
}
