import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { READ_ONLY } from './services/api';
import Navigation from './components/Navigation';
import Login from './pages/Login';
import Signup from './pages/Signup';
import BrowseAmaros from './pages/BrowseAmaros';
import AmaroDetail from './pages/AmaroDetail';
import Dashboard from './pages/Dashboard';
import ExploreManufacturers from './pages/ExploreManufacturers';
import ExploreLocations from './pages/ExploreLocations';
import ExploreStyles from './pages/ExploreStyles';
import AdvancedSearch from './pages/AdvancedSearch';
import FlavorExplorer from './pages/FlavorExplorer';
import StyleDeepDive from './pages/StyleDeepDive';
import TastingNotesBrowser from './pages/TastingNotesBrowser';
import RegionalExplorer from './pages/RegionalExplorer';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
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
        <Route path="/search" element={<AdvancedSearch />} />
        <Route path="/explore/flavors" element={<FlavorExplorer />} />
        <Route path="/explore/style-deep-dive" element={<StyleDeepDive />} />
        <Route path="/explore/tasting-notes" element={<TastingNotesBrowser />} />
        <Route path="/explore/regions" element={<RegionalExplorer />} />
        <Route path="/explore/manufacturers" element={<ExploreManufacturers />} />
        <Route path="/explore/locations" element={<ExploreLocations />} />
        <Route path="/explore/styles" element={<ExploreStyles />} />
      </Routes>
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
