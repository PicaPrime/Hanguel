import { createBrowserRouter, Navigate } from 'react-router';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import LessonLayout from './pages/LessonLayout.jsx';
import LessonLearn from './pages/LessonLearn.jsx';
import LessonLetters from './pages/LessonLetters.jsx';
import LessonWords from './pages/LessonWords.jsx';
import LessonBuild from './pages/LessonBuild.jsx';
import LessonDrills from './pages/LessonDrills.jsx';
import PracticeSetup from './pages/PracticeSetup.jsx';
import PracticeSession from './pages/PracticeSession.jsx';
import Privacy from './pages/Privacy.jsx';
import Profile from './pages/Profile.jsx';
import Read from './pages/Read.jsx';
import ReadRound from './pages/ReadRound.jsx';
import Review from './pages/Review.jsx';
import Roadmap from './pages/Roadmap.jsx';
import Settings from './pages/Settings.jsx';
import Write from './pages/Write.jsx';
import NotFound from './pages/NotFound.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      { index: true, element: <Home /> },
      {
        path: 'lesson/:lessonId',
        element: <LessonLayout />,
        children: [
          { index: true, element: <Navigate to="learn" replace /> },
          { path: 'learn', element: <LessonLearn /> },
          { path: 'letters', element: <LessonLetters /> },
          { path: 'words', element: <LessonWords /> },
          { path: 'build', element: <LessonBuild /> },
          { path: 'drills', element: <LessonDrills /> },
          { path: 'practice', element: <PracticeSetup /> },
        ],
      },
      { path: 'read', element: <Read /> },
      { path: 'write', element: <Write /> },
      { path: 'review', element: <Review /> },
      { path: 'roadmap', element: <Roadmap /> },
      { path: 'settings', element: <Settings /> },
      { path: 'profile', element: <Profile /> },
      { path: 'privacy', element: <Privacy /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  // Practice sessions and reading rounds get a focused screen without the site navigation.
  { path: '/practice/:lessonId', element: <PracticeSession />, errorElement: <NotFound /> },
  { path: '/read/:roundId', element: <ReadRound />, errorElement: <NotFound /> },
  // Dev only, and left out of the built site: the blind test for choosing a recorded voice.
  ...(import.meta.env.DEV ? [{ path: '/dev/compare-audio', lazy: () => import('./pages/dev/CompareAudio.jsx') }] : []),
]);
