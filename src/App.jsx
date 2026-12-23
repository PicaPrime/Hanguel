import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { router } from './router.jsx';
import { AccountProvider } from './state/AccountContext.jsx';
import { ProfileProvider } from './state/ProfileContext.jsx';
import { ProgressProvider } from './state/ProgressContext.jsx';
import { SpeechProvider } from './speech/SpeechContext.jsx';

export function mount(element) {
  createRoot(element).render(
    <StrictMode>
      <ProgressProvider>
        <AccountProvider>
          <ProfileProvider>
            <SpeechProvider>
              <RouterProvider router={router} />
            </SpeechProvider>
          </ProfileProvider>
        </AccountProvider>
      </ProgressProvider>
    </StrictMode>,
  );
}
