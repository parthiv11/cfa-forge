import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProgressProvider } from './lib/ProgressContext';
import { Dashboard } from './pages/Dashboard';
import { Mocks } from './pages/Mocks';
import { Performance } from './pages/Performance';
import { Practice } from './pages/Practice';
import { Results } from './pages/Results';
import { Session } from './pages/Session';
import { Settings } from './pages/Settings';

export default function App() {
  return (
    <ProgressProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="mocks" element={<Mocks />} />
            <Route path="practice" element={<Practice />} />
            <Route path="performance" element={<Performance />} />
            <Route path="settings" element={<Settings />} />
            <Route path="session/:id" element={<Session />} />
            <Route path="results/:id" element={<Results />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ProgressProvider>
  );
}
