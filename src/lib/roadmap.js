// How far along the roadmap a learner is, worked out from their saved progress.
import { getLesson, isLetterItem, lessonItems } from '../data/lessons.js';
import { READING_ROUNDS } from '../data/reading.js';
import { ROADMAP } from '../data/roadmap.js';
import { stage as itemStage } from './srs.js';

// How far along a stage is, counted in `unit`s: vowel, consonant, final or round.
function measure(stage, { items, reading, visited }) {
  if (stage.lesson) {
    const lesson = getLesson(stage.lesson);
    const letters = lessonItems(lesson).filter(isLetterItem);
    const known = letters.filter((i) => itemStage(items[i.id]) === 'known').length;
    const opened = Object.keys(visited).some((k) => k.startsWith(`${lesson.id}:`));
    return {
      done: known,
      total: letters.length,
      unit: lesson.letterKind,
      started: opened || letters.some((i) => itemStage(items[i.id]) !== 'new'),
    };
  }
  if (stage.rounds) {
    const done = READING_ROUNDS.filter((r) => reading[r.id]).length;
    return { done, total: READING_ROUNDS.length, unit: 'round', started: done > 0 };
  }
  return null;
}

/**
 * Every stage with its `count` and `status`: 'done', 'current' (the first one
 * still to finish), 'started', 'todo', 'soon' or 'beyond'.
 */
export function roadmapProgress(progress) {
  const stages = ROADMAP.map((s) => ({ ...s, count: measure(s, progress) }));
  const current = stages.find((s) => s.count && s.count.done < s.count.total);
  return stages.map((s) => {
    if (!s.count) return { ...s, status: s.beyond ? 'beyond' : 'soon' };
    if (s.count.done === s.count.total) return { ...s, status: 'done' };
    if (s === current) return { ...s, status: 'current' };
    return { ...s, status: s.count.started ? 'started' : 'todo' };
  });
}
