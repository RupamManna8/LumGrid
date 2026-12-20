import { useEffect, useState, lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";

import { AuthContext, AuthProvider } from "./context/AuthContext.jsx";
import { ToastProvider } from "./components/ui/Toast.jsx";
import { Navbar } from "./components/Navbar.jsx";
import { Footer } from "./components/Footer.jsx";

import ForgetPassword from "./pages/ForgetPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import { History } from "./pages/History.jsx";
import { AppLoader } from "./components/ui/BrandLoader.jsx";
import { fetchWithTimeout } from "./utils/fetchWithTimeout.js";
import { useContext } from "react";

// Lazy-loaded pages (unchanged)
const Home = lazy(() =>
  import("./pages/Home.jsx").then((m) => ({ default: m.Home })),
);
const ProductListing = lazy(() =>
  import("./pages/ProductListing.jsx").then((m) => ({
    default: m.ProductListing,
  })),
);
const ProductDetails = lazy(() =>
  import("./pages/ProductDetails.jsx").then((m) => ({
    default: m.ProductDetails,
  })),
);
const Cart = lazy(() =>
  import("./pages/Cart.jsx").then((m) => ({ default: m.Cart })),
);
const Wishlist = lazy(() =>
  import("./pages/Wishlist.jsx").then((m) => ({ default: m.Wishlist })),
);
const Checkout = lazy(() =>
  import("./pages/Checkout.jsx").then((m) => ({ default: m.Checkout })),
);
const Login = lazy(() =>
  import("./pages/Login.jsx").then((m) => ({ default: m.Login })),
);
const Signup = lazy(() =>
  import("./pages/Signup.jsx").then((m) => ({ default: m.Signup })),
);
const Profile = lazy(() =>
  import("./pages/Profile.jsx").then((m) => ({ default: m.Profile })),
);
const NotFound = lazy(() =>
  import("./pages/NotFound.jsx").then((m) => ({ default: m.NotFound })),
);
const ShoppingAssistant = lazy(() =>
  import("./components/ShoppingAssistant.jsx").then((m) => ({ default: m.ShoppingAssistant })),
);
const AiMonitoring = lazy(() =>
  import("./components/ShoppingAssistant.jsx").then((m) => ({ default: m.AiMonitoring })),
);

/* ------------------ Scroll To Top (FIXED) ------------------ */
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

/* ------------------ Layouts ------------------ */
const MainLayout = () => (
  <div className="min-h-screen bg-brand-bg dark:bg-brand-dark text-brand-text dark:text-brand-bg flex flex-col transition-theme">
    <Navbar />
    <ScrollToTop />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
    <Suspense fallback={null}><ShoppingAssistant /></Suspense>
  </div>
);

const AuthLayout = () => (
  <div className="min-h-screen bg-brand-bg dark:bg-brand-dark text-brand-text dark:text-brand-bg flex items-center justify-center transition-theme p-4">
    <ScrollToTop />
    <Outlet />
  </div>
);

/* ------------------ AppContent ------------------ */
function AppContent() {
  const { serverUrl } = useContext(AuthContext);
  const [serverOffline, setServerOffline] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const checkServer = async () => {
      try {
        const res = await fetchWithTimeout(
          serverUrl,
          { signal: controller.signal },
          8000
        );
        const data = await res.json().catch(() => ({}));
        setServerOffline(!(res.ok && data.message === "done"));
      } catch (err) {
        if (err?.name !== "AbortError") {
          setServerOffline(true);
        }
      }
    };

    checkServer();
    return () => controller.abort();
  }, [serverUrl]);

  return (
    <Suspense fallback={<AppLoader />}>
      {serverOffline && (
        <div
          role="status"
          className="bg-amber-500/15 border-b border-amber-500/30 text-amber-800 dark:text-amber-200 px-4 py-2 text-center text-xs font-medium"
        >
          Connecting to LumGrid services… Some live data may take a moment to load.
        </div>
      )}
      <Routes>
        {/* MAIN APP LAYOUT */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductListing />} />
          <Route path="/products/:category" element={<ProductListing />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/history" element={<History />} />
          <Route path="/assistant" element={<ShoppingAssistant page />} />
          <Route path="/admin/ai" element={<AiMonitoring />} />
        </Route>

        {/* AUTH PAGES */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/auth/forget_password" element={<ForgetPassword />} />
          <Route path="/auth/reset_password/:id" element={<ResetPassword />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

/* ------------------ App Root ------------------ */
function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
