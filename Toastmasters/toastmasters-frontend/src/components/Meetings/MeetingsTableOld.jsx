import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import meetingService from "../../api/meetingservice.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { MEETING_CATEGORY_LABELS } from "../../constants/meetingCategories.js";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { IconButton, Tooltip } from '@mui/material';

function MeetingsTable() {
  const [meetings, setMeetings] = useState([]);
  const [filteredMeetings, setFilteredMeetings] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Add error handling for useAuth
  let auth;
  try {
    auth = useAuth();
  } catch (err) {
    console.error("Auth context error:", err);
    auth = { isVPEducation: false };
  }
  
  const { isVPEducation } = auth;

  const navigate = useNavigate();

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Fetching meetings...");
      const response = await meetingService.getAllMeetings();
      console.log("Meetings response:", response);
      console.log("Raw meetings data:", response.data);
      console.log("Meetings array:", response.data.data);
      const meetingsData = response.data.data || [];
      // Sort meetings by start datetime DESC (most upcoming/recent first)
      const sortedMeetings = meetingsData.slice().sort((a, b) => {
        try {
          const parseStart = (m) => {
            if (!m || !m.date || !m.startTime) return new Date(0);
            if (String(m.date).includes('T')) return new Date(m.date);
            const start = String(m.startTime);
            const startFixed = start.includes(':') && start.split(':').length === 2 ? `${start}:00` : start;
            const d = new Date(`${m.date}T${startFixed}`);
            return isNaN(d.getTime()) ? new Date(0) : d;
          };
          const aStart = parseStart(a);
          const bStart = parseStart(b);
          return bStart - aStart; // descending
        } catch (error) {
          console.error("Error sorting meetings by datetime:", error);
          return 0;
        }
      });
      setMeetings(sortedMeetings);
      setFilteredMeetings(sortedMeetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      setError("Failed to load meetings. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory === 'ALL') {
      setFilteredMeetings(meetings);
    } else {
      setFilteredMeetings(meetings.filter(meeting => meeting.category === selectedCategory));
    }
  }, [selectedCategory, meetings]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  const deleteMeeting = async (meetingId) => {
    if (window.confirm("Are you sure you want to delete this meeting?")) {
      try {
        await meetingService.deleteMeeting(meetingId);
        Swal.fire("Deleted!", "Meeting has been deleted.", "success");
        fetchMeetings(); // Refresh the list
      } catch (error) {
        console.error("Error deleting meeting:", error);
        Swal.fire("Error", "Failed to delete meeting. Please try again.", "error");
      }
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="container mt-4">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading meetings...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Error Loading Meetings</h4>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchMeetings}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  console.log("Rendering MeetingsTable with:", { meetings, isVPEducation });

  // Debug: Show sample meeting structure
  if (meetings.length > 0) {
    console.log("Sample meeting structure:", meetings[0]);
    console.log("Sample meeting date type:", typeof meetings[0].date);
    console.log("Sample meeting startTime type:", typeof meetings[0].startTime);
    console.log("Sample meeting endTime type:", typeof meetings[0].endTime);
    console.log("Sample meeting date value:", meetings[0].date);
    console.log("Sample meeting startTime value:", meetings[0].startTime);
    console.log("Sample meeting endTime value:", meetings[0].endTime);
  }

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    return timeString;
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">
          <i className="fas fa-calendar me-2"></i>
          Meeting Management
        </h2>
        {isVPEducation && (
          <button
            className="btn btn-primary"
            onClick={() => navigate('/meetings/add')}
          >
            <i className="fas fa-plus me-1"></i>
            Add Meeting
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="mb-4">
        <div className="row">
          <div className="col-md-6">
            <label htmlFor="categoryFilter" className="form-label fw-bold">Filter by Category:</label>
            <select 
              id="categoryFilter" 
              className="form-select" 
              value={selectedCategory} 
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              {Object.entries(MEETING_CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredMeetings.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="fas fa-info-circle me-2"></i>
          No meetings found. Add your first meeting using the button above.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-header bg-light">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              All Meetings ({filteredMeetings.length})
            </h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Meeting ID</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Theme</th>
                    <th>Venue</th>
                    <th>Category</th>
                    <th>Status</th>
                    {isVPEducation && <th>Actions</th>}
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMeetings.map((meeting) => {
                    // Get current date and time
                    const now = new Date();
                    
                    // Validate and create meeting start and end times with error handling
                    let meetingStart, meetingEnd, status;
                    
                    try {
                      // Check if date and time are valid
                      if (!meeting.date || !meeting.startTime || !meeting.endTime) {
                        console.warn(`Meeting ${meeting.meetingId} has invalid date/time:`, meeting);
                        status = "Invalid";
                      } else {
                        // Create meeting start and end times with better parsing
                        let parsedStart, parsedEnd;
                        
                        // Handle different date formats
                        if (meeting.date.includes('T')) {
                          // If date already includes time (ISO format)
                          parsedStart = new Date(meeting.date);
                          parsedEnd = new Date(meeting.date);
                        } else {
                          // If separate date and time
                          const dateStr = meeting.date;
                          const startTimeStr = meeting.startTime;
                          const endTimeStr = meeting.endTime;
                          
                          // Try different time formats
                          let startTime, endTime;
                          
                          // Handle time with or without seconds
                          if (startTimeStr.includes(':')) {
                            const timeParts = startTimeStr.split(':');
                            if (timeParts.length === 2) {
                              startTime = `${startTimeStr}:00`;
                            } else {
                              startTime = startTimeStr;
                            }
                          } else {
                            startTime = startTimeStr;
                          }
                          
                          if (endTimeStr.includes(':')) {
                            const timeParts = endTimeStr.split(':');
                            if (timeParts.length === 2) {
                              endTime = `${endTimeStr}:00`;
                            } else {
                              endTime = endTimeStr;
                            }
                          } else {
                            endTime = endTimeStr;
                          }
                          
                          parsedStart = new Date(`${dateStr}T${startTime}`);
                          parsedEnd = new Date(`${dateStr}T${endTime}`);
                        }
                        
                        // Check if dates are valid
                        if (isNaN(parsedStart.getTime()) || isNaN(parsedEnd.getTime())) {
                          console.warn(`Meeting ${meeting.meetingId} has invalid date format:`, {
                            original: { date: meeting.date, startTime: meeting.startTime, endTime: meeting.endTime },
                            parsed: { parsedStart, parsedEnd }
                          });
                          status = "Invalid";
                        } else {
                          // Store the parsed dates for later use
                          meetingStart = parsedStart;
                          meetingEnd = parsedEnd;
                          
                          // Determine meeting status
                          if (now < meetingStart) {
                            status = "Upcoming";
                          } else if (now >= meetingStart && now <= meetingEnd) {
                            status = "Ongoing";
                          } else {
                            status = "Closed";
                          }
                        }
                      }
                    } catch (error) {
                      console.error(`Error processing meeting ${meeting.meetingId}:`, error, meeting);
                      status = "Error";
                    }

                    return (
                      <tr key={meeting.meetingId}>
                        <td>
                          <span className="badge bg-success text-white">
                            M{meeting.meetingId}
                          </span>
                        </td>
                        <td>{formatDate(meeting.date)}</td>
                        <td>
                          <div className="small">
                            <div><strong>Start:</strong> {formatTime(meeting.startTime)}</div>
                            <div><strong>End:</strong> {formatTime(meeting.endTime)}</div>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <i className="fas fa-lightbulb me-2 text-warning"></i>
                            <span className="fw-semibold">{meeting.theme || "No Theme"}</span>
                          </div>
                        </td>
                        <td>{meeting.venue || "N/A"}</td>
                        <td>
                          <span className="badge bg-info">
                            {MEETING_CATEGORY_LABELS[meeting.category] || meeting.category || 'Not Set'}
                          </span>
                        </td>
                        <td>
                          <span className={
                            status === "Upcoming" ? "badge bg-primary" :
                            status === "Ongoing" ? "badge bg-success" :
                            status === "Invalid" ? "badge bg-warning" :
                            status === "Error" ? "badge bg-danger" :
                            "badge bg-secondary"
                          }>{status}</span>
                        </td>
                        {isVPEducation && (
                          <td>
                            <div className="btn-group" role="group">
                              {status === "Closed" ? (
                                <>
                                  <Tooltip title="View Meeting" arrow>
                                    <IconButton
                                      component={Link}
                                      to={`/meetings/edit/${meeting.meetingId}`}
                                      color="secondary"
                                      size="small"
                                      sx={{ mr: 1 }}
                                    >
                                      <VisibilityIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Cannot delete closed meetings" arrow>
                                    <span>
                                      <IconButton
                                        color="error"
                                        size="small"
                                        disabled
                                      >
                                        <DeleteIcon fontSize="small" />
                                      </IconButton>
                                    </span>
                                  </Tooltip>
                                </>
                              ) : (
                                <>
                                  <Tooltip title="Edit Meeting" arrow>
                                    <IconButton
                                      component={Link}
                                      to={`/meetings/edit/${meeting.meetingId}`}
                                      color="primary"
                                      size="small"
                                      sx={{ mr: 1 }}
                                    >
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Delete Meeting" arrow>
                                    <IconButton
                                      color="error"
                                      size="small"
                                      onClick={() => deleteMeeting(meeting.meetingId)}
                                    >
                                      <DeleteIcon fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </>
                              )}
                            </div>
                          </td>
                        )}
                        <td className="text-center">
                          {status === "Upcoming" ? (
                            <Link
                              to={`/available-members/add?meetingId=${meeting.meetingId}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              <i className="fas fa-plus me-1"></i>
                              Add Availability
                            </Link>
                          ) : status === "Ongoing" ? (
                            <span className="badge bg-success">Ongoing</span>
                          ) : status === "Invalid" || status === "Error" ? (
                            <span className="badge bg-warning">Fix Required</span>
                          ) : (
                            <span className="badge bg-secondary">Closed</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MeetingsTable;
                  let parsedStart, parsedEnd;
                  
                  // Handle different date formats
                  if (meeting.date.includes('T')) {
                    // If date already includes time (ISO format)
                    parsedStart = new Date(meeting.date);
                    parsedEnd = new Date(meeting.date);
                  } else {
                    // If separate date and time
                    const dateStr = meeting.date;
                    const startTimeStr = meeting.startTime;
                    const endTimeStr = meeting.endTime;
                    
                    // Try different time formats
                    let startTime, endTime;
                    
                    // Handle time with or without seconds
                    if (startTimeStr.includes(':')) {
                      const timeParts = startTimeStr.split(':');
                      if (timeParts.length === 2) {
                        startTime = `${startTimeStr}:00`;
                      } else {
                        startTime = startTimeStr;
                      }
                    } else {
                      startTime = startTimeStr;
                    }
                    
                    if (endTimeStr.includes(':')) {
                      const timeParts = endTimeStr.split(':');
                      if (timeParts.length === 2) {
                        endTime = `${endTimeStr}:00`;
                      } else {
                        endTime = endTimeStr;
                      }
                    } else {
                      endTime = endTimeStr;
                    }
                    
                    parsedStart = new Date(`${dateStr}T${startTime}`);
                    parsedEnd = new Date(`${dateStr}T${endTime}`);
                  }
                  
                  // Check if dates are valid
                  if (isNaN(parsedStart.getTime()) || isNaN(parsedEnd.getTime())) {
                    console.warn(`Meeting ${meeting.meetingId} has invalid date format:`, {
                      original: { date: meeting.date, startTime: meeting.startTime, endTime: meeting.endTime },
                      parsed: { parsedStart, parsedEnd }
                    });
                    status = "Invalid";
                  } else {
                    // Store the parsed dates for later use
                    meetingStart = parsedStart;
                    meetingEnd = parsedEnd;
                    
                    // Determine meeting status
                    if (now < meetingStart) {
                      status = "Upcoming";
                    } else if (now >= meetingStart && now <= meetingEnd) {
                      status = "Ongoing";
                    } else {
                      status = "Closed";
                    }
                  }
                }
              } catch (error) {
                console.error(`Error processing meeting ${meeting.meetingId}:`, error, meeting);
                status = "Error";
              }

              // Debug logging with safe date handling
              console.log(`Meeting ${meeting.meetingId}:`, {
                date: meeting.date,
                startTime: meeting.startTime,
                endTime: meeting.endTime,
                now: now.toISOString(),
                meetingStart: meetingStart && !isNaN(meetingStart.getTime()) ? meetingStart.toISOString() : "Invalid",
                meetingEnd: meetingEnd && !isNaN(meetingEnd.getTime()) ? meetingEnd.toISOString() : "Invalid",
                status: status
              });

              const onRowClick = () => navigate(`/meetings/${meeting.meetingId}`);
              return (
                <tr 
                  key={meeting.meetingId}
                  onClick={onRowClick}
                  style={{ cursor: 'pointer' }}
                  className="align-middle"
                >
                  <td>{meeting.meetingId}</td>
                  <td>{meeting.date || "N/A"}</td>
                  <td>{meeting.startTime || "N/A"}</td>
                  <td>{meeting.endTime || "N/A"}</td>
                  <td>{meeting.theme || "N/A"}</td>
                  <td>{meeting.venue || "N/A"}</td>
                  <td>
                    <span className="badge bg-info">
                      {MEETING_CATEGORY_LABELS[meeting.category] || meeting.category || 'Not Set'}
                    </span>
                  </td>
                  {isVPEducation && (
                    <td onClick={(e) => e.stopPropagation()}>
                      {status === "Closed" ? (
                        <>
                          <Link
                            to={`/meetings/edit/${meeting.meetingId}`}
                            className="btn btn-outline-secondary btn-sm me-2"
                            title="View meeting details (read-only)"
                          >
                            View
                          </Link>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            disabled
                            title="Cannot delete closed meetings"
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <>
                          <Link
                            to={`/meetings/edit/${meeting.meetingId}`}
                            className="btn btn-primary btn-sm me-2"
                          >
                            Edit
                          </Link>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={(e) => { e.stopPropagation(); deleteMeeting(meeting.meetingId); }}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  )}
                  <td>
                    <span className={
                      status === "Upcoming" ? "badge bg-info fs-6 px-3 py-2" :
                      status === "Ongoing" ? "badge bg-success fs-6 px-3 py-2" :
                      status === "Invalid" ? "badge bg-warning fs-6 px-3 py-2" :
                      status === "Error" ? "badge bg-danger fs-6 px-3 py-2" :
                      "badge bg-secondary fs-6 px-3 py-2"
                    }>{status}</span>
                  </td>
                  <td className="text-center">
                    {status === "Upcoming" ? (
                      <Link
                        to={`/available-members/add?meetingId=${meeting.meetingId}`}
                        className="btn btn-primary btn-sm fw-bold"
                      >
                        ✚ Add Availability
                      </Link>
                    ) : status === "Ongoing" ? (
                      <span className="text-success fw-bold fs-6">🟢 Ongoing</span>
                    ) : status === "Invalid" || status === "Error" ? (
                      <span className="text-warning fw-bold fs-6">⚠️ Fix Required</span>
                    ) : (
                      <span className="text-muted fw-bold fs-6">🔴 Closed</span>
                    )}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="d-flex gap-2">
                      <Link to={`/assigned-roles/${meeting.meetingId}`} className="btn btn-outline-secondary btn-sm">
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default MeetingsTable;