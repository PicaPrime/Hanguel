import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import { Capacitor } from '@capacitor/core';
import { loadLanguage } from './i18n/index.js';

// In the Android app, Android's own speech stands in for the browser's (src/native/speech.js).
const nativeReady = Capacitor.isNativePlatform()
  ? import('./native/speech.js').then(({ installNativeSpeech }) => installNativeSpeech())
  : Promise.resolve();

// The language comes first: anything the app imports may hold translated text.
Promise.all([loadLanguage(), nativeReady])
  .then(() => import('./App.jsx'))
  .then(({ mount }) => mount(document.getElementById('root')));
