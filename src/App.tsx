import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import FormExample from './components/FormExample';
import { 
  ViolationsView, 
  PropertyView, 
  ReportsView, 
  UsersView,
  AuditLogsView,
  SettingsView
} from './components/Modules';
import CommitmentsView from './views/CommitmentsView';
import DetaineesView from './views/DetaineesView';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/detainees" element={<DetaineesView />} />
              <Route path="/violations" element={<ViolationsView />} />
              <Route path="/property" element={<PropertyView />} />
              <Route path="/reports" element={<ReportsView />} />
              <Route path="/commitments" element={<CommitmentsView />} />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}

