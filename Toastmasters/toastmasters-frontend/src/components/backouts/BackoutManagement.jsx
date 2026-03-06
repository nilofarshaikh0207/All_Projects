import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import backoutService from "../../api/backoutService.js";
import meetingService from "../../api/meetingservice.js";
import apiService from "../../api/api.js";
import { useAuth } from "../../context/AuthContext.jsx";

const BackoutManagement = () => {
  const [backouts, setBackouts] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("overview"); // "overview", "member", "meeting", "month"
  const [selectedFilter, setSelectedFilter] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [showMeetingModal, setShowMeetingModal] = useState(false);
  const [selectedMeetingData, setSelectedMeetingData] = useState(null);
  const [showMonthModal, setShowMonthModal] = useState(false);
  const [selectedMonthData, setSelectedMonthData] = useState(null);
  const { isVPEducation } = useAuth();

  useEffect(() => {
    if (isVPEducation) {
      fetchInitialData();
    }
  }, [isVPEducation]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      
      // Fetch meetings and members first (these should work)
      const [meetingsRes, membersRes] = await Promise.all([
        meetingService.getAllMeetings(),
        apiService.getMembers()
      ]);

      setMeetings(meetingsRes.data.data || []);
      setMembers(membersRes.data.data || []);

      // Try to fetch backouts, but handle gracefully if endpoint doesn't exist
      try {
        const [backoutsRes, statsRes] = await Promise.all([
          backoutService.getAllBackouts(),
          backoutService.getBackoutStats()
        ]);
        setBackouts(backoutsRes.data.data || []);
        setStats(statsRes);
      } catch (backoutError) {
        console.warn("Backout API not available yet:", backoutError);
        // Set empty data for now
        setBackouts([]);
        setStats({
          total: 0,
          memberStats: [],
          meetingStats: [],
          monthStats: []
        });
        
        // Show info message instead of error
        Swal.fire({
          icon: "info",
          title: "Backout API Not Ready",
          text: "The backout tracking system will be available once the backend is updated.",
          timer: 3000,
          showConfirmButton: false
        });
      }
      
    } catch (error) {
      console.error("Error fetching initial data:", error);
      Swal.fire("Error", "Failed to fetch data", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    setSelectedFilter("");
    setFilteredData([]);
  };

  const handleFilterChange = (e) => {
    const filterValue = e.target.value;
    setSelectedFilter(filterValue);

    if (!filterValue) {
      setFilteredData([]);
      return;
    }

    switch (viewMode) {
      case "member":
        const memberBackouts = backouts.filter(b => b.member.memberId === parseInt(filterValue));
        setFilteredData(memberBackouts);
        break;
      case "meeting":
        const meetingBackouts = backouts.filter(b => b.meeting.meetingId === filterValue);
        const meetingInfo = meetings.find(m => m.meetingId === filterValue);
        setSelectedMeetingData({
          meeting: meetingInfo,
          backouts: meetingBackouts
        });
        setShowMeetingModal(true);
        break;
      case "month":
        const monthBackouts = backouts.filter(b => {
          const meetingDate = new Date(b.meeting.date);
          const monthKey = `${meetingDate.getFullYear()}-${String(meetingDate.getMonth() + 1).padStart(2, '0')}`;
          return monthKey === filterValue;
        });
        const monthInfo = getMonthOptions().find(m => m.key === filterValue);
        setSelectedMonthData({
          month: monthInfo,
          backouts: monthBackouts
        });
        setShowMonthModal(true);
        break;
      default:
        setFilteredData([]);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return "N/A";
    }
  };

  const getMonthOptions = () => {
    const months = new Set();
    backouts.forEach(backout => {
      const meetingDate = new Date(backout.meeting.date);
      const monthKey = `${meetingDate.getFullYear()}-${String(meetingDate.getMonth() + 1).padStart(2, '0')}`;
      const monthName = meetingDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      months.add(JSON.stringify({ key: monthKey, name: monthName }));
    });
    
    return Array.from(months)
      .map(m => JSON.parse(m))
      .sort((a, b) => b.key.localeCompare(a.key));
  };

  const renderOverviewCards = () => {
    if (!stats) return null;

    return (
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card bg-danger text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="mb-0">{stats.total}</h4>
                  <p className="mb-0">Total Backouts</p>
                </div>
                <div className="align-self-center">
                  <i className="fas fa-exclamation-triangle fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-warning text-dark">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="mb-0">{stats.memberStats.length}</h4>
                  <p className="mb-0">Members with Backouts</p>
                </div>
                <div className="align-self-center">
                  <i className="fas fa-users fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="mb-0">{stats.meetingStats.length}</h4>
                  <p className="mb-0">Meetings Affected</p>
                </div>
                <div className="align-self-center">
                  <i className="fas fa-calendar fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card bg-secondary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="mb-0">{stats.monthStats.length}</h4>
                  <p className="mb-0">Months with Backouts</p>
                </div>
                <div className="align-self-center">
                  <i className="fas fa-chart-line fa-2x"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderOverviewMembersList = () => {
    if (!stats || viewMode !== "overview") return null;

    // Get all members who have backed out with their counts
    const membersWithBackouts = members.map(member => {
      const memberBackouts = backouts.filter(b => b.member.memberId === member.memberId);
      return {
        ...member,
        backoutCount: memberBackouts.length,
        backouts: memberBackouts
      };
    }).filter(member => member.backoutCount > 0)
      .sort((a, b) => b.backoutCount - a.backoutCount);

    if (membersWithBackouts.length === 0) return null;

    return (
      <div className="card shadow-sm mb-4">
        <div className="card-header bg-light">
          <h5 className="mb-0">
            <i className="fas fa-exclamation-triangle me-2 text-warning"></i>
            Members Who Have Backed Out ({membersWithBackouts.length})
          </h5>
          <small className="text-muted">Sorted by number of backouts (highest first)</small>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Member ID</th>
                  <th>Name</th>
                  <th>Total Backouts</th>
                  <th>Recent Backout</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {membersWithBackouts.map((member) => (
                  <tr key={member.memberId}>
                    <td>
                      <span className="badge bg-warning text-dark">
                        M{member.memberId}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="fas fa-user me-2 text-primary"></i>
                        <span className="fw-semibold">{member.memberName}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        member.backoutCount > 3 ? 'bg-danger' : 
                        member.backoutCount > 1 ? 'bg-warning' : 'bg-info'
                      }`}>
                        {member.backoutCount}
                      </span>
                    </td>
                    <td>
                      <small className="text-muted">
                        {member.backouts.length > 0 
                          ? formatDate(member.backouts[0].meeting.date)
                          : "N/A"
                        }
                      </small>
                    </td>
                    <td>
                      {member.backoutCount > 3 ? (
                        <span className="badge bg-danger">
                          <i className="fas fa-exclamation-triangle me-1"></i>
                          High Risk
                        </span>
                      ) : member.backoutCount > 1 ? (
                        <span className="badge bg-warning text-dark">
                          <i className="fas fa-exclamation me-1"></i>
                          Moderate Risk
                        </span>
                      ) : (
                        <span className="badge bg-info">
                          <i className="fas fa-info-circle me-1"></i>
                          Low Risk
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {membersWithBackouts.length > 10 && (
            <div className="card-footer bg-light text-center">
              <small className="text-muted">
                <i className="fas fa-info-circle me-1"></i>
                Use "By Member" tab to view detailed backout records for individual members
              </small>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderStatsTable = () => {
    if (!stats) return null;

    switch (viewMode) {
      case "member":
        // Don't show the member table - only use dropdown filter
        return null;

      case "meeting":
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Meeting</th>
                  <th>Date</th>
                  <th>Theme</th>
                  <th>Backouts</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.meetingStats.map(meeting => (
                  <tr key={meeting.meetingId}>
                    <td>
                      <span className="badge bg-secondary">{meeting.meetingId}</span>
                    </td>
                    <td>{formatDate(meeting.meetingDate)}</td>
                    <td>{meeting.meetingTheme || "No Theme"}</td>
                    <td>
                      <span className={`badge ${meeting.count > 2 ? 'bg-danger' : 'bg-warning'}`}>
                        {meeting.count}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => {
                          const meetingBackouts = backouts.filter(b => b.meeting.meetingId === meeting.meetingId);
                          const meetingInfo = meetings.find(m => m.meetingId === meeting.meetingId);
                          setSelectedMeetingData({
                            meeting: meetingInfo,
                            backouts: meetingBackouts
                          });
                          setShowMeetingModal(true);
                        }}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "month":
        return (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Month</th>
                  <th>Total Backouts</th>
                  <th>Affected Members</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.monthStats.map(month => (
                  <tr key={month.monthKey}>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="fas fa-calendar-alt me-2 text-info"></i>
                        <span className="fw-semibold">{month.monthName}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${month.count > 5 ? 'bg-danger' : month.count > 2 ? 'bg-warning' : 'bg-info'}`}>
                        {month.count}
                      </span>
                    </td>
                    <td>
                      <small className="text-muted">
                        {new Set(month.backouts.map(b => b.member.memberName)).size} unique members
                      </small>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => {
                          const monthBackouts = backouts.filter(b => {
                            const meetingDate = new Date(b.meeting.date);
                            const monthKey = `${meetingDate.getFullYear()}-${String(meetingDate.getMonth() + 1).padStart(2, '0')}`;
                            return monthKey === month.monthKey;
                          });
                          setSelectedMonthData({
                            month: month,
                            backouts: monthBackouts
                          });
                          setShowMonthModal(true);
                        }}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return null;
    }
  };

  const renderFilteredBackouts = () => {
    if (viewMode === "member" && selectedFilter) {
      const selectedMember = members.find(m => m.memberId.toString() === selectedFilter);
      const memberBackouts = backouts.filter(b => b.member.memberId === parseInt(selectedFilter));
      
      return (
        <div className="card mt-4">
          <div className="card-header">
            <h5 className="mb-0">
              <i className="fas fa-user me-2"></i>
              Backout Details for {selectedMember?.memberName}
            </h5>
          </div>
          <div className="card-body">
            {memberBackouts.length === 0 ? (
              <div className="text-center py-4">
                <i className="fas fa-check-circle text-success mb-3" style={{fontSize: "3rem"}}></i>
                <h5 className="text-success">No Backouts Found</h5>
                <p className="text-muted">This member does not have any backout records.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Meeting</th>
                      <th>Meeting Date</th>
                      <th>Theme</th>
                      <th>Days Notice</th>
                      <th>Backout Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {memberBackouts.map((backout, index) => {
                      const daysNotice = backoutService.calculateDaysUntilMeeting(backout.meeting.date);
                      const isLastMinute = daysNotice <= 7;
                      
                      return (
                        <tr key={index}>
                          <td>
                            <span className="badge bg-secondary">{backout.meeting.meetingId}</span>
                          </td>
                          <td>{formatDate(backout.meeting.date)}</td>
                          <td>{backout.meeting.theme || "No Theme"}</td>
                          <td>
                            <span className={`badge ${isLastMinute ? 'bg-danger' : 'bg-success'}`}>
                              {daysNotice > 0 ? `${daysNotice} days` : 'Past meeting'}
                            </span>
                          </td>
                          <td>
                            {isLastMinute ? (
                              <span className="badge bg-danger">
                                <i className="fas fa-exclamation-triangle me-1"></i>
                                Last Minute
                              </span>
                            ) : (
                              <span className="badge bg-success">
                                <i className="fas fa-check me-1"></i>
                                Advance Notice
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  const renderMeetingModal = () => {
    if (!showMeetingModal || !selectedMeetingData) return null;

    return (
      <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="fas fa-calendar me-2"></i>
                Meeting Backout Details
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => {
                  setShowMeetingModal(false);
                  setSelectedMeetingData(null);
                }}
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <h6 className="text-muted">Meeting Information</h6>
                <p className="mb-1"><strong>Date:</strong> {formatDate(selectedMeetingData.meeting?.date)}</p>
                <p className="mb-3"><strong>Theme:</strong> {selectedMeetingData.meeting?.theme || "No Theme"}</p>
              </div>
              
              {selectedMeetingData.backouts.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-check-circle text-success mb-3" style={{fontSize: "3rem"}}></i>
                  <h5 className="text-success">No Backouts</h5>
                  <p className="text-muted">No members backed out from this meeting.</p>
                </div>
              ) : (
                <>
                  <h6 className="text-muted mb-3">Members Who Backed Out ({selectedMeetingData.backouts.length})</h6>
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Member Name</th>
                          <th>Backout Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedMeetingData.backouts.map((backout, index) => {
                          const daysNotice = backoutService.calculateDaysUntilMeeting(backout.meeting.date);
                          
                          return (
                            <tr key={index}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <i className="fas fa-user me-2 text-primary"></i>
                                  <span className="fw-semibold">{backout.member.memberName}</span>
                                </div>
                              </td>
                              <td>
                                <span className={`badge ${daysNotice <= 7 ? 'bg-danger' : 'bg-success'}`}>
                                  {daysNotice > 0 ? `${daysNotice} days before` : 'Past meeting'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowMeetingModal(false);
                  setSelectedMeetingData(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMonthModal = () => {
    if (!showMonthModal || !selectedMonthData) return null;

    // Group backouts by member
    const memberBackouts = {};
    selectedMonthData.backouts.forEach(backout => {
      const memberId = backout.member.memberId;
      if (!memberBackouts[memberId]) {
        memberBackouts[memberId] = {
          member: backout.member,
          backouts: []
        };
      }
      memberBackouts[memberId].backouts.push(backout);
    });

    const uniqueMembers = Object.values(memberBackouts);

    return (
      <div className="modal show d-block" tabIndex="-1" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
        <div className="modal-dialog modal-xl">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">
                <i className="fas fa-calendar-alt me-2"></i>
                Monthly Backout Details - {selectedMonthData.month?.name}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => {
                  setShowMonthModal(false);
                  setSelectedMonthData(null);
                }}
              ></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <h6 className="text-muted">Month Summary</h6>
                <p className="mb-1"><strong>Total Backouts:</strong> {selectedMonthData.backouts.length}</p>
                <p className="mb-3"><strong>Affected Members:</strong> {uniqueMembers.length}</p>
              </div>
              
              {selectedMonthData.backouts.length === 0 ? (
                <div className="text-center py-4">
                  <i className="fas fa-check-circle text-success mb-3" style={{fontSize: "3rem"}}></i>
                  <h5 className="text-success">No Backouts</h5>
                  <p className="text-muted">No members backed out during this month.</p>
                </div>
              ) : (
                <>
                  <h6 className="text-muted mb-3">Members Who Backed Out ({uniqueMembers.length})</h6>
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          <th>Member Name</th>
                          <th>Total Backouts</th>
                          <th>Meeting Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {uniqueMembers.map((memberData, index) => (
                          <tr key={index}>
                            <td>
                              <div className="d-flex align-items-center">
                                <i className="fas fa-user me-2 text-primary"></i>
                                <span className="fw-semibold">{memberData.member.memberName}</span>
                              </div>
                            </td>
                            <td>
                              <span className={`badge ${
                                memberData.backouts.length > 2 ? 'bg-danger' : 
                                memberData.backouts.length > 1 ? 'bg-warning' : 'bg-info'
                              }`}>
                                {memberData.backouts.length}
                              </span>
                            </td>
                            <td>
                              <div className="small">
                                {memberData.backouts.map((backout, bIndex) => {
                                  const daysNotice = backoutService.calculateDaysUntilMeeting(backout.meeting.date);
                                  return (
                                    <div key={bIndex} className="mb-1">
                                      <span className="badge bg-secondary me-2">{backout.meeting.meetingId}</span>
                                      <span className="text-muted">{formatDate(backout.meeting.date)}</span>
                                      <span className={`badge ms-2 ${daysNotice <= 7 ? 'bg-danger' : 'bg-success'}`}>
                                        {daysNotice > 0 ? `${daysNotice}d notice` : 'Past'}
                                      </span>
                                      {backout.meeting.theme && (
                                        <span className="text-muted ms-2">- {backout.meeting.theme}</span>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setShowMonthModal(false);
                  setSelectedMonthData(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isVPEducation) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">
          You do not have permission to access this page.
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-0">
            <i className="fas fa-exclamation-triangle me-2 text-danger"></i>
            Backout Management
          </h2>
          <p className="text-muted mb-0">Track and analyze member backouts</p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading backout data...</p>
        </div>
      ) : (
        <>
          {/* Overview Cards */}
          {renderOverviewCards()}

          {/* Filter Tabs - Made more prominent */}
          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold mb-0">
                <i className="fas fa-filter me-2 text-primary"></i>
                Filter & Analyze Backouts
              </h4>
            </div>
            
            {/* Tab Navigation - More prominent */}
            <div className="card shadow-sm">
              <div className="card-body">
                <div className="d-flex justify-content-center mb-3">
                  <ul className="nav nav-pills nav-fill" role="tablist" style={{width: '100%', maxWidth: '800px'}}>
                    <li className="nav-item" role="presentation">
                      <button
                        className={`nav-link fw-semibold ${viewMode === "overview" ? "active" : ""}`}
                        onClick={() => handleViewModeChange("overview")}
                        type="button"
                        style={{minHeight: '50px', fontSize: '1rem'}}
                      >
                        <i className="fas fa-chart-pie me-2"></i>
                        <div>Overview</div>
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className={`nav-link fw-semibold ${viewMode === "member" ? "active" : ""}`}
                        onClick={() => handleViewModeChange("member")}
                        type="button"
                        style={{minHeight: '50px', fontSize: '1rem'}}
                      >
                        <i className="fas fa-users me-2"></i>
                        <div>By Member</div>
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className={`nav-link fw-semibold ${viewMode === "meeting" ? "active" : ""}`}
                        onClick={() => handleViewModeChange("meeting")}
                        type="button"
                        style={{minHeight: '50px', fontSize: '1rem'}}
                      >
                        <i className="fas fa-calendar me-2"></i>
                        <div>By Meeting</div>
                      </button>
                    </li>
                    <li className="nav-item" role="presentation">
                      <button
                        className={`nav-link fw-semibold ${viewMode === "month" ? "active" : ""}`}
                        onClick={() => handleViewModeChange("month")}
                        type="button"
                        style={{minHeight: '50px', fontSize: '1rem'}}
                      >
                        <i className="fas fa-calendar-alt me-2"></i>
                        <div>By Month</div>
                      </button>
                    </li>
                  </ul>
                </div>

              {/* Filter Dropdown - Only show when not in overview mode */}
              {viewMode !== "overview" && (
                <div className="row">
                  <div className="col-md-6">
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className={`fas ${
                          viewMode === "member" ? "fa-user" : 
                          viewMode === "meeting" ? "fa-calendar" : 
                          "fa-calendar-alt"
                        }`}></i>
                      </span>
                      <select
                        className="form-select"
                        value={selectedFilter}
                        onChange={handleFilterChange}
                      >
                        <option value="">
                          Show All {
                            viewMode === "member" ? "Members" : 
                            viewMode === "meeting" ? "Meetings" : 
                            "Months"
                          }
                        </option>
                        {viewMode === "member" && members.map(member => (
                          <option key={member.memberId} value={member.memberId}>
                            {member.memberName}
                          </option>
                        ))}
                        {viewMode === "meeting" && meetings.map(meeting => (
                          <option key={meeting.meetingId} value={meeting.meetingId}>
                            {formatDate(meeting.date)} - {meeting.theme || "No Theme"}
                          </option>
                        ))}
                        {viewMode === "month" && getMonthOptions().map(month => (
                          <option key={month.key} value={month.key}>
                            {month.name}
                          </option>
                        ))}
                      </select>
                      {selectedFilter && (
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => {
                            setSelectedFilter("");
                            setFilteredData([]);
                          }}
                          title="Clear Filter"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      )}
                    </div>
                    {selectedFilter && (
                      <small className="text-muted mt-1 d-block">
                        <i className="fas fa-info-circle me-1"></i>
                        Showing {filteredData.length} filtered result{filteredData.length !== 1 ? 's' : ''}
                      </small>
                    )}
                  </div>
                </div>
              )}

              {/* Current View Description */}
              <div className="mt-3">
                <div className="alert alert-light border-start border-primary border-4 mb-0">
                  <div className="d-flex align-items-center">
                    <i className={`fas ${
                      viewMode === "overview" ? "fa-chart-pie text-primary" :
                      viewMode === "member" ? "fa-users text-success" :
                      viewMode === "meeting" ? "fa-calendar text-info" :
                      "fa-calendar-alt text-warning"
                    } me-2`}></i>
                    <span>
                      {viewMode === "overview" && "Showing overall backout statistics and summary"}
                      {viewMode === "member" && !selectedFilter && "Showing backout statistics grouped by member"}
                      {viewMode === "member" && selectedFilter && `Showing detailed backouts for selected member`}
                      {viewMode === "meeting" && !selectedFilter && "Showing backout statistics grouped by meeting"}
                      {viewMode === "meeting" && selectedFilter && `Showing detailed backouts for selected meeting`}
                      {viewMode === "month" && !selectedFilter && "Showing backout statistics grouped by month"}
                      {viewMode === "month" && selectedFilter && `Showing detailed backouts for selected month`}
                    </span>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>

          {/* Stats Table */}
          {viewMode !== "overview" && (
            <div className="card">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                  <i className={`fas ${
                    viewMode === "member" ? "fa-users text-success" :
                    viewMode === "meeting" ? "fa-calendar text-info" :
                    "fa-calendar-alt text-warning"
                  } me-2`}></i>
                  {viewMode === "member" && "Member Backout Analysis"}
                  {viewMode === "meeting" && "Meeting Backout Analysis"}
                  {viewMode === "month" && "Monthly Backout Trends"}
                </h5>
                {!selectedFilter && (
                  <small className="text-muted">
                    Click "View Details" to see individual backout records
                  </small>
                )}
              </div>
              <div className="card-body p-0">
                {renderStatsTable()}
              </div>
            </div>
          )}

          {/* Filtered Backout Details */}
          {renderFilteredBackouts()}

          {/* Meeting Modal */}
          {renderMeetingModal()}

          {/* Month Modal */}
          {renderMonthModal()}

          {/* Overview Members List - Only show in overview mode */}
          {renderOverviewMembersList()}

          {backouts.length === 0 && (
            <div className="card">
              <div className="card-body text-center py-5">
                <div className="mb-4">
                  <i className="fas fa-check-circle text-success" style={{fontSize: "4rem"}}></i>
                </div>
                <h4 className="text-success mb-3">Excellent Attendance Record!</h4>
                <p className="text-muted mb-4">
                  No backouts have been recorded yet. This means all members are maintaining their commitments.
                </p>
                <div className="row justify-content-center">
                  <div className="col-md-8">
                    <div className="alert alert-info">
                      <h6 className="alert-heading">
                        <i className="fas fa-info-circle me-2"></i>
                        How Backouts Are Tracked
                      </h6>
                      <ul className="mb-0 text-start">
                        <li>When a member changes from "Available" to "Unavailable"</li>
                        <li>Within 7 days of the meeting date</li>
                        <li>The system automatically records it as a backout</li>
                        <li>Members see a warning popup before confirming</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BackoutManagement;
