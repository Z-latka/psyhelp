import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { AuthProvider } from './auth';
import { PlanProvider } from './planContext';
import { PreferencesProvider } from './preferences';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <PreferencesProvider>
      <PlanProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </PlanProvider>
    </PreferencesProvider>
  </BrowserRouter>,
);
