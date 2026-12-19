// What the app holds and how it fits together: the six steps of every lesson,
// and the areas drawn in the app map on the home page. Names match the top bar.
import { localize, t } from '../i18n/index.js';

/** The steps of a lesson, in order. `does` says what you do there. */
export const LESSON_STEPS = localize([
  { path: 'learn', label: 'Learn', does: 'Read how the letters work' },
  { path: 'letters', label: 'Letters', does: 'Hear each one and say it' },
  { path: 'words', label: 'Words', does: 'Flip through word cards' },
  { path: 'build', label: 'Build a syllable', short: 'Build', does: 'Join letters into blocks' },
  { path: 'drills', label: 'Drills & homework', short: 'Drills', does: 'Get faster, out loud' },
  { path: 'practice', label: 'Practise', does: 'Take a quiz that checks you' },
]);

/**
 * The branches of the map. `lesson` and `round` are where the learner is up to,
 * so links lead to their next stop. A leaf's `mark` is what its square holds: a
 * step number, or the first letter of a group.
 */
export function appAreas({ lesson, round }) {
  return [
    {
      id: 'lessons',
      name: t('Lessons'),
      to: `/lesson/${lesson.id}/learn`,
      task: t('Learn the letters from zero. Every lesson has the same six steps.'),
      ordered: true,
      leaves: LESSON_STEPS.map((s, i) => ({
        id: s.path,
        label: s.label,
        does: s.does,
        mark: i + 1,
        to: `/lesson/${lesson.id}/${s.path}`,
      })),
    },
    {
      id: 'read',
      name: t('Learn to read'),
      to: '/read',
      task: t('Read real words like pizza and taxi, in 12 short rounds.'),
      leaves: round
        ? [
            {
              id: 'round',
              label: t('Round {number}', { number: round.number }),
              mark: round.letters[0],
              ko: true,
              to: `/read/${round.id}`,
            },
          ]
        : [],
    },
    {
      id: 'write',
      name: t('Learn writing'),
      to: '/write',
      task: t('Watch any letter being drawn, then trace it yourself.'),
      leaves: [
        { label: t('Basic vowels'), mark: 'ㅏ' },
        { label: t('Compound vowels'), mark: 'ㅐ' },
        { label: t('Basic consonants'), mark: 'ㄱ' },
        { label: t('Double consonants'), mark: 'ㄲ' },
      ].map((l) => ({ ...l, id: l.mark, ko: true, to: `/write?v=${l.mark}` })),
    },
    {
      id: 'review',
      name: t('Review'),
      to: '/review',
      task: t('Come back each day. It brings back what you’re about to forget.'),
      leaves: [],
    },
    {
      id: 'roadmap',
      name: t('Roadmap'),
      to: '/roadmap',
      task: t('See every stage of Hangeul and how far you’ve come.'),
      leaves: [],
    },
    {
      id: 'settings',
      name: t('Voice & settings'),
      to: '/settings',
      task: t('No sound, no microphone, no Korean keyboard? Fix it here.'),
      leaves: [
        { id: 'voice', label: t('Korean voice'), to: '/settings#voice' },
        { id: 'mic', label: t('Microphone'), to: '/settings#mic' },
        { id: 'typing', label: t('Typing'), to: '/settings#typing' },
      ],
    },
  ];
}
