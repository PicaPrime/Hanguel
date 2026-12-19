// Put a first letter and a vowel together, and split any Korean you type into its parts.
// Vowel lessons build ㅇ + vowel; consonant lessons build consonant + vowel and add a
// build-and-write worksheet (blocks, then whole words) and a word-matching exercise.
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import HangulInput from '../components/HangulInput.jsx';
import PracticeSquare from '../components/PracticeSquare.jsx';
import { Say, SayButton } from '../components/SayButton.jsx';
import StrokeOrder from '../components/StrokeOrder.jsx';
import { BASIC_CONSONANTS, BASIC_VOWELS, CHART_VOWELS } from '../data/lessons.js';
import { compose, decompose, isJamo, romanize, vowelOrientation, withIeung } from '../lib/hangul.js';
import { explainDifference, normalizeHangul } from '../lib/match.js';

const RULE = {
  vertical: 'Vertical vowel, so ㅇ sits on the left.',
  horizontal: 'Horizontal vowel, so ㅇ sits on top.',
  mixed: 'This vowel has a horizontal stroke, so ㅇ sits directly above it.',
};

const GROUP_TITLES = {
  vertical: 'Vertical vowels: ㅇ on the left',
  horizontal: 'Horizontal vowels: ㅇ on top',
  mixed: 'Mixed vowels: ㅇ above the horizontal stroke',
};

function Keys({ label, list, value, onPick }) {
  return (
    <div className="vowel-keys" role="group" aria-label={label}>
      {list.map((x) => (
        <button
          key={x}
          type="button"
          className={x === value ? 'is-on' : ''}
          aria-pressed={x === value}
          onClick={() => onPick(x)}
          lang="ko"
        >
          {x}
        </button>
      ))}
    </div>
  );
}

function FoundIn({ items, syllable }) {
  const usedIn = items.filter((i) => i.kind === 'word' && i.hangul.includes(syllable));
  return (
    <p className="build__used">
      {usedIn.length ? (
        <>
          Found in:{' '}
          {usedIn.map((w, i) => (
            <span key={w.id}>
              {i > 0 && ', '}
              <Say text={w.hangul} /> ({w.meaning})
            </span>
          ))}
        </>
      ) : (
        'No word in this lesson uses it yet.'
      )}
    </p>
  );
}

function VowelBuilder({ lesson, items }) {
  const [vowel, setVowel] = useState(lesson.letters[0].char);
  const syllable = withIeung(vowel);
  const v = lesson.letters.find((x) => x.char === vowel);
  const groups = ['vertical', 'horizontal', 'mixed']
    .map((g) => ({ g, list: lesson.letters.filter((x) => vowelOrientation(x.char) === g).map((x) => x.char) }))
    .filter((x) => x.list.length);

  return (
    <div className="build__grid">
      <div className="build__pick">
        {groups.map(({ g, list }) => (
          <div key={g}>
            <h3 className="build__group">{GROUP_TITLES[g]}</h3>
            <Keys label={GROUP_TITLES[g]} list={list} value={vowel} onPick={setVowel} />
          </div>
        ))}
      </div>

      <div className="build__result">
        <PracticeSquare size="lg">
          <StrokeOrder letter={vowel} withIeung />
        </PracticeSquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            ㅇ
          </span>{' '}
          + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{v.roman}]
          <SayButton text={syllable} size="sm" />
        </p>
        <p className="build__rule">{RULE[vowelOrientation(vowel)]}</p>
        <FoundIn items={items} syllable={syllable} />
      </div>
    </div>
  );
}

function ConsonantBuilder({ lesson, items, consonant, vowel, onConsonant, onVowel }) {
  const syllable = compose(consonant, vowel);
  const vertical = vowelOrientation(vowel) === 'vertical';
  const byOrientation = (o) => BASIC_VOWELS.filter((x) => x.orientation === o).map((x) => x.char);
  const own = lesson.letters.map((x) => x.char);
  const row = lesson.buildWithBasics ? BASIC_VOWELS.map((x) => x.char) : CHART_VOWELS;

  return (
    <div className="build__grid">
      <div className="build__pick">
        <h3 className="build__group">{lesson.buildWithBasics ? 'Double consonants' : 'Pick a consonant'}</h3>
        <Keys label="Consonants" list={own} value={consonant} onPick={onConsonant} />
        {lesson.buildWithBasics && (
          <>
            <h3 className="build__group">Basic consonants</h3>
            <Keys
              label="Basic consonants"
              list={BASIC_CONSONANTS.map((x) => x.char)}
              value={consonant}
              onPick={onConsonant}
            />
          </>
        )}
        <h3 className="build__group">Vertical vowels go on the right</h3>
        <Keys label="Vertical vowels" list={byOrientation('vertical')} value={vowel} onPick={onVowel} />
        <h3 className="build__group">Horizontal vowels go underneath</h3>
        <Keys label="Horizontal vowels" list={byOrientation('horizontal')} value={vowel} onPick={onVowel} />
      </div>

      <div className="build__result">
        <PracticeSquare size="lg">
          <StrokeOrder letter={consonant} withVowel={vowel} />
        </PracticeSquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            {consonant}
          </span>{' '}
          + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{romanize(syllable)}]
          <SayButton text={syllable} size="sm" />
        </p>
        <p className="build__rule">
          {vertical
            ? `${vowel} is a vertical vowel, so it sits on the right of ${consonant}.`
            : `${vowel} is a horizontal vowel, so it sits underneath ${consonant}.`}
          {consonant === 'ㅇ' && ' ㅇ is silent here.'}
        </p>
        <p className="syllables build__row" lang="ko">
          <span className="sr-only">The {consonant} row of the chart: </span>
          {row.map((x) => (
            <Say key={x} text={compose(consonant, x)} />
          ))}
        </p>
        <FoundIn items={items} syllable={syllable} />
      </div>
    </div>
  );
}

/** One block to build from a consonant and a vowel. */
const blockTask = ([cons, vowel]) => {
  const want = compose(cons, vowel);
  return {
    want,
    chip: `${cons} + ${vowel}`,
    ask: `${cons} + ${vowel}`,
    right: `Right: ${want} is read “${romanize(want)}”.`,
    retry: `Put ${cons} and ${vowel} together in one block.`,
    parts: [cons, vowel],
  };
};

/** A whole word to build from its letters. */
const wordTask = (word) => {
  const blocks = [...word.hangul];
  const letters = blocks.flatMap((b) => [decompose(b).cho, decompose(b).jung]);
  return {
    want: word.hangul,
    chip: word.meaning.split(/[,(]/)[0].trim(),
    chipIsEnglish: true,
    ask: letters.join(' + '),
    meaning: word.meaning,
    right: `Right: ${blocks.join(' + ')} = ${word.hangul}, read “${word.roman}”. Now say it aloud.`,
    retry: `Make ${blocks.length} blocks, each a consonant with its vowel.`,
  };
};

/** Worksheet: build each block or word from its letters, then hear it. */
function Worksheet({ groups, highlight, onShow }) {
  const rows = groups.flatMap((g) => g.tasks);
  const [at, setAt] = useState(0);
  const [value, setValue] = useState('');
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState(null);
  const task = rows[at];
  const { want } = task;
  const solved = done.includes(at);

  const pick = (i) => {
    setAt(i);
    setValue('');
    setMsg(null);
    if (rows[i].parts) onShow(...rows[i].parts);
  };
  const check = () => {
    const got = normalizeHangul(value);
    if (!got) {
      setMsg({ ok: false, text: 'Type your answer first.' });
      return;
    }
    if (got === want) {
      setDone((d) => [...new Set([...d, at])]);
      setMsg({ ok: true, text: task.right });
      return;
    }
    const detail = explainDifference(want, got);
    setMsg({ ok: false, text: detail || task.retry });
  };

  return (
    <section className="panel worksheet" aria-labelledby="ws-title">
      <h3 id="ws-title">Build and write</h3>
      <p className="panel__lead">
        Combine each consonant and vowel into one square block
        {groups.length > 1 && ', then build whole words'}. {done.length} of {rows.length} done.
      </p>
      {groups.map((g, n) => {
        const first = groups.slice(0, n).reduce((sum, x) => sum + x.tasks.length, 0);
        return (
          <div key={g.title}>
            {groups.length > 1 && <h4 className="worksheet__group">{g.title}</h4>}
            <div className="chips" role="group" aria-label={g.title}>
              {g.tasks.map((t, k) => {
                const i = first + k;
                return (
                  <button
                    key={i}
                    type="button"
                    lang={t.chipIsEnglish ? undefined : 'ko'}
                    className={`chip${i === at ? ' is-on' : ''}${done.includes(i) ? ' is-done' : ''}`}
                    aria-pressed={i === at}
                    onClick={() => pick(i)}
                  >
                    {t.chip}
                    {done.includes(i) && <span className="sr-only"> (done)</span>}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <p className="worksheet__ask">
        <span lang="ko">{task.ask}</span> = ?{task.meaning && <> ({task.meaning})</>}
      </p>
      <HangulInput
        id="worksheet-input"
        label={`${task.meaning ? 'Word' : 'Block'} for ${task.ask.replaceAll('+', 'plus')}`}
        value={value}
        onChange={(v) => {
          setValue(v);
          setMsg(null);
        }}
        onSubmit={check}
        highlight={highlight}
      />
      <div className="answer__actions">
        {solved && at < rows.length - 1 && (
          <button type="button" className="btn btn--quiet" onClick={() => pick(at + 1)}>
            Next
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={check}>
          Check
        </button>
      </div>
      {msg && (
        <p className={`note${msg.ok ? '' : ' note--error'}`} role="status">
          {msg.text} {msg.ok && <SayButton text={want} size="sm" />}
        </p>
      )}
      <p className="hint">On paper, write each block twice as well, saying it aloud.</p>
    </section>
  );
}

const shuffled = (list) =>
  list
    .map((x) => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map(([, x]) => x);

/** Read each Korean word and pick its meaning. */
function MatchWords({ words }) {
  const [meanings] = useState(() => shuffled(words));
  const [current, setCurrent] = useState(words[0].id);
  const [done, setDone] = useState([]);
  const [msg, setMsg] = useState(null);
  const word = words.find((w) => w.id === current);

  const answer = (m) => {
    if (m.id !== current) {
      setMsg({ ok: false, text: `Not that one. Read it block by block: ${word.roman}.` });
      return;
    }
    const nowDone = [...new Set([...done, m.id])];
    setDone(nowDone);
    const next = words.find((w) => !nowDone.includes(w.id));
    setMsg({ ok: true, text: `Right: ${m.hangul} means ${m.meaning}.${next ? '' : ' All matched.'}` });
    if (next) setCurrent(next.id);
  };

  return (
    <section className="panel worksheet" aria-labelledby="match-title">
      <h3 id="match-title">Read and match</h3>
      <p className="panel__lead">
        Pick a word, read it aloud, then pick what it means. {done.length} of {words.length} matched.
      </p>
      <div className="chips" role="group" aria-label="Korean words">
        {words.map((w) => (
          <button
            key={w.id}
            type="button"
            lang="ko"
            className={`chip chip--glyph${w.id === current ? ' is-on' : ''}${done.includes(w.id) ? ' is-done' : ''}`}
            aria-pressed={w.id === current}
            onClick={() => {
              setCurrent(w.id);
              setMsg(null);
            }}
          >
            {w.hangul}
            {done.includes(w.id) && <span className="sr-only"> (matched)</span>}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label={`Meaning of ${word.hangul}`}>
        {meanings.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`chip${done.includes(m.id) ? ' is-done' : ''}`}
            onClick={() => answer(m)}
          >
            {m.meaning}
          </button>
        ))}
      </div>
      <p className={`note${msg && !msg.ok ? ' note--error' : ''}`} role="status" hidden={!msg}>
        {msg?.text}
      </p>
    </section>
  );
}

export default function LessonBuild() {
  const { lesson, items } = useOutletContext();
  const isCons = lesson.letterKind === 'consonant';
  const [text, setText] = useState('');
  const [consonant, setConsonant] = useState(isCons ? lesson.letters[0].char : null);
  const [vowel, setVowel] = useState('ㅏ');
  const findWord = (h) => items.find((i) => i.kind === 'word' && i.hangul === h);
  const groups = [
    { title: 'Blocks', tasks: (lesson.worksheet ?? []).map(blockTask) },
    { title: 'Words', tasks: (lesson.wordWorksheet ?? []).map((h) => wordTask(findWord(h))) },
  ].filter((g) => g.tasks.length);
  const highlight = isCons
    ? [
        ...lesson.letters.map((x) => x.char),
        ...CHART_VOWELS,
        ...(lesson.buildWithBasics ? [...BASIC_CONSONANTS, ...BASIC_VOWELS].map((x) => x.char) : []),
      ]
    : ['ㅇ', ...lesson.letters.flatMap((x) => [x.char, ...(x.parts ?? [])])];

  return (
    <div className="build">
      {isCons ? (
        <ConsonantBuilder
          lesson={lesson}
          items={items}
          consonant={consonant}
          vowel={vowel}
          onConsonant={setConsonant}
          onVowel={setVowel}
        />
      ) : (
        <VowelBuilder lesson={lesson} items={items} />
      )}

      {groups.length > 0 && (
        <Worksheet
          groups={groups}
          highlight={highlight}
          onShow={(c, v) => {
            setConsonant(c);
            setVowel(v);
          }}
        />
      )}

      {lesson.matchWords && <MatchWords words={lesson.matchWords.map(findWord)} />}

      <section className="panel splitter" aria-labelledby="split-title">
        <h3 id="split-title">Split any Korean into its letters</h3>
        <p className="panel__lead">Type a word and see each block broken into consonant, vowel and final consonant.</p>
        <HangulInput value={text} onChange={setText} highlight={highlight} id="split-input" label="Korean to split" />
        {text.trim() && (
          <div className="split" aria-live="polite">
            {[...text].filter((c) => c.trim()).map((c, i) => {
              const p = decompose(c);
              return (
                <div key={i} className="split__block">
                  <Say text={c} className="split__char" />
                  {p ? (
                    <span className="split__parts" lang="ko">
                      <span className={p.cho === 'ㅇ' ? 'split__silent' : ''}>{p.cho}</span> + {p.jung}
                      {p.jong && <> + {p.jong}</>}
                    </span>
                  ) : (
                    <span className="split__parts">{isJamo(c) ? 'a single letter' : 'not Hangul'}</span>
                  )}
                  {p && <span className="split__rom">{romanize(c)}</span>}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
