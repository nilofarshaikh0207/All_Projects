import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import awardsService from '../../api/awardsService.js';
import meetingService from '../../api/meetingservice.js';
import api from '../../api/api.js';

const EditAward = () => {
  const navigate = useNavigate();
  const { memberId, meetingId } = useParams();
  const [formData, setFormData] = useState({
    awardName: ''
  });
  const [currentAward, setCurrentAward] = useState(null);
  const [memberName, setMemberName] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    fetchAwardData();
  }, [memberId, meetingId]);

  const fetchAwardData = async () => {
    setDataLoading(true);
    try {
      // Fetch all awards and find the specific one
      const [awardsRes, membersRes, meetingsRes] = await Promise.all([
        awardsService.getAllAwards(),
        api.getMembers(),
        meetingService.getAllMeetings()
      ]);

      const awards = awardsRes?.data?.data || [];
      const members = membersRes?.data?.data || [];
      const meetings = meetingsRes?.data?.data || [];

      // Find the specific award
      const award = awards.find(a => 
        a.memberId === parseInt(memberId) && a.meetingId === meetingId
      );

      if (!award) {
        Swal.fire('Error', 'Award not found.', 'error').then(() => {
          navigate('/awards');
        });
        return;
      }

      setCurrentAward(award);
      setFormData({
        awardName: award.awardName || ''
      });

      // Find member name
      const member = members.find(m => 
        (m.memberId || m.id) === parseInt(memberId)
      );
      setMemberName(member?.memberName || member?.name || `Member ${memberId}`);

      // Find meeting title
      const meeting = meetings.find(m => 
        (m.meetingId || m.id) === meetingId
      );
      if (meeting) {
        const date = new Date(meeting.date).toLocaleDateString();
        setMeetingTitle(`${meeting.meetingId} - ${date}`);
      } else {
        setMeetingTitle(meetingId);
      }

    } catch (error) {
      console.error('Error fetching award data:', error);
      Swal.fire('Error', 'Failed to load award data.', 'error').then(() => {
        navigate('/awards');
      });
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

    setLoading(true);
    try {
      const updateData = {
        awardName: formData.awardName.trim()
      };

      await awardsService.updateAward(parseInt(memberId), meetingId, updateData);
      
      Swal.fire({
        title: 'Success!',
        text: 'Award has been updated successfully.',
        icon: 'success',
        confirmButtonText: 'OK'
      }).then(() => {
        navigate('/awards');
      });
    } catch (error) {
      console.error('Error updating award:', error);
      let errorMessage = 'Failed to update award. Please try again.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      Swal.fire('Error', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (dataLoading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading award data...</p>
      </div>
    );
  }

  if (!currentAward) {
    return (
      <div className="container mt-4">
        <div className="alert alert-warning">
          Award not found.
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow">
            <div className="card-header bg-warning text-dark">
              <h4 className="mb-0">
                <i className="fas fa-edit me-2"></i>Edit Award
              </h4>
            </div>
            <div className="card-body">
              {/* Award Info */}
              <div className="alert alert-info">
                <h6 className="alert-heading">Award Information</h6>
                <div className="row">
                  <div className="col-md-6">
                    <strong>Member:</strong> {memberName}
                  </div>
                  <div className="col-md-6">
                    <strong>Meeting:</strong> {meetingTitle}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="mb-4">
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
                    placeholder="Enter award name"
                    required
                  />
                  <div className="form-text">
                    Examples: Best Speaker, Best Evaluator, Most Improved, Table Topics Winner
                  </div>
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
                    className="btn btn-warning"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                        Updating...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save me-2"></i>Update Award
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

export default EditAward;
