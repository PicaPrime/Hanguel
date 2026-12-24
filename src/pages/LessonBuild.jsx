// Put a first letter and a vowel together, and split any Korean you type into its parts.
// Vowel lessons build ㅇ + vowel; consonant lessons build consonant + vowel and add a
// build-and-write worksheet (blocks, then whole words) and a word-matching exercise.
// The final-consonant lesson adds a third letter underneath.
import { useState } from 'react';
import { useOutletContext } from 'react-router';
import HangulInput from '../components/HangulInput.jsx';
import LetterShape from '../components/LetterShape.jsx';
import { Say, SayButton, SaySquare, useSayPick } from '../components/SayButton.jsx';
import { BlockDrawing } from '../components/WordBlocks.jsx';
import { BASIC_CONSONANTS, BASIC_VOWELS, CHART_VOWELS } from '../data/lessons.js';
import { t, tx } from '../i18n/index.js';
import { compose, decompose, finalSound, isJamo, romanize, vowelOrientation, withIeung } from '../lib/hangul.js';
import { explainDifference, normalizeHangul } from '../lib/match.js';

const RULE = {
  vertical: t('Vertical vowel, so ㅇ sits on the left.'),
  horizontal: t('Horizontal vowel, so ㅇ sits on top.'),
  mixed: t('This vowel has a horizontal stroke, so ㅇ sits directly above it.'),
};

const GROUP_TITLES = {
  vertical: t('Vertical vowels: ㅇ on the left'),
  horizontal: t('Horizontal vowels: ㅇ on top'),
  mixed: t('Mixed vowels: ㅇ above the horizontal stroke'),
};

/** Letter keys. Picking one also says the block it makes, which `blockOf` works out. */
function Keys({ label, list, value, onPick, blockOf }) {
  const say = useSayPick();
  return (
    <div className="vowel-keys" role="group" aria-label={label}>
      {list.map((x) => (
        <button
          key={x}
          type="button"
          className={x === value ? 'is-on' : ''}
          aria-pressed={x === value}
          onClick={() => {
            onPick(x);
            say(blockOf(x));
          }}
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
          {t('Found in:')}{' '}
          {usedIn.map((w, i) => (
            <span key={w.id}>
              {i > 0 && ', '}
              <Say text={w.hangul} /> ({w.meaning})
            </span>
          ))}
        </>
      ) : (
        t('No word in this lesson uses it yet.')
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
            <Keys label={GROUP_TITLES[g]} list={list} value={vowel} onPick={setVowel} blockOf={withIeung} />
          </div>
        ))}
      </div>

      <div className="build__result">
        <SaySquare text={syllable} size="lg">
          <LetterShape letter={vowel} withIeung />
        </SaySquare>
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
  const withVowel = (x) => compose(consonant, x);
  const vertical = vowelOrientation(vowel) === 'vertical';
  const byOrientation = (o) => BASIC_VOWELS.filter((x) => x.orientation === o).map((x) => x.char);
  const own = lesson.letters.map((x) => x.char);
  const row = lesson.buildWithBasics ? BASIC_VOWELS.map((x) => x.char) : CHART_VOWELS;

  return (
    <div className="build__grid">
      <div className="build__pick">
        <h3 className="build__group">{lesson.buildWithBasics ? t('Double consonants') : t('Pick a consonant')}</h3>
        <Keys
          label={t('Consonants')}
          list={own}
          value={consonant}
          onPick={onConsonant}
          blockOf={(x) => compose(x, vowel)}
        />
        {lesson.buildWithBasics && (
          <>
            <h3 className="build__group">{t('Basic consonants')}</h3>
            <Keys
              label={t('Basic consonants')}
              list={BASIC_CONSONANTS.map((x) => x.char)}
              value={consonant}
              onPick={onConsonant}
              blockOf={(x) => compose(x, vowel)}
            />
          </>
        )}
        <h3 className="build__group">{t('Vertical vowels go on the right')}</h3>
        <Keys
          label={t('Vertical vowels')}
          list={byOrientation('vertical')}
          value={vowel}
          onPick={onVowel}
          blockOf={withVowel}
        />
        <h3 className="build__group">{t('Horizontal vowels go underneath')}</h3>
        <Keys
          label={t('Horizontal vowels')}
          list={byOrientation('horizontal')}
          value={vowel}
          onPick={onVowel}
          blockOf={withVowel}
        />
      </div>

      <div className="build__result">
        <SaySquare text={syllable} size="lg">
          <LetterShape letter={consonant} withVowel={vowel} />
        </SaySquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            {consonant}
          </span>{' '}
          + <span lang="ko">{vowel}</span> = <strong lang="ko">{syllable}</strong> [{romanize(syllable)}]
          <SayButton text={syllable} size="sm" />
        </p>
        <p className="build__rule">
          {vertical
            ? t('{vowel} is a vertical vowel, so it sits on the right of {consonant}.', { vowel, consonant })
            : t('{vowel} is a horizontal vowel, so it sits underneath {consonant}.', { vowel, consonant })}
          {consonant === 'ㅇ' && ` ${t('ㅇ is silent here.')}`}
        </p>
        <p className="syllables build__row" lang="ko">
          <span className="sr-only">{t('The {consonant} row of the chart:', { consonant })} </span>
          {row.map((x) => (
            <Say key={x} text={compose(consonant, x)} />
          ))}
        </p>
        <FoundIn items={items} syllable={syllable} />
      </div>
    </div>
  );
}

// ㄸ, ㅃ and ㅉ never go at the bottom of a block.
const FINALS = [...BASIC_CONSONANTS.map((x) => x.char), 'ㄲ', 'ㅆ'];

/** A block with a third letter underneath. Changing one letter leaves the other two in place. */
function FinalBuilder({ lesson, items, parts, onParts }) {
  const [consonant, vowel, final] = parts;
  const swap = (at, x) => parts.map((p, i) => (i === at ? x : p));
  const block = compose(consonant, vowel, final);
  const sound = finalSound(final);
  const { sound: spoken } = lesson.letters.find((x) => x.char === sound);
  const rows = [
    { title: t('First consonant'), list: BASIC_CONSONANTS.map((x) => x.char), at: 0 },
    { title: t('Vowel'), list: BASIC_VOWELS.map((x) => x.char), at: 1 },
    { title: t('Final consonant'), list: FINALS, at: 2 },
  ];

  return (
    <div className="build__grid">
      <div className="build__pick">
        {rows.map(({ title, list, at }) => (
          <div key={title}>
            <h3 className="build__group">{title}</h3>
            <Keys
              label={title}
              list={list}
              value={parts[at]}
              onPick={(x) => onParts(swap(at, x))}
              blockOf={(x) => compose(...swap(at, x))}
            />
          </div>
        ))}
      </div>

      <div className="build__result">
        <SaySquare text={block} size="lg">
          <BlockDrawing block={block} />
        </SaySquare>
        <p className="build__eq">
          <span lang="ko" className="build__ieung">
            {consonant}
          </span>{' '}
          + <span lang="ko">{vowel}</span> +{' '}
          <span lang="ko" className="build__ieung">
            {final}
          </span>{' '}
          = <strong lang="ko">{block}</strong> [{romanize(block)}]
          <SayButton text={block} size="sm" />
        </p>
        <p className="build__rule">
          {sound === final
            ? t('{final} at the bottom sounds like [{sound}].', { final, sound: spoken })
            : t('{final} at the bottom sounds like [{sound}], the same as {same}.', { final, sound: spoken, same: sound })}
        </p>
        <p className="syllables build__row" lang="ko">
          <span className="sr-only">{t('The same block with each final sound:')} </span>
          {lesson.letters.map((x) => (
            <Say key={x.char} text={compose(consonant, vowel, x.char)} />
          ))}
        </p>
        <FoundIn items={items} syllable={block} />
      </div>
    </div>
  );
}

/** One block to build from its letters: a consonant, a vowel and perhaps a final consonant. */
const blockTask = ([cons, vowel, final]) => {
  const want = compose(cons, vowel, final);
  const letters = [cons, vowel, final].filter(Boolean).join(' + ');
  return {
    want,
    chip: letters,
    ask: letters,
    right: t('Right: {want} is read “{roman}”.', { want, roman: romanize(want) }),
    retry: final
      ? t('Put {cons} and {vowel} together, with {final} underneath, in one block.', { cons, vowel, final })
      : t('Put {cons} and {vowel} together in one block.', { cons, vowel }),
    parts: [cons, vowel, final],
  };
};

/** A whole word to build from its letters. */
const wordTask = (word) => {
  const blocks = [...word.hangul];
  const letters = blocks.flatMap((b) => Object.values(decompose(b)).filter(Boolean));
  return {
    want: word.hangul,
    chip: word.meaning.split(/[,(]/)[0].trim(),
    chipIsEnglish: true,
    ask: letters.join(' + '),
    meaning: word.meaning,
    right: t('Right: {parts} = {hangul}, read “{roman}”. Now say it aloud.', {
      parts: blocks.join(' + '),
      hangul: word.hangul,
      roman: word.roman,
    }),
    retry: t('Make {count} blocks, each a consonant with its vowel.', { count: blocks.length }),
  };
};

/** Worksheet: build each block or word from its letters, then hear it. */
function Worksheet({ groups, lead, highlight, onShow }) {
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
      setMsg({ ok: false, text: t('Type your answer first.') });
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
      <h3 id="ws-title">{t('Build and write')}</h3>
      <p className="panel__lead">
        {lead}{' '}
        {t('{done} of {total} done.', { done: done.length, total: rows.length })}
      </p>
      {groups.map((g, n) => {
        const first = groups.slice(0, n).reduce((sum, x) => sum + x.tasks.length, 0);
        return (
          <div key={g.title}>
            {groups.length > 1 && <h4 className="worksheet__group">{g.title}</h4>}
            <div className="chips" role="group" aria-label={g.title}>
              {g.tasks.map((item, k) => {
                const i = first + k;
                return (
                  <button
                    key={i}
                    type="button"
                    lang={item.chipIsEnglish ? undefined : 'ko'}
                    className={`chip${i === at ? ' is-on' : ''}${done.includes(i) ? ' is-done' : ''}`}
                    aria-pressed={i === at}
                    onClick={() => pick(i)}
                  >
                    {item.chip}
                    {done.includes(i) && <span className="sr-only"> {t('(done)')}</span>}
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
        label={
          task.meaning
            ? t('Word for {letters}', { letters: task.ask.replaceAll('+', 'plus') })
            : t('Block for {letters}', { letters: task.ask.replaceAll('+', 'plus') })
        }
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
            {t('Next')}
          </button>
        )}
        <button type="button" className="btn btn--primary" onClick={check}>
          {t('Check')}
        </button>
      </div>
      {msg && (
        <p className={`note${msg.ok ? '' : ' note--error'}`} role="status">
          {msg.text} {msg.ok && <SayButton text={want} size="sm" />}
        </p>
      )}
      <p className="hint">{t('On paper, write each block twice as well, saying it aloud.')}</p>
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
      setMsg({ ok: false, text: t('Not that one. Read it block by block: {roman}.', { roman: word.roman }) });
      return;
    }
    const nowDone = [...new Set([...done, m.id])];
    setDone(nowDone);
    const next = words.find((w) => !nowDone.includes(w.id));
    setMsg({
      ok: true,
      text: next
        ? t('Right: {hangul} means {meaning}.', { hangul: m.hangul, meaning: m.meaning })
        : t('Right: {hangul} means {meaning}. All matched.', { hangul: m.hangul, meaning: m.meaning }),
    });
    if (next) setCurrent(next.id);
  };

  return (
    <section className="panel worksheet" aria-labelledby="match-title">
      <h3 id="match-title">{t('Read and match')}</h3>
      <p className="panel__lead">
        {t('Pick a word, read it aloud, then pick what it means.')}{' '}
        {t('{done} of {total} matched.', { done: done.length, total: words.length })}
      </p>
      <div className="chips" role="group" aria-label={t('Korean words')}>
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
            {done.includes(w.id) && <span className="sr-only"> {t('(matched)')}</span>}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label={t('Meaning of {word}', { word: word.hangul })}>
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
  const isFinal = lesson.letterKind === 'final';
  const [text, setText] = useState('');
  const [consonant, setConsonant] = useState(isCons ? lesson.letters[0].char : null);
  const [vowel, setVowel] = useState('ㅏ');
  const [threeParts, setThreeParts] = useState(['ㄱ', 'ㅏ', 'ㅇ']);
  const findWord = (h) => items.find((i) => i.kind === 'word' && i.hangul === h);
  const groups = [
    { title: t('Blocks'), tasks: (lesson.worksheet ?? []).map(blockTask) },
    { title: t('Words'), tasks: (lesson.wordWorksheet ?? []).map((h) => wordTask(findWord(h))) },
  ].filter((g) => g.tasks.length);
  const basics = [...BASIC_CONSONANTS, ...BASIC_VOWELS].map((x) => x.char);
  let lead = t('Combine each consonant and vowel into one square block.');
  if (groups.length > 1) lead = t('Combine each consonant and vowel into one square block, then build whole words.');
  if (isFinal) lead = t('Stack the letters into one square block, with the last one at the bottom, then build whole words.');
  let highlight = isCons
    ? [
        ...lesson.letters.map((x) => x.char),
        ...CHART_VOWELS,
        ...(lesson.buildWithBasics ? basics : []),
      ]
    : ['ㅇ', ...lesson.letters.flatMap((x) => [x.char, ...(x.parts ?? [])])];
  if (isFinal) highlight = [...basics, ...FINALS];

  return (
    <div className="build">
      {isFinal ? (
        <FinalBuilder lesson={lesson} items={items} parts={threeParts} onParts={setThreeParts} />
      ) : isCons ? (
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
          lead={lead}
          highlight={highlight}
          onShow={(...parts) => {
            if (isFinal) return setThreeParts(parts);
            setConsonant(parts[0]);
            setVowel(parts[1]);
          }}
        />
      )}

      {lesson.matchWords && <MatchWords words={lesson.matchWords.map(findWord)} />}

      <section className="panel splitter" aria-labelledby="split-title">
        <h3 id="split-title">{t('Split any Korean into its letters')}</h3>
        <p className="panel__lead">
          {t('Type a word and see each block broken into consonant, vowel and final consonant.')}
        </p>
        <HangulInput
          value={text}
          onChange={setText}
          highlight={highlight}
          id="split-input"
          label={t('Korean to split')}
        />
        {text.trim() && (
          <div className="split" aria-live="polite">
            {[...text]
              .filter((c) => c.trim())
              .map((c, i) => {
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
                      <span className="split__parts">{isJamo(c) ? t('a single letter') : t('not Hangul')}</span>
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
