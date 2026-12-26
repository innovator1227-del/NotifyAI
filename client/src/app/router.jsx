import { Navigate, Route, Routes } from "react-router-dom";
import AiLayout from "./layout/AiLayout.jsx";
import PubLayout from "./layout/PubLayout.jsx";
import AuthPage from "../pages/AuthPage.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import FacebookIntegration from "../pages/accounts/FacebookIntegartion.jsx";
import InstagramIntegration from "../pages/accounts/InstagramIntegration.jsx";
import WhatsAppIntegration from "../pages/accounts/WhatsappIntegration.jsx";
import LandingPage from "../components/aihero/LandingPage.jsx";

const AppRouter = ({ user, onAuthenticated, onLogout, onUserUpdated }) => (
  <Routes>
    {/* Public routes */}
    <Route element={<PubLayout />}>
      <Route index element={<LandingPage />} />

      <Route
        path="/auth"
        element={
          user ? (
            <Navigate replace to="/app" />
          ) : (
            <AuthPage onAuthenticated={onAuthenticated} />
          )
        }
      />
    </Route>

    {/* Protected application routes */}
    <Route
      path="/app"
      element={
        user ? (
          <AiLayout user={user} onLogout={onLogout} />
        ) : (
          <Navigate replace to="/auth" />
        )
      }
    >
      <Route
        index
        element={
          <Dashboard
            onLogout={onLogout}
            onUserUpdated={onUserUpdated}
            user={user}
          />
        }
      />

      {/* Meta integration pages */}
      <Route path="integrations/facebook" element={<FacebookIntegration />} />

      <Route path="integrations/instagram" element={<InstagramIntegration />} />

      <Route path="integrations/whatsapp" element={<WhatsAppIntegration />} />
    </Route>

    {/* Fallback */}
    <Route path="*" element={<Navigate replace to="/" />} />
  </Routes>
);

export default AppRouter;
