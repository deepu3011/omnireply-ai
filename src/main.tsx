import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { SaaSProvider } from './components/SaaSContext.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SaaSProvider>
      <App />
    </SaaSProvider>
  </StrictMode>
);
