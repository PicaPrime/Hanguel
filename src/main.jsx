import './styles/base.css';
import './styles/components.css';
import './styles/pages.css';
import { loadLanguage } from './i18n/index.js';

// The language comes first: anything the app imports may hold translated text.
loadLanguage()
  .then(() => import('./App.jsx'))
  .then(({ mount }) => mount(document.getElementById('root')));
