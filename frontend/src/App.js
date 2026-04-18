import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import UploadCenter from './pages/UploadCenter';
import TransactionsView from './pages/TransactionsView';
import InvoiceStudio from './pages/InvoiceStudio';
import AuditTrail from './pages/AuditTrail';
import AskCFO from './pages/AskCFO';
import Onboarding from './pages/Onboarding';
import Planning from './pages/Planning';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Landing from './pages/Landing';
import Pricing from './pages/Pricing';

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.99, y: 5 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 1.01, y: -5 }}
    transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
    className="w-full"
  >
    {children}
  </motion.div>
);

const AnimatedRoutes = ({ isAuthenticated, setIsAuthenticated }) => {
  const location = useLocation();
  
  const ProtectedLayout = ({ children }) => (
    <div className="flex bg-[var(--bg-primary)] text-[var(--text-primary)] min-h-screen font-sans">
      <Sidebar setAuth={setIsAuthenticated} />
      <main className="flex-1 overflow-y-auto px-12 py-16 scroll-smooth">
        <AnimatePresence mode="wait">
           <PageWrapper key={location.pathname}>
            {children}
           </PageWrapper>
        </AnimatePresence>
      </main>
    </div>
  );

  return (
    <Routes location={location} key={location.pathname.split('/')[1]}>
      <Route path="/" element={<Landing />} />
      <Route path="/pricing" element={<Pricing />} />
      
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/dashboard" /> : <Login setAuth={setIsAuthenticated} />
      } />
      <Route path="/signup" element={
        isAuthenticated ? <Navigate to="/dashboard" /> : <Signup setAuth={setIsAuthenticated} />
      } />
      
      <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
      <Route path="/upload" element={<ProtectedLayout><UploadCenter /></ProtectedLayout>} />
      <Route path="/transactions" element={<ProtectedLayout><TransactionsView /></ProtectedLayout>} />
      <Route path="/invoices" element={<ProtectedLayout><InvoiceStudio /></ProtectedLayout>} />
      <Route path="/audit" element={<ProtectedLayout><AuditTrail /></ProtectedLayout>} />
      <Route path="/ask-cfo" element={<ProtectedLayout><AskCFO /></ProtectedLayout>} />
      <Route path="/planning" element={<ProtectedLayout><Planning /></ProtectedLayout>} />
      <Route path="/profile" element={<ProtectedLayout><Onboarding /></ProtectedLayout>} />
      
      {/* Legacy/Redirects */}
      <Route path="/verification" element={<Navigate to="/upload" replace />} />
    </Routes>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // Bypass for demo as requested
  
  return (
    <Router>
      <AnimatedRoutes isAuthenticated={isAuthenticated} setIsAuthenticated={setIsAuthenticated} />
    </Router>
  );
}

export default App;
