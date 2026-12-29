import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { READ_ONLY } from './services/api';
import { Loading } from './components/States';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import BrowseAmaros from './pages/BrowseAmaros';
import AmaroDetail from './pages/AmaroDetail';
import Dashboard from './pages/Dashboard';
import ExploreManufacturers from './pages/ExploreManufacturers';
import FlavorExplorer from './pages/FlavorExplorer';
import StyleDeepDive from './pages/StyleDeepDive';
import TastingNotesBrowser from './pages/TastingNotesBrowser';
import RegionalExplorer from './pages/RegionalExplorer';
import Recipes from './pages/Recipes';
import Review from './pages/Review';
import Bars from './pages/Bars';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <>
      <Navigation />
      <main className="wrap">
        <Routes>
          <Route path="/login" element={READ_ONLY ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/signup" element={READ_ONLY ? <Navigate to="/" replace /> : <Signup />} />
          <Route path="/" element={<BrowseAmaros />} />
          <Route path="/amaros/:id" element={<AmaroDetail />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/explore/flavors" element={<FlavorExplorer />} />
          <Route path="/explore/styles" element={<StyleDeepDive />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/bars" element={<Bars />} />
          <Route path="/review" element={<Review />} />
          <Route path="/explore/regions" element={<RegionalExplorer />} />
          <Route path="/explore/tasting-notes" element={<TastingNotesBrowser />} />
          <Route path="/explore/producers" element={<ExploreManufacturers />} />
          {/* Older paths, folded into the pages above. */}
          <Route path="/search" element={<Navigate to="/" replace />} />
          <Route path="/explore/style-deep-dive" element={<Navigate to="/explore/styles" replace />} />
          <Route path="/explore/locations" element={<Navigate to="/explore/regions" replace />} />
          <Route path="/explore/manufacturers" element={<Navigate to="/explore/producers" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="foot">
        <div className="wrap">
          <span>Amaro Index · built from the Reddit amaro wiki spreadsheets · Italian boundaries: ISTAT via openpolis, CC-BY</span>
          <a href="https://github.com/dymaxion-studios/amaro-index" target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a>
        </div>
      </footer>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
