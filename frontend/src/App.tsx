'use client';

import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { NavBar } from './NavBar';
import { ReportSubmissionPage } from './ReportSubmissionPage';
import { Dashboard } from './Dashboard';

export function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<ReportSubmissionPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </>
  );
}

export default App;
