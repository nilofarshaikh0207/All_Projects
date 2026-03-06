import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import awardsService from '../../api/awardsService.js';
import meetingService from '../../api/meetingservice.js';
import api from '../../api/api.js';

const AddAward = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    awardName: '',
    memberId: '',
    meetingId: ''
  });
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setDataLoading(true);
    try {
      const [meetingsRes, membersRes] = await Promise.all([
        meetingService.getAllMeetings(),
        api.getMembers()
      ]);

      const allMeetingsData = Array.isArray(meetingsRes?.data?.data) ? meetingsRes.data.data : [];
      const allMembersData = Array.isArray(membersRes?.data?.data) ? membersRes.data.data : [];

      // Filter to show only past meetings (meetings that have already occurred)
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0); // Set to start of today for accurate comparison
      
      const pastMeetings = allMeetingsData.filter(meeting => {
        if (!meeting.date) return false;
        const meetingDate = new Date(meeting.date);
        meetingDate.setHours(0, 0, 0, 0); // Set to start of meeting day
        return meetingDate < currentDate; // Only past meetings
      });

      console.log('All meetings:', allMeetingsData);
      console.log('Past meetings only:', pastMeetings);

      setMeetings(pastMeetings);
      setMembers(allMembersData);
    } catch (error) {
      console.error('Error fetching data:', error);
      Swal.fire('Error', 'Failed to load meetings and members data.', 'error');
    } finally {
      setDataLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.awardName.trim()) {
      Swal.fire('Error', 'Please enter an award name.', 'error');
      return;
    }
    
    if (!formData.memberId) {
      Swal.fire('Error', 'Please select a member.', 'error');
      return;
    }
    
    if (!formData.meetingId) {
      Swal.fire('Error', 'Please select a meeting.', 'error');
      return;
    }

    setLoading(true);
    try {
      const awardData = {
        awardName: formData.awardName.trim(),
        memberId: parseInt(formData.memberId),
        meetingId: formData.meetingId
      };

      await awardsService.addAward(awardData);
      
      Swal.fire({
        title: 'Success!',
        text: 'Award has been added successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      }).then(() => {
        navigate('/awards');
      });
    } catch (error) {
      console.error('Error adding award:', error);
      let errorMessage = 'Failed to add award. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message?.includes('Member not found')) {
        errorMessage = 'Selected member not found.';
      } else if (error.message?.includes('Meeting not found')) {
        errorMessage = 'Selected meeting not found.';
      }
      
      Swal.fire('Error', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getMeetingTitle = (meeting) => {
    const date = new Date(meeting.date).toLocaleDateString();
    return `${meeting.meetingId} - ${date} (${meeting.theme || 'No theme'})`;
  };

  if (dataLoading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading form data...</p>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h4 className="mb-0">
                <i className="fas fa-trophy me-2"></i>Add New Award
              </h4>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="awardName" className="form-label">
                    Award Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="awardName"
                    name="awardName"
                    value={formData.awardName}
                    onChange={handleInputChange}
                    placeholder="Enter award name (e.g., Best Speaker, Best Evaluator)"
                    required
                  />
                  <div className="form-text">
                    Examples: Best Speaker, Best Evaluator, Most Improved, Table Topics Winner
                  </div>
                </div>

                <div className="mb-3">
                  <label htmlFor="meetingId" className="form-label">
                    Meeting <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    id="meetingId"
                    name="meetingId"
                    value={formData.meetingId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a meeting</option>
                    {meetings.map(meeting => (
                      <option key={meeting.meetingId || meeting.id} value={meeting.meetingId || meeting.id}>
                        {getMeetingTitle(meeting)}
                      </option>
                    ))}
                  </select>
                  {meetings.length === 0 && (
                    <div className="form-text text-warning">
                      No past meetings available. Awards can only be given for completed meetings.
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label htmlFor="memberId" className="form-label">
                    Award Winner <span className="text-danger">*</span>
                  </label>
                  <select
                    className="form-select"
                    id="memberId"
                    name="memberId"
                    value={formData.memberId}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select a member</option>
                    {members.map(member => (
                      <option key={member.memberId || member.id} value={member.memberId || member.id}>
                        {member.memberName || member.name} ({member.memberId || member.id})
                      </option>
                    ))}
                  </select>
                  {members.length === 0 && (
                    <div className="form-text text-warning">
                      No members available. Please add members first.
                    </div>
                  )}
                </div>

                <div className="d-flex justify-content-between">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigate('/awards')}
                    disabled={loading}
                  >
                    <i className="fas fa-arrow-left me-2"></i>Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading || meetings.length === 0 || members.length === 0}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Adding...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>Add Award
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddAward;
