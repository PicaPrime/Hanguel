// Dev only: a blind listening test to choose the service for recorded audio.
// Each row plays the same Korean from every voice, in a shuffled order under
// plain letters. Pick the clearest in each row, then reveal which was which.
// The clips come from `npm run audio:compare`. English only: learners never see this page.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSpeech } from '../../speech/SpeechContext.jsx';
import './CompareAudio.css';

const KEY = 'hangeul-compare-audio';
const DEVICE = { id: 'device', service: 'This device', voice: 'built-in voice (what the app uses now)' };
const LETTERS = 'ABCDEFGHIJKLMNOP';

const shuffle = (arr) =>
  arr
    .map((v) => [Math.random(), v])
    .sort((a, b) => a[0] - b[0])
    .map((p) => p[1]);

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};

export function Component() {
  const { speak, stop, audible } = useSpeech();
  const [index, setIndex] = useState(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(load);
  const [playing, setPlaying] = useState('');
  const audio = useRef(null);
  const run = useRef(0);
  const finish = useRef(null);

  useEffect(() => {
    fetch('/audio-compare/index.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('missing'))))
      .then(setIndex)
      .catch(() => setError('missing'));
    return () => audio.current?.pause();
  }, []);

  const lanes = useMemo(
    () => [...(index?.lanes ?? []), ...(audible ? [{ ...DEVICE, clips: [] }] : [])],
    [index, audible],
  );
  const laneIds = lanes.map((l) => l.id).join(',');

  // One shuffled order per row, kept with the picks so a reload doesn't reshuffle what you've heard.
  useEffect(() => {
    if (!index || !lanes.length) return;
    setSaved((s) => {
      if (s.lanes === laneIds && s.order?.length === index.items.length) return s;
      return { lanes: laneIds, order: index.items.map(() => shuffle(lanes.map((l) => l.id))), picks: {}, revealed: false };
    });
  }, [index, lanes, laneIds]);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(saved));
  }, [saved]);

  if (error || (index && !lanes.length)) {
    return (
      <div className="compare">
        <h1>Compare voices</h1>
        <p className="lead">No comparison clips yet.</p>
        <Setup />
      </div>
    );
  }
  if (!index || !saved.order) return <p className="compare">Loading…</p>;

  const byId = Object.fromEntries(lanes.map((l) => [l.id, l]));

  // Plays one clip, cutting off whatever was playing. Resolves when it ends or is cut off.
  const playClip = (row, laneId) =>
    new Promise((resolve) => {
      finish.current?.();
      audio.current?.pause();
      stop();
      let over = false;
      const done = () => {
        if (over) return;
        over = true;
        setPlaying((p) => (p === `${row}:${laneId}` ? '' : p));
        resolve();
      };
      finish.current = done;
      setPlaying(`${row}:${laneId}`);
      if (laneId === 'device') {
        speak(index.items[row].text).then(done);
        return;
      }
      const a = new Audio(byId[laneId].clips[row]);
      audio.current = a;
      a.onended = done;
      a.onerror = done;
      a.play().catch(done);
    });

  const playOne = (row, laneId) => {
    run.current++;
    playClip(row, laneId);
  };

  const playRow = async (row) => {
    const token = ++run.current;
    for (const laneId of saved.order[row]) {
      if (laneId !== 'device' && !byId[laneId].clips[row]) continue;
      await playClip(row, laneId);
      if (run.current !== token) return;
      await new Promise((r) => setTimeout(r, 450));
      if (run.current !== token) return;
    }
  };

  const pick = (row, laneId) => setSaved((s) => ({ ...s, picks: { ...s.picks, [row]: laneId } }));
  const picked = Object.keys(saved.picks).length;
  const wins = Object.values(saved.picks).reduce((acc, id) => ({ ...acc, [id]: (acc[id] ?? 0) + 1 }), {});
  const name = (lane) => `${lane.service} · ${lane.voice}`;

  return (
    <div className="compare">
      <h1>Compare voices</h1>
      <p className="lead">
        Each row plays the same Korean from {lanes.length === 1 ? 'one voice' : `${lanes.length} voices`}, in a
        different order every row. Pick the one that
        sounds clearest and most natural, paying most attention to the difference between plain, aspirated and tense
        sounds (가 카 까). Names stay hidden until you reveal them.
      </p>
      {!audible && <p className="compare__note">This device has no Korean voice, so the current app voice isn’t in the test.</p>}
      {!index.lanes.length && <Setup />}

      <ol className="compare__rows">
        {index.items.map((item, row) => (
          <li key={item.text} className="compare__row">
            <div className="compare__item">
              <span lang="ko" className="compare__ko">
                {item.text}
              </span>
              <span className="compare__hint">{item.note}</span>
            </div>
            <div className="compare__lanes" role="radiogroup" aria-label={`Best voice for ${item.text}`}>
              {saved.order[row].map((laneId, i) => {
                const lane = byId[laneId];
                const has = laneId === 'device' || !!lane.clips[row];
                const chosen = saved.picks[row] === laneId;
                return (
                  <div key={laneId} className={`compare__lane${chosen ? ' is-chosen' : ''}`}>
                    <button
                      type="button"
                      className={`btn btn--quiet compare__play${playing === `${row}:${laneId}` ? ' is-playing' : ''}`}
                      onClick={() => playOne(row, laneId)}
                      disabled={!has}
                      aria-label={`Play voice ${LETTERS[i]}`}
                    >
                      ▶ {LETTERS[i]}
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={chosen}
                      className="compare__pick"
                      onClick={() => pick(row, laneId)}
                      disabled={!has}
                    >
                      {chosen ? 'Best ✓' : 'Best'}
                    </button>
                    {saved.revealed && <span className="compare__name">{name(lane)}</span>}
                  </div>
                );
              })}
              <button type="button" className="btn btn--small" onClick={() => playRow(row)}>
                Play all
              </button>
            </div>
          </li>
        ))}
      </ol>

      <div className="row">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setSaved((s) => ({ ...s, revealed: true }))}
          disabled={saved.revealed}
        >
          Reveal the voices ({picked} of {index.items.length} rows picked)
        </button>
        <button
          type="button"
          className="btn btn--quiet"
          onClick={() => setSaved({ lanes: '', order: [], picks: {}, revealed: false })}
        >
          Start over
        </button>
      </div>

      {saved.revealed && (
        <table className="table compare__result">
          <thead>
            <tr>
              <th>Voice</th>
              <th>Rows won</th>
            </tr>
          </thead>
          <tbody>
            {[...lanes]
              .sort((a, b) => (wins[b.id] ?? 0) - (wins[a.id] ?? 0))
              .map((lane) => (
                <tr key={lane.id}>
                  <td>{name(lane)}</td>
                  <td>{wins[lane.id] ?? 0}</td>
                </tr>
              ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Setup() {
  return (
    <div className="compare__setup">
      <p>
        Put the keys for the services you want to test in <code>.env.local</code> at the project root (it is never
        committed), then run <code>npm run audio:compare</code> and reload this page. A service without keys is skipped.
      </p>
      <pre>{`CLOVA_CLIENT_ID=...
CLOVA_CLIENT_SECRET=...
GOOGLE_TTS_API_KEY=...
AZURE_SPEECH_KEY=...
AZURE_SPEECH_REGION=koreacentral
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_IDS=...   (npm run audio:compare -- --list-elevenlabs)`}</pre>
    </div>
  );
}
