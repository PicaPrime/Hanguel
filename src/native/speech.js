// In the Android app, pages run in Android's web view, which has neither the
// browser's speech voice (speechSynthesis) nor its speech recognition. These
// stand-ins give the page both, backed by Android's own text-to-speech and
// speech recognition, so SpeechContext and useRecognizer work unchanged.
// Only loaded in the app (see main.jsx), never on the website.
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { SpeechRecognition as NativeRecognition } from '@capacitor-community/speech-recognition';

class Utterance {
  constructor(text = '') {
    this.text = text;
    this.lang = '';
    this.voice = null;
    this.rate = 1;
    this.pitch = 1;
    this.volume = 1;
    this.onend = null;
    this.onerror = null;
  }
}

function makeSynthesis() {
  const events = new EventTarget();
  let voices = [];
  let run = 0;

  const load = async () => {
    try {
      const { voices: found } = await TextToSpeech.getSupportedVoices();
      voices = found.map((v, index) => ({ ...v, index }));
    } catch {
      voices = [];
    }
    events.dispatchEvent(new Event('voiceschanged'));
  };
  load();

  return {
    getVoices: () => voices,
    addEventListener: (...args) => events.addEventListener(...args),
    removeEventListener: (...args) => events.removeEventListener(...args),
    get speaking() {
      return run > 0;
    },
    speak(u) {
      const id = ++run;
      const voice = u.voice ? voices.find((v) => v.voiceURI === u.voice.voiceURI) : null;
      TextToSpeech.speak({
        text: u.text,
        lang: u.lang || 'ko-KR',
        // The web's rate 1 is Android's 1 too; Android's range is a little wider.
        rate: u.rate,
        pitch: u.pitch,
        volume: u.volume,
        ...(voice ? { voice: voice.index } : {}),
      })
        .then(() => {
          if (id === run) run = 0;
          u.onend?.({ utterance: u });
        })
        .catch((error) => {
          if (id === run) run = 0;
          u.onerror?.({ utterance: u, error: String(error?.message ?? error) });
        });
    },
    cancel() {
      run = 0;
      TextToSpeech.stop().catch(() => {});
    },
    pause() {},
    resume() {},
  };
}

/** A web-style recogniser driving Android's speech recognition. One turn per start(). */
class Recognition {
  constructor() {
    this.lang = 'ko-KR';
    this.interimResults = false;
    this.maxAlternatives = 1;
    this.continuous = false;
    this.onresult = null;
    this.onerror = null;
    this.onend = null;
    this.ended = false;
  }

  end() {
    if (this.ended) return;
    this.ended = true;
    this.onend?.();
  }

  fail(error) {
    if (this.ended) return;
    this.onerror?.({ error });
    this.end();
  }

  start() {
    this.run().catch(() => this.fail('network'));
  }

  async run() {
    let { speechRecognition } = await NativeRecognition.checkPermissions();
    if (speechRecognition !== 'granted') ({ speechRecognition } = await NativeRecognition.requestPermissions());
    if (speechRecognition !== 'granted') return this.fail('not-allowed');
    const { available } = await NativeRecognition.available();
    if (!available) return this.fail('service-not-allowed');

    let matches;
    try {
      ({ matches = [] } = await NativeRecognition.start({
        language: this.lang,
        maxResults: Math.max(1, this.maxAlternatives),
        partialResults: false,
        popup: false,
      }));
    } catch (err) {
      // Android reports "no match" and silence as errors.
      if (this.ended) return undefined;
      return this.fail(/match|speech|timeout/i.test(String(err?.message ?? err)) ? 'no-speech' : 'network');
    }
    if (this.ended) return undefined;
    if (matches.length) {
      const result = matches.map((transcript) => ({ transcript, confidence: 0 }));
      result.isFinal = true;
      this.onresult?.({ resultIndex: 0, results: [result] });
    }
    return this.end();
  }

  stop() {
    // Android finishes the turn itself when the learner stops talking.
    NativeRecognition.stop().catch(() => {});
  }

  abort() {
    // Like the browser's: the turn ends now, reported as 'aborted'.
    this.fail('aborted');
    NativeRecognition.stop().catch(() => {});
  }
}

export function installNativeSpeech() {
  if (!('speechSynthesis' in window)) {
    window.speechSynthesis = makeSynthesis();
    window.SpeechSynthesisUtterance = Utterance;
  }
  if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
    window.SpeechRecognition = Recognition;
  }
}
