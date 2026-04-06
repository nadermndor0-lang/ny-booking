import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// Public Citizen UI
import PublicLayout from './pages/Public/PublicLayout';
import BookingFlow from './pages/Public/BookingFlow';
import Tracking from './pages/Public/Tracking';

// Private Employee Dashboard UI
import DashboardLayout from './pages/Dashboard/DashboardLayout';
import Login from './pages/Dashboard/Login';
import AppointmentsPanel from './pages/Dashboard/AppointmentsPanel';

const queryClient = new QueryClient();

// A simple protective wrapper for the dashboard
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  if (!token) {
    // Basic redirect for MVP purposes
    window.location.href = '/dashboard/login';
    return null;
  }
  return <>{children}</>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public Citizen Portal */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<BookingFlow />} />
            <Route path="tracking" element={<Tracking />} />
          </Route>

          {/* Employee Dashboard */}
          <Route path="/dashboard/login" element={<Login />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AppointmentsPanel />} />
            <Route path="archive" element={<div className="text-slate-400 p-8 text-center text-xl">سيتم برمجتها لاحقاً</div>} />
          </Route>
        </Routes>
        <Toaster position="top-right" />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
