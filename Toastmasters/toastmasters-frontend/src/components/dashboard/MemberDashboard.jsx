import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const MemberDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="container mt-4">
      <h2>Welcome, {user?.name || 'Member'}</h2>
      <p className="lead">Your Toastmasters Dashboard</p>
      
      {/* First Row - 3 Cards */}
      <div className="row mt-4">
        <div className="col-md-4 mb-4">
          <div className="card h-100 border-primary">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-tie me-2 text-primary"></i>
                Your Assigned Roles
              </h5>
              <p className="card-text">View your upcoming speaking and meeting roles.</p>
              <Link to="/assigned-roles" className="btn btn-primary">
                <i className="fas fa-tasks me-1"></i>
                View Your Roles
              </Link>
            </div>
          </div>
        </div>
        
        <div className="col-md-4 mb-4">
          <div className="card h-100 border-success">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-calendar me-2 text-success"></i>
                Meeting Schedule
              </h5>
              <p className="card-text">Check upcoming meeting dates and details.</p>
              <Link to="/meetings" className="btn btn-success">
                <i className="fas fa-calendar-alt me-1"></i>
                View Meetings
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100 border-info">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-users me-2 text-info"></i>
                Club Members
              </h5>
              <p className="card-text">View club member directory and contact information.</p>
              <Link to="/members" className="btn btn-info">
                <i className="fas fa-address-book me-1"></i>
                View Members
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
                <i className="fas fa-user-check me-2 text-secondary"></i>
                Your Availability
              </h5>
              <p className="card-text">Update your availability for upcoming meetings.</p>
              <Link to="/available-members" className="btn btn-secondary">
                <i className="fas fa-check-circle me-1"></i>
                Update Availability
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-user-tag me-2 text-warning"></i>
                Meeting Roles
              </h5>
              <p className="card-text">Learn about different meeting roles and responsibilities.</p>
              <Link to="/roles" className="btn btn-warning">
                <i className="fas fa-info-circle me-1"></i>
                View Roles
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-4 mb-4">
          <div className="card h-100">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-list-alt me-2 text-dark"></i>
                Meeting Agenda
              </h5>
              <p className="card-text">View meeting agendas and upcoming events.</p>
              <Link to="/agenda-list" className="btn btn-dark">
                <i className="fas fa-list me-1"></i>
                View Agenda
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
                <i className="fas fa-user-circle me-2 text-primary"></i>
                My Profile
              </h5>
              <p className="card-text">Update your personal information and club member profile details.</p>
              <Link to="/profile" className="btn btn-primary">
                <i className="fas fa-edit me-1"></i>
                Edit Profile
              </Link>
            </div>
          </div>
        </div>
        
        <div className="col-md-6 mb-4">
          <div className="card h-100 border-warning">
            <div className="card-body">
              <h5 className="card-title">
                <i className="fas fa-trophy me-2 text-warning"></i>
                Awards & Recognition
              </h5>
              <p className="card-text">View club awards, achievements, and recognition programs.</p>
              <Link to="/awards" className="btn btn-warning">
                <i className="fas fa-medal me-1"></i>
                View Awards
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDashboard;
