import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import awardsService from '../../api/awardsService.js';
import meetingService from '../../api/meetingservice.js';
import api from '../../api/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

const AwardsList = () => {
  const [awards, setAwards] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMeeting, setSelectedMeeting] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [error, setError] = useState(null);
  const { isVPEducation } = useAuth();

  // Error boundary effect
  useEffect(() => {
    const handleError = (error) => {
      console.error('Global error caught in AwardsList:', error);
      setError(error.message);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection in AwardsList:', event.reason);
      setError(event.reason?.message || 'An unexpected error occurred');
    });

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleError);
    };
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      // Fetch awards, meetings, and members in parallel
      const [awardsRes, meetingsRes, membersRes] = await Promise.all([
        awardsService.getAllAwards().catch(() => ({ data: [] })),
        meetingService.getAllMeetings().catch(() => ({ data: { data: [] } })),
        api.getMembers().catch(() => ({ data: { data: [] } }))
      ]);

      console.log('Awards response:', awardsRes);
      console.log('Meetings response:', meetingsRes);
      console.log('Members response:', membersRes);

      // Handle different response structures - awards are directly in data array
      const awardsData = Array.isArray(awardsRes?.data) ? awardsRes.data : (awardsRes?.data?.data || []);
      const allMeetingsData = meetingsRes?.data?.data || meetingsRes?.data || [];
      const membersData = membersRes?.data?.data || membersRes?.data || [];

      // Filter to show only past meetings (meetings that have already occurred)
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0); // Set to start of today for accurate comparison
      
      const pastMeetings = allMeetingsData.filter(meeting => {
        if (!meeting.date) return false;
        const meetingDate = new Date(meeting.date);
        meetingDate.setHours(0, 0, 0, 0); // Set to start of meeting day
        return meetingDate < currentDate; // Only past meetings
      });

      console.log('Processed awards data:', awardsData);
      console.log('All meetings data:', allMeetingsData);
      console.log('Past meetings only:', pastMeetings);
      console.log('Processed members data:', membersData);

      setAwards(Array.isArray(awardsData) ? awardsData : []);
      setMeetings(Array.isArray(pastMeetings) ? pastMeetings : []);
      setMembers(Array.isArray(membersData) ? membersData : []);
    } catch (error) {
      console.error('Error fetching initial data:', error);
      Swal.fire('Error', 'Failed to load data. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async () => {
    setLoading(true);
    try {
      let filteredAwards = [];
      
      if (selectedMeeting && selectedMember) {
        // Filter by both meeting and member (client-side since no specific API)
        const allAwards = await awardsService.getAllAwards();
        const allAwardsData = Array.isArray(allAwards?.data) ? allAwards.data : (allAwards?.data?.data || []);
        filteredAwards = allAwardsData.filter(award => 
          award.meetingId === selectedMeeting && award.memberId === parseInt(selectedMember)
        );
      } else if (selectedMeeting) {
        const response = await awardsService.getAwardsByMeeting(selectedMeeting);
        filteredAwards = Array.isArray(response?.data) ? response.data : (response?.data?.data || []);
      } else if (selectedMember) {
        const response = await awardsService.getAwardsByMember(parseInt(selectedMember));
        filteredAwards = Array.isArray(response?.data) ? response.data : (response?.data?.data || []);
      } else {
        const response = await awardsService.getAllAwards();
        filteredAwards = Array.isArray(response?.data) ? response.data : (response?.data?.data || []);
      }

      setAwards(filteredAwards);
    } catch (error) {
      console.error('Error filtering awards:', error);
      if (error.response?.status === 404 || error.message?.includes('No awards found')) {
        setAwards([]);
      } else {
        Swal.fire('Error', 'Failed to filter awards. Please try again.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSelectedMeeting('');
    setSelectedMember('');
    fetchInitialData();
  };

  const handleDeleteAward = async (award) => {
    try {
      console.log('handleDeleteAward called with:', award);
      
      if (!award) {
        console.error('Award is null or undefined');
        Swal.fire('Error', 'Invalid award data.', 'error');
        return;
      }

      if (!award.memberId || !award.meetingId) {
        console.error('Missing required award data:', { memberId: award.memberId, meetingId: award.meetingId });
        Swal.fire('Error', 'Award is missing required information (member ID or meeting ID).', 'error');
        return;
      }

      const memberName = getMemberName(award.memberId);
      console.log('Member name resolved to:', memberName);
      
      const result = await Swal.fire({
        title: 'Delete Award',
        text: `Are you sure you want to delete the award "${award.awardName}" for ${memberName}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!'
      });

      if (result.isConfirmed) {
        console.log('User confirmed deletion');
        
        console.log('Attempting to delete award:', {
          memberId: award.memberId,
          meetingId: award.meetingId,
          awardName: award.awardName
        });
        
        const response = await awardsService.deleteAward(award.memberId, award.meetingId);
        console.log('Delete response:', response);
        
        Swal.fire('Deleted!', 'Award has been deleted successfully.', 'success');
        
        // Refresh the list
        console.log('Refreshing awards list...');
        await fetchInitialData();
      } else {
        console.log('User cancelled deletion');
      }
    } catch (error) {
      console.error('Error in handleDeleteAward:', error);
      console.error('Award details:', award);
      console.error('Error stack:', error.stack);
      
      let errorMessage = 'Failed to delete award. Please try again.';
      if (error.response?.status === 500) {
        errorMessage = 'Server error occurred. Please check if the award exists and try again.';
      } else if (error.response?.status === 404) {
        errorMessage = 'Award not found. It may have already been deleted.';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }
      
      Swal.fire('Error', errorMessage, 'error');
    }
  };

  const getMemberName = (memberId) => {
    const member = members.find(m => m.memberId === memberId || m.id === memberId);
    return member?.memberName || member?.name || `Member ${memberId}`;
  };

  const getMeetingTitle = (meetingId) => {
    const meeting = meetings.find(m => m.meetingId === meetingId || m.id === meetingId);
    if (meeting) {
      const date = new Date(meeting.date).toLocaleDateString();
      const theme = meeting.theme || meeting.meetingTheme || 'No theme';
      return `${meeting.meetingId} - ${date} (${theme})`;
    }
    return meetingId;
  };

  const getMeetingDisplayForCard = (meetingId) => {
    const meeting = meetings.find(m => m.meetingId === meetingId || m.id === meetingId);
    if (meeting) {
      const date = new Date(meeting.date).toLocaleDateString();
      const theme = meeting.theme || meeting.meetingTheme || 'No theme';
      return {
        id: meeting.meetingId || meeting.id,
        date: date,
        theme: theme
      };
    }
    // If meeting not found in filtered list, it might be a future meeting
    return {
      id: meetingId,
      date: 'N/A',
      theme: 'Meeting not available (may be future meeting)'
    };
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading awards...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Error in Awards Component</h4>
          <p>{error}</p>
          <button 
            className="btn btn-outline-danger" 
            onClick={() => {
              setError(null);
              fetchInitialData();
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <style>
        {`
          .award-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(255, 215, 0, 0.3) !important;
            border-color: #ffa500 !important;
          }
          
          .award-card {
            position: relative;
            overflow: hidden;
          }
          
          .award-card::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
            transform: rotate(45deg);
            transition: all 0.6s;
            opacity: 0;
          }
          
          .award-card:hover::before {
            animation: shine 0.6s ease-in-out;
          }
          
          @keyframes shine {
            0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateX(100%) translateY(100%) rotate(45deg); opacity: 0; }
          }
        `}
      </style>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          <span className="me-2" style={{ fontSize: '2rem' }}>🏆</span>
          Awards Management
        </h2>
        {isVPEducation && (
          <Link to="/awards/add" className="btn btn-primary btn-lg">
            <span className="me-2">🏆</span>Add Award
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            <i className="fas fa-filter me-2"></i>Filter Awards
          </h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label">Meeting</label>
              <select 
                className="form-select"
                value={selectedMeeting}
                onChange={(e) => setSelectedMeeting(e.target.value)}
              >
                <option value="">All Past Meetings</option>
                {meetings.map(meeting => (
                  <option key={meeting.meetingId || meeting.id} value={meeting.meetingId || meeting.id}>
                    {getMeetingTitle(meeting.meetingId || meeting.id)}
                  </option>
                ))}
              </select>
              {meetings.length === 0 && (
                <div className="form-text text-warning">
                  No past meetings available.
                </div>
              )}
            </div>
            <div className="col-md-4">
              <label className="form-label">Member</label>
              <select 
                className="form-select"
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
              >
                <option value="">All Members</option>
                {members.map(member => (
                  <option key={member.memberId || member.id} value={member.memberId || member.id}>
                    {member.memberName || member.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <div className="btn-group w-100">
                <button className="btn btn-outline-primary" onClick={handleFilter}>
                  <i className="fas fa-search me-2"></i>Filter
                </button>
                <button className="btn btn-outline-secondary" onClick={clearFilters}>
                  <i className="fas fa-times me-2"></i>Clear
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Awards Grid */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h5 className="mb-0">🏆 Awards Gallery ({awards.length})</h5>
        <div className="d-flex gap-2">
          <span className="badge bg-primary fs-6">{awards.length} Awards</span>
        </div>
      </div>

      {awards.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <span style={{ fontSize: '4rem' }}>🏆</span>
          </div>
          <h4 className="text-muted mb-3">No Awards Found</h4>
          <p className="text-muted mb-4">
            {selectedMeeting || selectedMember 
              ? 'No awards match your current filters.' 
              : 'No awards have been added yet. Start recognizing excellence!'
            }
          </p>
          {isVPEducation && (
            <Link to="/awards/add" className="btn btn-primary btn-lg">
              <span className="me-2">🏆</span>Add First Award
            </Link>
          )}
        </div>
      ) : (
        <div className="row g-4">
          {awards.map((award, index) => {
            const memberName = getMemberName(award.memberId);
            const meetingInfo = getMeetingDisplayForCard(award.meetingId);
            
            return (
              <div className="col-lg-4 col-md-6 col-sm-12" key={`${award.memberId}-${award.meetingId}-${index}`}>
                <div className="card h-100 shadow-sm border-0 award-card" style={{ 
                  background: 'linear-gradient(135deg, #fff9c4 0%, #fff 100%)',
                  border: '2px solid #ffd700 !important',
                  transition: 'all 0.3s ease'
                }}>
                  <div className="card-body d-flex flex-column">
                    {/* Trophy Header */}
                    <div className="text-center mb-3">
                      <span style={{ 
                        fontSize: '3rem', 
                        filter: 'drop-shadow(2px 2px 4px rgba(255,215,0,0.3))' 
                      }}>
                        🏆
                      </span>
                    </div>

                    {/* Award Name */}
                    <div className="text-center mb-3">
                      <h5 className="card-title fw-bold text-dark mb-0" style={{ 
                        color: '#b8860b !important',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                      }}>
                        {award.awardName}
                      </h5>
                    </div>

                    {/* Winner Info */}
                    <div className="text-center mb-3 flex-grow-1">
                      <div className="mb-2">
                        <span className="badge bg-success fs-6 px-3 py-2">
                          🎉 Winner: {memberName}
                        </span>
                      </div>
                      
                      <div className="mb-2">
                        <small className="text-muted">
                          <strong>Meeting:</strong> {meetingInfo.id}
                        </small>
                      </div>
                      
                      <div className="mb-2">
                        <small className="text-muted">
                          <strong>Date:</strong> {meetingInfo.date}
                        </small>
                      </div>

                      <div>
                        <small className="text-muted">
                          <strong>Theme:</strong> <em>{meetingInfo.theme}</em>
                        </small>
                      </div>
                    </div>

                    {/* Actions */}
                    {isVPEducation && (
                      <div className="text-center mt-auto">
                        <div className="btn-group btn-group-sm">
                          <Link
                            to={`/awards/edit/${award.memberId}/${award.meetingId}`}
                            className="btn btn-outline-primary"
                            title="Edit Award"
                            onClick={() => {
                              console.log('Edit button clicked for award:', award);
                              console.log('Edit URL:', `/awards/edit/${award.memberId}/${award.meetingId}`);
                            }}
                          >
                            <i className="fas fa-edit me-1"></i>Edit
                          </Link>
                          <button
                            className="btn btn-outline-danger"
                            onClick={(e) => {
                              e.preventDefault();
                              console.log('Delete button clicked for award:', award);
                              handleDeleteAward(award);
                            }}
                            title="Delete Award"
                          >
                            <i className="fas fa-trash me-1"></i>Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Decorative Elements */}
                  <div className="position-absolute top-0 start-0 p-2">
                    <span style={{ fontSize: '1rem', opacity: 0.3 }}>⭐</span>
                  </div>
                  <div className="position-absolute top-0 end-0 p-2">
                    <span style={{ fontSize: '1rem', opacity: 0.3 }}>⭐</span>
                  </div>
                  <div className="position-absolute bottom-0 start-0 p-2">
                    <span style={{ fontSize: '0.8rem', opacity: 0.2 }}>🎊</span>
                  </div>
                  <div className="position-absolute bottom-0 end-0 p-2">
                    <span style={{ fontSize: '0.8rem', opacity: 0.2 }}>🎊</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AwardsList;
