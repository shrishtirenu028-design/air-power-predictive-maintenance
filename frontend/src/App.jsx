import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import OverviewDashboard from './components/OverviewDashboard';
import FleetMonitor from './components/FleetMonitor';
import PredictionConsole from './components/PredictionConsole';
import AlertsCenter from './components/AlertsCenter';
import ApiDocsPanel from './components/ApiDocsPanel';
import {
  checkBackendHealth,
  fetchAlerts,
  fetchFleetOverview,
  updateAlertStatusApi,
} from './services/api';
import { INITIAL_ALERTS, INITIAL_FLEET, FLEET_MONTHLY_ANALYTICS } from './data/mockTelemetry';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [analytics, setAnalytics] = useState(FLEET_MONTHLY_ANALYTICS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAircraft, setSelectedAircraft] = useState(INITIAL_FLEET[0]);
  const [predictorPreset, setPredictorPreset] = useState(INITIAL_FLEET[0]);
  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const syncAllData = async () => {
    setIsRefreshing(true);
    const [health, fleetRes, alertsRes] = await Promise.all([
      checkBackendHealth(),
      fetchFleetOverview(),
      fetchAlerts(),
    ]);
    setBackendStatus(health);
    if (fleetRes.data?.fleet) setFleet(fleetRes.data.fleet);
    if (fleetRes.data?.analytics) setAnalytics(fleetRes.data.analytics);
    if (Array.isArray(alertsRes.data)) setAlerts(alertsRes.data);
    setIsRefreshing(false);
  };

  useEffect(() => {
    syncAllData();
  }, []);

  const filteredFleet = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return fleet;
    return fleet.filter(
      (ac) =>
        ac.id.toLowerCase().includes(q) ||
        ac.tailNumber.toLowerCase().includes(q) ||
        ac.aircraftModel.toLowerCase().includes(q) ||
        ac.baseHub.toLowerCase().includes(q)
    );
  }, [fleet, searchQuery]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return alerts;
    return alerts.filter(
      (al) =>
        al.tailNumber.toLowerCase().includes(q) ||
        al.aircraftId.toLowerCase().includes(q) ||
        al.title.toLowerCase().includes(q) ||
        al.subsystem.toLowerCase().includes(q)
    );
  }, [alerts, searchQuery]);

  const openAlertCount = useMemo(
    () => alerts.filter((a) => a.status === 'open').length,
    [alerts]
  );

  const handleUpdateAlertStatus = async (alertId, newStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
    await updateAlertStatusApi(alertId, newStatus);
  };

  const handleInspectAircraft = (aircraftOrId) => {
    const target =
      typeof aircraftOrId === 'string'
        ? fleet.find((f) => f.id === aircraftOrId)
        : aircraftOrId;
    if (target) {
      setSelectedAircraft(target);
      setActiveTab('fleet');
    }
  };

  const handleSendToPredictor = (aircraft) => {
    setPredictorPreset(aircraft);
    setActiveTab('predict');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F2EC] text-[#181715] lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        openAlertCount={openAlertCount}
        backendConnected={backendStatus.connected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeTab={activeTab}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          backendConnected={backendStatus.connected}
          openAlertCount={openAlertCount}
          onOpenAlerts={() => setActiveTab('alerts')}
          onRefresh={syncAllData}
          isRefreshing={isRefreshing}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 p-6">
          {activeTab === 'overview' && (
            <OverviewDashboard
              fleet={filteredFleet}
              analytics={analytics}
              alerts={filteredAlerts}
              onSelectAircraft={handleInspectAircraft}
              onNavigateTab={setActiveTab}
            />
          )}

          {activeTab === 'fleet' && (
            <FleetMonitor
              fleet={filteredFleet}
              selectedAircraft={selectedAircraft}
              onSelectAircraft={setSelectedAircraft}
              onSendToPredictor={handleSendToPredictor}
            />
          )}

          {activeTab === 'predict' && (
            <PredictionConsole fleet={fleet} presetAircraft={predictorPreset} />
          )}

          {activeTab === 'alerts' && (
            <AlertsCenter
              alerts={filteredAlerts}
              onUpdateAlertStatus={handleUpdateAlertStatus}
              onInspectAircraft={handleInspectAircraft}
            />
          )}

          {activeTab === 'api' && (
            <ApiDocsPanel
              backendStatus={backendStatus}
              onTestConnection={syncAllData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
