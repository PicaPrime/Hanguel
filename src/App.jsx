import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './router.jsx';
import { ProgressProvider } from './state/ProgressContext.jsx';
import { SpeechProvider } from './speech/SpeechContext.jsx';

export function mount(element) {
  createRoot(element).render(
    <StrictMode>
      <ProgressProvider>
        <SpeechProvider>
          <RouterProvider router={router} />
        </SpeechProvider>
      </ProgressProvider>
    </StrictMode>,
  );
}
