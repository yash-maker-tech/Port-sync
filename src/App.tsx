import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { usePortStore } from './store/usePortStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { Login } from './pages/Login';
import { Overview } from './pages/Overview';
import { DigitalTwin } from './pages/DigitalTwin';
import { ShipManagement } from './pages/ShipManagement';
import { ResourceAllocation } from './pages/ResourceAllocation';
import { FleetTracking } from './pages/FleetTracking';
import { ContainerLifecycle } from './pages/ContainerLifecycle';
import { WarehouseDispatch } from './pages/WarehouseDispatch';
import { AlertsAnalytics } from './pages/AlertsAnalytics';
import { SustainabilityMaintenance } from './pages/SustainabilityMaintenance';
import { WorkflowPipeline } from './pages/WorkflowPipeline';
import { DemoMode } from './pages/DemoMode';
import { Settings } from './pages/Settings';

const App: React.FC = () => {
  const { currentUser, tickTelemetry } = usePortStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      tickTelemetry();
    }, 3000);
    return () => clearInterval(timer);
  }, [tickTelemetry]);

  if (!currentUser) {
    return <Login />;
  }

  return (
    <Router>
      <div className="flex h-screen overflow-hidden bg-navy-950 text-slate-100">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <div className="flex flex-1 flex-col overflow-hidden">
          <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="/overview" element={<Overview />} />
              <Route path="/digital-twin" element={<DigitalTwin />} />
              <Route path="/workflow" element={<WorkflowPipeline />} />
              <Route path="/ships" element={<ShipManagement />} />
              <Route path="/allocation" element={<ResourceAllocation />} />
              <Route path="/fleet" element={<FleetTracking />} />
              <Route path="/containers" element={<ContainerLifecycle />} />
              <Route path="/warehouse" element={<WarehouseDispatch />} />
              <Route path="/alerts" element={<AlertsAnalytics />} />
              <Route path="/sustainability" element={<SustainabilityMaintenance />} />
              <Route path="/demo" element={<DemoMode />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/overview" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
};

export default App;
