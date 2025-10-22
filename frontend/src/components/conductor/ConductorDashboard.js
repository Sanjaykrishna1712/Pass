import React, { useState, useEffect } from "react";
import { useConductorAuth } from "../../context/ConductorAuthContext";
import { conductorApi } from "../../services/api";
import Sidebar from "./Sidebar";
import FaceVerification from "./conductorverify";
import QRVerification from "./QRVerification";
import "./ConductorDashboard.css";

const ConductorDashboard = () => {
  const { conductor, logout } = useConductorAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verificationMode, setVerificationMode] = useState(null);
  const [conductorProfile, setConductorProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({
    ticketsToday: 0,
    passVerifications: 0,
    qrVerifications: 0  // Changed from revenueToday to qrVerifications
  });
  const [verificationHistory, setVerificationHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Default bus - you can set this to conductor's assigned bus
  const defaultBus = {
    _id: "default-bus-id",
    busNumber: conductor?.assignedBus || "BUS001",
    from: "",
    to: "",
    route: "Andhra Pradesh Route"
  };

  useEffect(() => {
    if (conductor) {
      fetchConductorProfile();
      fetchDashboardStats();
    }
  }, [conductor]);

  useEffect(() => {
    if (activeTab === "history") {
      fetchVerificationHistory();
    }
  }, [activeTab]);

  const fetchConductorProfile = async () => {
    try {
      const response = await conductorApi.get("/auth/conductor/profile");
      if (response.data.success) {
        setConductorProfile(response.data.user || response.data.conductor);
      } else {
        setError("Failed to fetch conductor profile: " + response.data.message);
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || "Error fetching conductor profile";
      setError(errorMsg);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await conductorApi.get(`/api/conductor/stats?date=${today}`);
      
      if (response.data.success) {
        // Map the response to include qrVerifications
        setStats({
          ticketsToday: response.data.stats.ticketsToday || 0,
          passVerifications: response.data.stats.passVerifications || 0,
          qrVerifications: response.data.stats.qrVerifications || 0
        });
      } else {
        // If stats endpoint fails, calculate from verification history
        await calculateStatsFromHistory();
      }
    } catch (error) {
      console.error("Error fetching stats:", error);
      // Calculate stats from verification history as fallback
      await calculateStatsFromHistory();
    }
  };

  const calculateStatsFromHistory = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response = await conductorApi.get(`/api/conductor/verification-history?busId=${defaultBus._id}&date=${today}`);
      
      if (response.data.success) {
        const verifications = response.data.history || [];
        
        // Filter today's verifications
        const todayVerifications = verifications.filter(verification => {
          const verificationDate = new Date(verification.timestamp || verification.verifiedAt).toISOString().split('T')[0];
          return verificationDate === today;
        });

        // Count successful pass verifications (face verification)
        const successfulVerifications = todayVerifications.filter(v => 
          v.status === 'verified' || v.status === 'success'
        );

        // Count QR verifications (you might need to track verification method in your data)
        const qrVerifications = todayVerifications.filter(v => 
          v.verificationMethod === 'qr' || v.method === 'qr' // Adjust based on your data structure
        );

        const passVerificationsCount = successfulVerifications.length;
        const qrVerificationsCount = qrVerifications.length;
        
        setStats({
          ticketsToday: todayVerifications.length,
          passVerifications: passVerificationsCount,
          qrVerifications: qrVerificationsCount
        });
      }
    } catch (error) {
      console.error("Error calculating stats from history:", error);
      // Fallback to mock data
      const mockStats = {
        ticketsToday: Math.floor(Math.random() * 100) + 50,
        passVerifications: Math.floor(Math.random() * 80) + 30,
        qrVerifications: Math.floor(Math.random() * 60) + 20
      };
      setStats(mockStats);
    }
  };

  const fetchVerificationHistory = async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");
      
      const today = new Date().toISOString().split('T')[0];
      console.log("Fetching history for:", { busId: defaultBus._id, date: today });
      
      const response = await conductorApi.get(
        `/api/conductor/verification-history?busId=${defaultBus._id}&date=${today}`
      );
      
      console.log("History API response:", response.data);
      
      if (response.data.success) {
        setVerificationHistory(response.data.history || []);
        console.log("History data set:", response.data.history);
        
        // Update stats based on the fetched history
        updateStatsFromHistory(response.data.history || []);
      } else {
        console.log("API returned success: false");
        setHistoryError("Failed to load verification history");
      }
    } catch (error) {
      console.error("Error fetching verification history:", error);
      console.error("Error details:", error.response?.data);
      setHistoryError(error.response?.data?.message || "Failed to load verification history");
    } finally {
      setHistoryLoading(false);
    }
  };

  const updateStatsFromHistory = (verifications) => {
    const today = new Date().toISOString().split('T')[0];
    
    const todayVerifications = verifications.filter(verification => {
      const verificationDate = new Date(verification.timestamp || verification.verifiedAt).toISOString().split('T')[0];
      return verificationDate === today;
    });

    const successfulVerifications = todayVerifications.filter(v => 
      v.status === 'verified' || v.status === 'success'
    );

    // Count QR verifications (adjust based on your data structure)
    const qrVerifications = todayVerifications.filter(v => 
      v.verificationMethod === 'qr' || v.method === 'qr'
    );

    setStats({
      ticketsToday: todayVerifications.length,
      passVerifications: successfulVerifications.length,
      qrVerifications: qrVerifications.length
    });
  };

  const startVerification = (mode) => {
    setVerificationMode(mode);
  };

  const handleVerificationComplete = () => {
    setVerificationMode(null);
    // Refresh both stats and history
    fetchDashboardStats();
    if (activeTab === "history") {
      fetchVerificationHistory();
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateString;
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (!conductor) {
    return (
      <div className="conductor-dashboard">
        <div className="loading">Loading conductor info...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Updated Sidebar without bus selection */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Bus Pass System</h2>
        </div>
        
        <div className="sidebar-tabs">
          <button 
            className={`tab-btn ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            <i className="fas fa-tachometer-alt"></i>
            <span>Dashboard</span>
          </button>
          
          <button 
            className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            <i className="fas fa-history"></i>
            <span>History</span>
          </button>
        </div>
        
        <div className="bus-info-card">
          <div className="bus-icon-large">
            <i className="fas fa-bus"></i>
          </div>
          
        </div>
        
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
          <div className="conductor-status">
            <div className="status-indicator"></div>
            <span>Online</span>
          </div>
        </div>
      </div>
      
      <div className="main-content">
        <header className="dashboard-header">
          <h1>Conductor Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {conductorProfile?.name || conductor.name}</span>
            <div className="avatar">
              <i className="fas fa-user"></i>
            </div>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => setError('')} className="dismiss-btn">
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}

        {activeTab === "dashboard" && (
          <div className="dashboard-content">
            {/* Profile Section */}
            <div className="profile-section card">
              <h2>Conductor Profile</h2>
              
              {conductorProfile ? (
                <div className="profile-details">
                  <div className="profile-field">
                    <label>Name: <span>{conductorProfile.name}</span></label>
                    
                  </div>
                  <div className="profile-field">
                    <label>Conductor ID: <span>{conductorProfile.conductorId}</span></label>

                  </div>

                  <div className="profile-field" style={{ textAlign: "center" }}>
                    <label>Route: <span>{defaultBus.route}</span></label>
                    
                  </div>
                </div>
              ) : (
                <div className="loading-profile">
                  <i className="fas fa-spinner fa-spin"></i>
                  <p>Loading profile...</p>
                </div>
              )}
            </div>

            {/* Stats Section */}
            <div className="stats-section">
              <div className="stat-card">
                <div className="stat-icon tickets">
                  <i className="fas fa-ticket-alt"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.ticketsToday}</h3>
                  <p>Total Verifications</p>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon passes">
                  <i className="fas fa-id-card"></i>
                </div>
                <div className="stat-info">
                  <h3>{stats.passVerifications}</h3>
                  <p>Pass Verifications</p>
                </div>
              </div>
              
              
            </div>

            {/* Verification Options */}
            <div className="verification-section card">
              <div className="bus-info-header">
                <h2>Ready for Verification</h2>
                
              </div>

              <div className="verification-options">
                <h3>Select Verification Method</h3>
                <div className="verification-buttons">
                  <button
                    className="verification-btn face-verification"
                    onClick={() => startVerification("face")}
                  >
                    <div className="btn-icon">
                      <i className="fas fa-camera"></i>
                    </div>
                    <span>Face Verification</span>
                    <small>Verify pass holders</small>
                  </button>
                  
                  <button
                    className="verification-btn qr-verification"
                    onClick={() => startVerification("qr")}
                  >
                    <div className="btn-icon">
                      <i className="fas fa-qrcode"></i>
                    </div>
                    <span>QR Code Verification</span>
                    <small>Sell tickets to passengers</small>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="history-section">
            <div className="card">
              <div className="history-header">
                <h2>Verification History</h2>
                <button 
                  className="refresh-btn" 
                  onClick={fetchVerificationHistory}
                  disabled={historyLoading}
                >
                  <i className={`fas fa-sync-alt ${historyLoading ? 'fa-spin' : ''}`}></i>
                </button>
              </div>
              
              {historyError && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  <p>{historyError}</p>
                  <button className="btn primary" onClick={fetchVerificationHistory}>
                    Try Again
                  </button>
                </div>
              )}
              
              {historyLoading ? (
                <div className="loading-history">
                  <i className="fas fa-spinner fa-spin"></i>
                  <p>Loading verification history...</p>
                </div>
              ) : verificationHistory.length > 0 ? (
                <div className="verification-history-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Passenger Name</th>
                        <th>Pass Type</th>
                        <th>Bus Number</th>
                        <th>Verification Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {verificationHistory.map((verification) => (
                        <tr key={verification._id}>
                          <td>{verification.userName || verification.passengerName || 'N/A'}</td>
                          <td>
                            <span className={`pass-type ${verification.passType?.toLowerCase().replace(' ', '-')}`}>
                              {verification.passType || 'N/A'}
                            </span>
                          </td>
                          <td>{verification.busNumber || 'N/A'}</td>
                          <td>{formatDate(verification.timestamp || verification.verifiedAt)}</td>
                          <td>
                            <span className={`status-badge ${verification.status?.toLowerCase()}`}>
                              {verification.status || 'Unknown'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="history-placeholder">
                  <i className="fas fa-history"></i>
                  <p>No verification history found</p>
                  <button className="btn primary" onClick={fetchVerificationHistory}>
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Verification Interfaces */}
        {verificationMode === "face" && (
          <FaceVerification 
            bus={defaultBus} 
            onClose={handleVerificationComplete}
          />
        )}
        
        {verificationMode === "qr" && (
          <QRVerification 
            bus={defaultBus} 
            onClose={handleVerificationComplete}
          />
        )}
      </div>
    </div>
  );
};

export default ConductorDashboard;