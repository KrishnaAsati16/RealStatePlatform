import { useEffect, useState, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { api } from "./api";
import { User } from "./types";
import { Auth } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

const Home = lazy(() => import("./pages/Home"));
const PropertyPage = lazy(() => import("./pages/PropertyPage"));
const AuthPage = lazy(() => import("./pages/AuthPage"));
const ForgotPage = lazy(() => import("./pages/ForgotPage"));
const ResetPage = lazy(() => import("./pages/ResetPage"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const PropertyForm = lazy(() => import("./pages/PropertyForm"));
const AIHub = lazy(() => import("./pages/AIHub"));

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (localStorage.getItem("sapphire_token")) {
      api.get("/users/me")
        .then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem("sapphire_token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token: string, u: User) => {
    localStorage.setItem("sapphire_token", token);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem("sapphire_token");
    setUser(null);
  };

  return (
    <Auth.Provider value={{ user, loading, login, logout }}>
      <div className="app">
        <Header />
        <Suspense fallback={<main className="wrap section"><div className="empty">Loading...</div></main>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/properties/:id" element={<PropertyPage />} />
            <Route path="/properties/:id/edit" element={<ProtectedRoute><PropertyForm mode="edit" /></ProtectedRoute>} />
            <Route path="/list-property" element={<ProtectedRoute><PropertyForm mode="create" /></ProtectedRoute>} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/forgot-password" element={<ForgotPage />} />
            <Route path="/reset-password/:token" element={<ResetPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/ai-hub" element={<AIHub />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
        <Footer />
      </div>
    </Auth.Provider>
  );
}

export default App;
