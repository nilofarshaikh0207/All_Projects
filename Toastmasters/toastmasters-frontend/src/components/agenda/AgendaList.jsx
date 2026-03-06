import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import meetingService from '../../api/meetingservice';
import agendaService from '../../api/agendaService';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';

const AgendaList = () => {
  const [meetings, setMeetings] = useState([]);
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [pastMeetings, setPastMeetings] = useState([]);
  const [selectedSourceMeeting, setSelectedSourceMeeting] = useState('');
  const [importing, setImporting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchMeetings();
  }, []);

  const toDateTime = (m) => {
    try {
      // Meeting date may be in different keys; normalize
      const raw = m.date || m.meetingDate || m.meeting_day || m.meetingDay;
      const startStr = m.startTime || m.start_time || m.time;
      if (!raw) return null;
      const dateStr = String(raw).trim();

      const buildFromYMD = (y, mo, d) => {
        const dt = new Date(Number(y), Number(mo) - 1, Number(d));
        return dt;
      };

      let dObj = new Date(dateStr);
      if (isNaN(dObj.getTime())) {
        // Try custom parsing for common formats
        const norm = dateStr.replace(/\//g, '-');
        const parts = norm.split('-');
        if (parts.length === 3) {
          if (parts[0].length === 4) {
            // YYYY-MM-DD
            dObj = buildFromYMD(parts[0], parts[1], parts[2]);
          } else if (parts[2].length === 4) {
            // DD-MM-YYYY
            dObj = buildFromYMD(parts[2], parts[1], parts[0]);
          }
        }
      }

      if (isNaN(dObj.getTime())) return null;

      if (startStr) {
        const [hh, mm] = String(startStr).split(':');
        dObj.setHours(parseInt(hh || 0, 10), parseInt(mm || 0, 10), 0, 0);
      }
      return dObj;
    } catch {
      return null;
    }
  };

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      const res = await meetingService.getAllMeetings();
      const data = res?.data?.data ?? res?.data ?? [];
      const list = Array.isArray(data) ? data : [];
      
      // Sort strictly by date/time descending (latest/newest first). Items without date go last.
      const sorted = list.sort((a, b) => {
        const dtA = toDateTime(a);
        const dtB = toDateTime(b);
        if (!dtA && !dtB) return 0;
        if (!dtA) return 1;
        if (!dtB) return -1;
        return dtB - dtA;
      });
      
      setMeetings(sorted);
      
      // Filter past meetings for import functionality
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      
      const pastMeetingsData = sorted.filter(meeting => {
        if (!meeting.date) return false;
        const meetingDate = new Date(meeting.date);
        meetingDate.setHours(0, 0, 0, 0);
        return meetingDate < currentDate;
      });
      
      setPastMeetings(pastMeetingsData);
    } catch (error) {
      console.error('Error fetching meetings:', error);
      Swal.fire('Error', 'Failed to fetch meetings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const [filteredPastMeetings, setFilteredPastMeetings] = useState([]);

  const handleImportAgenda = () => {
    if (!selectedMeetingId) {
      Swal.fire('Error', 'Please select a meeting first', 'error');
      return;
    }
    
    // Get the selected meeting
    const targetMeeting = meetings.find(m => m.meetingId === selectedMeetingId);
    if (!targetMeeting) {
      Swal.fire('Error', 'Selected meeting not found', 'error');
      return;
    }
    
    // Get target meeting's date
    const targetDate = toDateTime(targetMeeting);
    
    // Get current date for reference
    const currentDate = new Date();
    
    // Filter all meetings that are before the target meeting date and not the same meeting
    const meetingsBeforeTarget = meetings
      .filter(meeting => {
        if (meeting.meetingId === selectedMeetingId) return false; // Exclude the current meeting
        
        const meetingDate = toDateTime(meeting);
        return meetingDate < targetDate; // Include any meeting before the target date
      })
      .sort((a, b) => toDateTime(b) - toDateTime(a)); // Sort by date descending (newest first)
    
    if (meetingsBeforeTarget.length === 0) {
      Swal.fire({
        title: 'No Previous Meetings',
        text: 'There are no meetings scheduled before the selected meeting date.',
        icon: 'info',
        confirmButtonText: 'OK'
      });
      return;
    }
    
    setFilteredPastMeetings(meetingsBeforeTarget);
    setSelectedSourceMeeting('');
    setShowImportModal(true);
  };

  const handleCopyAgenda = async () => {
    if (!selectedSourceMeeting) {
      Swal.fire('Error', 'Please select a source meeting', 'error');
      return;
    }

    setImporting(true);
    try {
      await agendaService.copyAgenda(selectedSourceMeeting, selectedMeetingId);
      
      Swal.fire({
        title: 'Success!',
        text: 'Agenda has been imported successfully',
        icon: 'success',
        confirmButtonText: 'OK'
      });
      
      setShowImportModal(false);
      setSelectedSourceMeeting('');
    } catch (error) {
      console.error('Error copying agenda:', error);
      Swal.fire('Error', 'Failed to import agenda. Please try again.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const getMeetingDisplayTitle = (meeting) => {
    const date = new Date(meeting.date).toLocaleDateString();
    const theme = meeting.theme || 'No theme';
    return `${meeting.meetingId} - ${date} (${theme})`;
  };

  const selectedMeeting = meetings.find(m => m.meetingId === selectedMeetingId);

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">
          <i className="fas fa-clipboard-list me-2 text-primary"></i>
          Agenda Management
        </h2>
        <span className="text-muted small">Sorted: Latest → Oldest</span>
      </div>

      {/* Meeting Selector */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row align-items-center g-3">
            <div className="col-md-6">
              <label htmlFor="meetingSelect" className="form-label">
                Select Meeting:
              </label>
              <select
                id="meetingSelect"
                className="form-select"
                value={selectedMeetingId}
                onChange={(e) => setSelectedMeetingId(e.target.value)}
                disabled={loading}
              >
                <option value="">Choose a meeting...</option>
                {meetings.map((meeting) => {
                  const dt = toDateTime(meeting);
                  const now = new Date();
                  const isUpcoming = dt ? dt.getTime() >= now.getTime() : false;
                  const tag = isUpcoming ? 'Upcoming' : 'Past';
                  return (
                    <option key={meeting.meetingId} value={meeting.meetingId}>
                      [{tag}] {meeting.theme} — {meeting.date} ({meeting.startTime})
                    </option>
                  );
                })}
              </select>
              <div className="form-text">Newest meetings appear at the top.</div>
            </div>
            <div className="col-md-3">
              <label htmlFor="searchMeetingId" className="form-label">
                Search by Meeting ID:
              </label>
              <div className="input-group">
                <span className="input-group-text"><i className="fas fa-hashtag"></i></span>
                <input
                  id="searchMeetingId"
                  type="text"
                  className="form-control"
                  placeholder="e.g. 123"
                  value={searchId}
                  onChange={(e)=> setSearchId(e.target.value)}
                  onKeyDown={(e)=>{
                    if (e.key === 'Enter') {
                      const target = meetings.find(m => String(m.meetingId) === searchId.trim());
                      if (target) setSelectedMeetingId(target.meetingId);
                      else Swal.fire('Not found', `No meeting with ID ${searchId}`, 'info');
                    }
                  }}
                  disabled={loading}
                />
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={()=> setSearchId('')}
                  disabled={loading || !searchId}
                  title="Clear"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
              <div className="form-text">Type a Meeting ID and press Enter or click Find.</div>
            </div>
            <div className="col-md-3 d-flex align-items-end">
              <button
                className="btn btn-outline-primary w-100"
                disabled={loading || !searchId.trim()}
                onClick={() => {
                  const target = meetings.find(m => String(m.meetingId) === searchId.trim());
                  if (target) setSelectedMeetingId(target.meetingId);
                  else Swal.fire('Not found', `No meeting with ID ${searchId}`, 'info');
                }}
              >
                <i className="fas fa-search me-2"></i>Find Meeting
              </button>
            </div>
            {selectedMeeting && (
              <div className="col-md-6">
                <div className="meeting-info">
                  <h6 className="mb-1">Meeting Details:</h6>
                  <p className="mb-0 text-muted">
                    {(() => {
                      const dt = toDateTime(selectedMeeting);
                      const upcoming = dt && dt >= new Date();
                      const cls = `badge ${upcoming ? 'bg-success' : 'bg-secondary'} me-2`;
                      const label = upcoming ? 'Upcoming' : 'Past';
                      return <span className={cls}>{label}</span>;
                    })()}
                    <strong>Theme:</strong> {selectedMeeting.theme}<br />
                    <strong>Date:</strong> {selectedMeeting.date}<br />
                    <strong>Time:</strong> {selectedMeeting.startTime} - {selectedMeeting.endTime}<br />
                    <strong>Venue:</strong> {selectedMeeting.venue}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Action */}
      {selectedMeetingId && (
        <div className="card">
          <div className="card-body text-center">
            {user?.role?.toLowerCase() === 'vp education' ? (
              <div className="d-flex gap-2 justify-content-center flex-wrap">
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(`/agenda/complete/${selectedMeetingId}`)}
                >
                  <i className="fas fa-edit me-2"></i>View / Edit Complete Agenda
                </button>
                <button
                  className="btn btn-outline-success"
                  onClick={handleImportAgenda}
                  disabled={pastMeetings.length === 0}
                  title="Import agenda from a past meeting"
                >
                  <i className="fas fa-download me-2"></i>Import Agenda
                </button>
              </div>
            ) : (
              <button
                className="btn btn-outline-info"
                onClick={() => navigate(`/agenda/complete/${selectedMeetingId}`)}
              >
                <i className="fas fa-eye me-2"></i>View Complete Agenda
              </button>
            )}
          </div>
        </div>
      )}

      {/* Import Agenda Modal */}
      {showImportModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-download me-2 text-success"></i>
                  Import Agenda from Past Meeting
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowImportModal(false)}
                  disabled={importing}
                ></button>
              </div>
              <div className="modal-body">
                <div className="alert alert-info">
                  <i className="fas fa-info-circle me-2"></i>
                  <strong>Import Agenda:</strong> This will copy all agenda items from the selected past meeting to the current meeting. 
                  Any existing agenda items in the target meeting will be replaced.
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    <strong>Target Meeting:</strong>
                  </label>
                  <div className="form-control-plaintext bg-light p-2 rounded">
                    <i className="fas fa-calendar me-2 text-primary"></i>
                    {selectedMeetingId && getMeetingDisplayTitle(meetings.find(m => m.meetingId === selectedMeetingId))}
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="sourceMeeting" className="form-label">
                    <strong>Select Source Meeting (Past Meetings Only):</strong>
                  </label>
                  <select
                    id="sourceMeeting"
                    className="form-select"
                    value={selectedSourceMeeting}
                    onChange={(e) => setSelectedSourceMeeting(e.target.value)}
                    disabled={importing || filteredPastMeetings.length === 0}
                  >
                    <option value="">Choose a past meeting to copy from...</option>
                    {filteredPastMeetings.map(meeting => (
                      <option key={meeting.meetingId} value={meeting.meetingId}>
                        {getMeetingDisplayTitle(meeting)}
                      </option>
                    ))}
                  </select>
                  {filteredPastMeetings.length === 0 && (
                    <div className="alert alert-info mt-2">
                      <i className="fas fa-info-circle me-2"></i>
                      There are no past meetings available before the selected meeting date.
                    </div>
                  )}
                </div>

                {selectedSourceMeeting && (
                  <div className="alert alert-warning">
                    <i className="fas fa-exclamation-triangle me-2"></i>
                    <strong>Warning:</strong> This action will replace all existing agenda items in the target meeting. 
                    This action cannot be undone.
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowImportModal(false)}
                  disabled={importing}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleCopyAgenda}
                  disabled={!selectedSourceMeeting || importing}
                >
                  {importing ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Importing...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-download me-2"></i>
                      Import Agenda
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgendaList;
