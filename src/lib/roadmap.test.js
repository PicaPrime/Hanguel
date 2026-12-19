import { describe, expect, it } from 'vitest';
import { appAreas, LESSON_STEPS } from '../data/appMap.js';
import { getLesson, lessonItems, LESSONS } from '../data/lessons.js';
import { getRound, READING_ROUNDS } from '../data/reading.js';
import { ROADMAP } from '../data/roadmap.js';
import { roadmapProgress } from './roadmap.js';

const none = { items: {}, reading: {}, visited: {} };
const know = (lessonId) =>
  Object.fromEntries(lessonItems(getLesson(lessonId)).map((i) => [i.id, { box: 3, due: 0, right: 3, wrong: 0, last: 0 }]));
const status = (progress) => Object.fromEntries(roadmapProgress(progress).map((s) => [s.id, s.status]));

describe('roadmap', () => {
  it('has a stage for every lesson, in lesson order', () => {
    expect(ROADMAP.filter((s) => s.lesson).map((s) => s.lesson)).toEqual(LESSONS.map((l) => l.id));
  });

  it('starts a new learner at stage 1', () => {
    expect(status(none)).toEqual({
      'basic-vowels': 'current',
      'compound-vowels': 'todo',
      'basic-consonants': 'todo',
      'real-words': 'todo',
      'double-consonants': 'soon',
      'final-consonants': 'soon',
      'sound-changes': 'soon',
      beyond: 'beyond',
    });
  });

  it('moves on once every letter of a lesson is known, words aside', () => {
    const items = know('1');
    for (const i of lessonItems(getLesson('1'))) if (i.kind === 'word') delete items[i.id];
    const s = status({ ...none, items });
    expect(s['basic-vowels']).toBe('done');
    expect(s['compound-vowels']).toBe('current');
  });

  it('keeps the earliest unfinished stage current when a later one is under way', () => {
    const s = status({ ...none, reading: { 1: { best: 4, total: 4 } }, visited: { '2:learn': true } });
    expect(s['basic-vowels']).toBe('current');
    expect(s['compound-vowels']).toBe('started');
    expect(s['real-words']).toBe('started');
  });

  it('has no current stage once everything taught so far is done', () => {
    const s = status({
      ...none,
      items: Object.assign({}, ...LESSONS.map((l) => know(l.id))),
      reading: Object.fromEntries(READING_ROUNDS.map((r) => [r.id, { best: 1, total: 1 }])),
    });
    expect(Object.values(s)).not.toContain('current');
  });

  it('points at the rounds that teach what it says', () => {
    expect(getRound(12).letters).toEqual(['ㄲ', 'ㄸ', 'ㅃ', 'ㅆ', 'ㅉ']);
    expect(getRound(7).intro.join(' ')).toContain('final consonant');
  });
});

describe('app map', () => {
  it('sends the lesson steps to the lesson in hand and reading to the next round', () => {
    const [lessons, read] = appAreas({ lesson: LESSONS[1], round: READING_ROUNDS[4] });
    expect(lessons.leaves.map((l) => l.to)).toEqual(LESSON_STEPS.map((s) => `/lesson/2/${s.path}`));
    expect(read.leaves[0].to).toBe('/read/5');
  });

  it('still draws when every reading round is done', () => {
    expect(appAreas({ lesson: LESSONS[0], round: null }).find((a) => a.id === 'read').leaves).toEqual([]);
  });
});
