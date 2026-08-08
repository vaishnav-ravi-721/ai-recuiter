import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { CandidateInterview } from './pages/CandidateInterview.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';
import './index.css';

const root = createRoot(document.getElementById('root')!);

if (window.location.pathname.startsWith('/candidate-interview')) {
  root.render(
    <StrictMode>
      <ThemeProvider>
        <CandidateInterview />
      </ThemeProvider>
    </StrictMode>
  );
} else {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
