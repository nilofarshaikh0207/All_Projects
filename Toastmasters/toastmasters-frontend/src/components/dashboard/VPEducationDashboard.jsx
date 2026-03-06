import React from 'react';
import { Link } from 'react-router-dom';

const VPEducationDashboard = () => {
  return (
    <div className="container mt-4">
      <h2>VP Education Dashboard</h2>
      <p className="lead">Manage your Toastmasters club activities</p>
      
      {/* First Row - 3 Cards */}
      <div className="row mt-4">
        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-users me-2 text-primary"></i>
                Manage Members
              </h5>
              <p className="card-text">View and manage club members.</p>
              <Link to="/members" className="btn btn-primary">
                <i className="fas fa-user-cog me-1"></i>
                Go to Members
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100 border-info">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-friends me-2 text-info"></i>
                Guest Management
              </h5>
              <p className="card-text">Manage guests and their meeting participation.</p>
              <Link to="/guests" className="btn btn-info">
                <i className="fas fa-users me-1"></i>
                Manage Guests
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100 border-warning">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
                Backout Management
              </h5>
              <p className="card-text">Track and analyze member backouts and attendance patterns.</p>
              <Link to="/backouts" className="btn btn-warning">
                <i className="fas fa-chart-line me-1"></i>
                View Backouts
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Second Row - 3 Cards */}
      <div className="row">
        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-calendar me-2 text-success"></i>
                Meetings
              </h5>
              <p className="card-text">Schedule and manage club meetings.</p>
              <Link to="/meetings" className="btn btn-success">
                <i className="fas fa-calendar-plus me-1"></i>
                Manage Meetings
              </Link>
            </div>
          </div>
        </div>
        
        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-tag me-2 text-secondary"></i>
                Roles
              </h5>
              <p className="card-text">Manage meeting roles and assignments.</p>
              <Link to="/roles" className="btn btn-secondary">
                <i className="fas fa-tasks me-1"></i>
                Manage Roles
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-check me-2 text-info"></i>
                Available Members
              </h5>
              <p className="card-text">View member availability for meetings.</p>
              <Link to="/available-members" className="btn btn-info">
                <i className="fas fa-check-circle me-1"></i>
                View Availability
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Third Row - 2 Cards */}
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card h-100 border-primary">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-list-alt me-2 text-primary"></i>
                Meeting Agenda
              </h5>
              <p className="card-text">Create and manage comprehensive meeting agendas with all related data including speeches, grammarian content, and club information.</p>
              <div className="btn-group">
                <Link to="/agenda-list" className="btn btn-primary">
                  <i className="fas fa-list me-1"></i>Manage Agendas
                </Link>
                <Link to="/awards" className="btn btn-outline-primary">
                  <i className="fas fa-trophy me-1"></i>Awards
                </Link>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6 mb-4">
          <div className="card h-100 border-success">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-plus me-2 text-success"></i>
                Assign Roles
              </h5>
              <p className="card-text">Assign roles to members for upcoming meetings and manage role assignments efficiently.</p>
              <Link to="/assign-roles" className="btn btn-success">
                <i className="fas fa-hand-point-right me-1"></i>
                Assign Roles
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VPEducationDashboard;
