import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequireAuth } from './components/RequireAuth';
import { AuthProvider } from './lib/AuthContext';
import { CustomBankProvider } from './lib/CustomBankContext';
import { ProgressProvider } from './lib/ProgressContext';
import { LiveDataProvider } from './lib/rmatom/LiveDataContext';
import { Admin } from './pages/Admin';
import { Dashboard } from './pages/Dashboard';
import { Flashcards } from './pages/Flashcards';
import { KnowledgeGraph } from './pages/KnowledgeGraph';
import { LoginPage } from './pages/Login';
import { Mocks } from './pages/Mocks';
import { Performance } from './pages/Performance';
import { Practice } from './pages/Practice';
import { Results } from './pages/Results';
import { SearchPage } from './pages/Search';
import { Session } from './pages/Session';
import { Settings } from './pages/Settings';
import { StudyPlan } from './pages/StudyPlan';
import { RevisionPage, SummaryPage } from './pages/Summary';
import { Tutor } from './pages/Tutor';
import { Videos } from './pages/Videos';
import { Workspace } from './pages/Workspace';

export default function App() {
  return (
    <AuthProvider>
      <LiveDataProvider>
        <ProgressProvider>
          <CustomBankProvider>
            <BrowserRouter>
              <Routes>
                <Route path="login" element={<LoginPage key="login" />} />
                <Route path="signup" element={<LoginPage key="signup" />} />
                <Route element={<RequireAuth />}>
                  <Route element={<Layout />}>
                    <Route index element={<Dashboard />} />
                    <Route path="mocks" element={<Mocks />} />
                    <Route path="practice" element={<Practice />} />
                    <Route path="performance" element={<Performance />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="admin" element={<Admin />} />
                    <Route path="session/:id" element={<Session />} />
                    <Route path="results/:id" element={<Results />} />
                    <Route path="search" element={<SearchPage />} />
                    <Route path="workspace" element={<Workspace />} />
                    <Route path="study-plan" element={<StudyPlan />} />
                    <Route path="videos" element={<Videos />} />
                    <Route path="flashcards" element={<Flashcards />} />
                    <Route path="summary" element={<SummaryPage />} />
                    <Route path="revision" element={<RevisionPage />} />
                    <Route path="knowledge-graph" element={<KnowledgeGraph />} />
                    <Route path="tutor" element={<Tutor />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Route>
              </Routes>
            </BrowserRouter>
          </CustomBankProvider>
        </ProgressProvider>
      </LiveDataProvider>
    </AuthProvider>
  );
}
