import { Link } from 'react-router';
import PracticeSquare from '../components/PracticeSquare.jsx';

export default function NotFound() {
  return (
    <div className="notfound">
      <PracticeSquare size="lg">
        <span className="notfound__glyph" lang="ko">
          ?
        </span>
      </PracticeSquare>
      <h1>This page doesn’t exist</h1>
      <p>The link may be old, or the lesson hasn’t been written yet.</p>
      <Link to="/" className="btn btn--primary">
        Go to lessons
      </Link>
    </div>
  );
}
