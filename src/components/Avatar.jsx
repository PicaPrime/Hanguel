// The learner's photo in a practice square, or the first letter of their name.
// Decorative: whatever holds it says whose it is.
import { useState } from 'react';
import { firstLetter } from '../lib/photo.js';
import { useAccount } from '../state/AccountContext.jsx';
import { useProfile } from '../state/ProfileContext.jsx';
import { PersonIcon } from './Icons.jsx';

export default function Avatar({ size = 'sm' }) {
  const { user } = useAccount();
  const { name, photo } = useProfile();
  // A Google photo can't be fetched offline, so the letter takes its place.
  const [failed, setFailed] = useState('');
  const letter = firstLetter(name || user?.email || '');
  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {user && photo && photo !== failed ? (
        <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(photo)} />
      ) : user && letter ? (
        letter
      ) : (
        <PersonIcon />
      )}
    </span>
  );
}
