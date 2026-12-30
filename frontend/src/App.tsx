import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Loading } from './components/States';
import Navigation from './components/Navigation';
import BrowseAmaros from './pages/BrowseAmaros';
import AmaroDetail from './pages/AmaroDetail';
import Dashboard from './pages/Dashboard';
import ExploreManufacturers from './pages/ExploreManufacturers';
import FlavorExplorer from './pages/FlavorExplorer';
import StyleDeepDive from './pages/StyleDeepDive';
import TastingNotesBrowser from './pages/TastingNotesBrowser';
import RegionalExplorer from './pages/RegionalExplorer';
import Recipes from './pages/Recipes';
import ProposeBottle from './pages/ProposeBottle';
import About from './pages/About';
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
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Navigate to="/" replace />} />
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
          <Route path="/about" element={<About />} />
          <Route path="/propose" element={<ProposeBottle />} />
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
          <span>Amaro Index</span>
          <span className="foot-links">
            <Link to="/about">About</Link>
            <a href="https://github.com/dymaxion-studios/amaro-index" target="_blank" rel="noopener noreferrer">Source ↗</a>
            <a href="https://jackhulbert.com" target="_blank" rel="noopener noreferrer">jackhulbert.com ↗</a>
          </span>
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
