import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Sidebar.css";

const Sidebar = () => {
  const { user, logout, isVPEducation } = useAuth();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const menuItems = [
    {
      path: "/",
      icon: "fas fa-home",
      label: "Dashboard",
      exact: true
    },
    {
      path: "/members",
      icon: "fas fa-users",
      label: "Members"
    },
    {
      path: "/meetings",
      icon: "fas fa-calendar",
      label: "Meetings"
    },
    {
      path: "/roles",
      icon: "fas fa-user-tag",
      label: "Roles"
    },
    {
      path: "/available-members",
      icon: "fas fa-user-check",
      label: "Available Members"
    },
    {
      path: "/agenda-list",
      icon: "fas fa-list-alt",
      label: "Agenda"
    },
    {
      path: "/awards",
      icon: "fas fa-trophy",
      label: "Awards"
    },
    ...(isVPEducation ? [
      {
        path: "/gems",
        icon: "fas fa-gem",
        label: "Gem of the Month"
      },
      {
        path: "/guests",
        icon: "fas fa-user-friends",
        label: "Guests"
      },
      {
        path: "/backouts",
        icon: "fas fa-exclamation-triangle",
        label: "Backouts"
      }
    ] : [])
  ];

  return (
    <>
      {/* Sidebar */}
      <div className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <Link to="/" className="brand-link">
            <i className="fas fa-microphone-alt me-2"></i>
            {!isCollapsed && <span>Toastmasters</span>}
          </Link>
        </div>

        {/* Toggle Button */}
        <button 
          className="sidebar-toggle"
          onClick={() => setIsCollapsed(!isCollapsed)}
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          <i className={`fas ${isCollapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`}></i>
        </button>

        {/* Navigation Menu */}
        <nav className="sidebar-nav">
          <ul className="nav-list">
            {menuItems.map((item) => (
              <li key={item.path} className="nav-item">
                <Link 
                  to={item.path} 
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  title={isCollapsed ? item.label : ''}
                >
                  <i className={item.icon}></i>
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Section */}
        <div className="sidebar-user">
          {user && (
            <>
              <div className="user-info">
                <div className="user-avatar">
                  <i className="fas fa-user-circle"></i>
                </div>
                {!isCollapsed && (
                  <div className="user-details">
                    <div className="user-name">{user.name || 'User'}</div>
                    <div className="user-role">{isVPEducation ? 'VP Education' : 'Member'}</div>
                  </div>
                )}
              </div>
              
              <div className="user-actions">
                <Link 
                  to="/profile" 
                  className="action-btn"
                  title={isCollapsed ? "My Profile" : ''}
                >
                  <i className="fas fa-cog"></i>
                  {!isCollapsed && <span>Profile</span>}
                </Link>
                <button 
                  onClick={logout} 
                  className="action-btn logout-btn"
                  title={isCollapsed ? "Logout" : ''}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  {!isCollapsed && <span>Logout</span>}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Overlay for mobile */}
      {!isCollapsed && (
        <div 
          className="sidebar-overlay d-lg-none"
          onClick={() => setIsCollapsed(true)}
        ></div>
      )}
    </>
  );
};

export default Sidebar;
