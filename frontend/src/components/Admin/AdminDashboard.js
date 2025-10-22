// AdminDashboard.js - Updated
import React, { useState } from 'react';
import Users from './Users';
import Approval from './Approval';
import NewPassApplications from './NewPassApplications';
import PassRenewals from './PassRenewals';
// import Conductors from './Conductors';
// import Depots from './Depots';
// import Buses from './Buses';
import './AdminDashboard.css';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('users');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    // Logout logic here
    alert('Logout successful!');
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>Admin Panel</h2>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        <div className="sidebar-menu">
          <div 
            className={`menu-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('users');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-users"></i>
            <span>User Management</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'approval' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('approval');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-clipboard-check"></i>
            <span>Approval System</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'renewals' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('renewals');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-sync-alt"></i>
            <span>Pass Renewals</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'newPass' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('newPass');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-plus-circle"></i>
            <span>New Pass Applications</span>
          </div>

          {/*<div 
            className={`menu-item ${activeTab === 'conductors' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('conductors');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-user-tie"></i>
            <span>Conductors</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'depots' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('depots');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-warehouse"></i>
            <span>Depots</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'buses' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('buses');
              setSidebarOpen(false);
            }}
          >
            <i className="fas fa-bus"></i>
            <span>Buses</span>
          </div>*/}
          <div className="menu-item">
            <i className="fas fa-cog"></i>
            <span>Settings</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <button className="sidebar-toggle" onClick={() => setSidebarOpen(true)}>
              <i className="fas fa-bars"></i>
            </button>
            <h1>Admin Dashboard</h1>
          </div>
          <div className="header-right">
            <div className="admin-profile">
              <img src="https://ui-avatars.com/api/?name=Admin+User&background=4361ee&color=fff" alt="Admin" />
              <span>Admin User</span>
            </div>
            <button className="btn btn-logout" onClick={handleLogout}>
              <i className="fas fa-sign-out-alt"></i>
              Logout
            </button>
          </div>
        </header>
        
        {/* Content */}
        <div className="dashboard-content">
          <div className="content-header">
            <h2>
              {activeTab === 'users' && 'User Management'}
              {activeTab === 'approval' && 'Approval System'}
              {activeTab === 'renewals' && 'Pass Renewal Requests'}
              {activeTab === 'newPass' && 'New Pass Applications'}
            </h2>
            <div className="breadcrumb">
              <span>Dashboard</span>
              <i className="fas fa-chevron-right"></i>
              <span>
                {activeTab === 'users' && 'Users'}
                {activeTab === 'approval' && 'Approval'}
                {activeTab === 'renewals' && 'Renewals'}
                {activeTab === 'newPass' && 'New Pass'}
              </span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="tab-navigation">
            <button 
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              <i className="fas fa-users"></i>
              Users
            </button>
            <button 
              className={`tab-btn ${activeTab === 'approval' ? 'active' : ''}`}
              onClick={() => setActiveTab('approval')}
            >
              <i className="fas fa-clipboard-check"></i>
              Approval
            </button>
            <button 
              className={`tab-btn ${activeTab === 'initialApps' ? 'active' : ''}`}
              onClick={() => setActiveTab('initialApps')}
            >
              <i className="fas fa-clipboard-check"></i>
              Initial Apps
            </button>
            <button 
              className={`tab-btn ${activeTab === 'renewals' ? 'active' : ''}`}
              onClick={() => setActiveTab('renewals')}
            >
              <i className="fas fa-sync-alt"></i>
              Renewals
            </button>
            <button 
              className={`tab-btn ${activeTab === 'newPass' ? 'active' : ''}`}
              onClick={() => setActiveTab('newPass')}
            >
              <i className="fas fa-plus-circle"></i>
              New Pass
            </button>
            {/*<button 
              className={`tab-btn ${activeTab === 'conductors' ? 'active' : ''}`}
              onClick={() => setActiveTab('conductors')}
            >
              <i className="fas fa-user-tie"></i>
              Conductors
            </button>
            <button 
              className={`tab-btn ${activeTab === 'depots' ? 'active' : ''}`}
              onClick={() => setActiveTab('depots')}
            >
              <i className="fas fa-warehouse"></i>
              Depots
            </button>
            <button 
              className={`tab-btn ${activeTab === 'buses' ? 'active' : ''}`}
              onClick={() => setActiveTab('buses')}
            >
              <i className="fas fa-bus"></i>
              Buses
            </button>*/}
          </div>
          
          {/* Main Content Area */}
          <div className="main-content-area">
            {activeTab === 'users' && <Users />}
            {activeTab === 'approval' && <Approval />}
            {activeTab === 'renewals' && <PassRenewals />}
            {activeTab === 'newPass' && <NewPassApplications />}
            {/*{activeTab === 'conductors' && <Conductors />}
            {activeTab === 'depots' && <Depots />}
            {activeTab === 'buses' && <Buses />}*/}
          </div>
        </div>
      </div>
    </div>
  );
}
export default AdminDashboard;