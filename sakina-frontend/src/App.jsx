import React from 'react';
import SystemHealthBanner from './components/SystemHealthBanner';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import MainLayout from './components/MainLayout';
import Register from './components/Register';
import Login from './components/Login';
import ChatPage from './components/ChatPage';
import Profile from './components/Profile';
import Home from './components/Home';
import EmotionalShifts from './components/EmotionalShifts';
import InterventionDetail from './components/InterventionDetail';
import MoodTracker from './components/MoodTracker';
import MoodAnalytics from './components/MoodAnalytics';
import MusicTherapy from './components/MusicTherapy';
import Journal from './components/Journal';
import TherapySession from './components/TherapySession';
import ForgotPassword from './components/ForgotPassword';
import CheckEmail from './components/CheckEmail';
import Onboarding from './components/Onboarding';
import DevKit from './components/DevKit';
import { EmotionalOSProvider } from './context/EmotionalOSContext.jsx';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <EmotionalOSProvider>
          <SystemHealthBanner />
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/check-email" element={<CheckEmail />} />

            {/* Protected routes */}
            <Route path="/" element={<ProtectedRoute><MainLayout><Home /></MainLayout></ProtectedRoute>} />
            <Route path="/exercises" element={<ProtectedRoute><MainLayout><EmotionalShifts /></MainLayout></ProtectedRoute>} />
            <Route path="/intervention-detail" element={<ProtectedRoute><MainLayout><InterventionDetail /></MainLayout></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><MainLayout><ChatPage /></MainLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><MainLayout><Profile /></MainLayout></ProtectedRoute>} />
            <Route path="/mood" element={<ProtectedRoute><MainLayout><MoodTracker /></MainLayout></ProtectedRoute>} />
            <Route path="/insights" element={<ProtectedRoute><MainLayout><MoodAnalytics /></MainLayout></ProtectedRoute>} />
            <Route path="/music" element={<ProtectedRoute><MainLayout><MusicTherapy /></MainLayout></ProtectedRoute>} />
            <Route path="/journal" element={<ProtectedRoute><MainLayout><Journal /></MainLayout></ProtectedRoute>} />
            <Route path="/therapy" element={<ProtectedRoute><MainLayout><TherapySession /></MainLayout></ProtectedRoute>} />
            <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
            <Route path="/devkit" element={<ProtectedRoute><DevKit /></ProtectedRoute>} />
          </Routes>
        </EmotionalOSProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;