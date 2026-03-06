import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import backoutService from "../../api/backoutService.js";
import availableMemberService from "../../api/availableMemberService.js";
import meetingService from "../../api/meetingservice.js";
import apiService from "../../api/api.js";

const BackoutTest = () => {
  const [availableMembers, setAvailableMembers] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [members, setMembers] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState("");

  useEffect(() => {
    fetchTestData();
  }, []);

  const fetchTestData = async () => {
    try {
      const [amRes, meetingsRes, membersRes] = await Promise.all([
        availableMemberService.getAllAvailableMembers(),
        meetingService.getAllMeetings(),
        apiService.getMembers()
      ]);

      setAvailableMembers(amRes.data.data || []);
      setMeetings(meetingsRes.data.data || []);
      setMembers(membersRes.data.data || []);
    } catch (error) {
      console.error("Error fetching test data:", error);
    }
  };

  const testBackoutCreation = async () => {
    if (!selectedAvailability) {
      Swal.fire("Error", "Please select an availability record", "error");
      return;
    }

    const availability = availableMembers.find(am => am.id === parseInt(selectedAvailability));
    if (!availability) {
      Swal.fire("Error", "Availability record not found", "error");
      return;
    }

    try {
      console.log("🧪 Testing backout creation for:", availability);
      
      // Update availability status to trigger backout
      const updatePayload = {
        meetingId: availability.meetingId,
        memberId: availability.memberId,
        availabilityStatus: "UNAVAILABLE",
        preferredRoleIds: []
      };

      console.log("📤 Sending update payload:", updatePayload);
      
      const response = await availableMemberService.updateAvailableMember(availability.id, updatePayload);
      console.log("📥 Update response:", response);

      Swal.fire({
        icon: "success",
        title: "Backout Test Completed",
        text: "Check the backend logs and database for backout creation",
        timer: 3000
      });

      // Refresh data
      fetchTestData();

    } catch (error) {
      console.error("❌ Error testing backout:", error);
      Swal.fire("Error", "Failed to test backout creation", "error");
    }
  };

  const checkBackouts = async () => {
    try {
      const response = await backoutService.getAllBackouts();
      console.log("📋 All backouts:", response.data);
      
      Swal.fire({
        icon: "info",
        title: "Backouts in Database",
        html: `<pre>${JSON.stringify(response.data, null, 2)}</pre>`,
        width: 600
      });
    } catch (error) {
      console.error("Error fetching backouts:", error);
      Swal.fire("Error", "Failed to fetch backouts", "error");
    }
  };

  return (
    <div className="container mt-4">
      <div className="card">
        <div className="card-header">
          <h5>🧪 Backout Testing Tool</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label">Select Availability Record to Test Backout</label>
              <select 
                className="form-control"
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
              >
                <option value="">Choose an availability record...</option>
                {availableMembers
                  .filter(am => am.availabilityStatus === "AVAILABLE")
                  .map(am => {
                    const member = members.find(m => m.memberId === am.memberId);
                    const meeting = meetings.find(m => m.meetingId === am.meetingId);
                    return (
                      <option key={am.id} value={am.id}>
                        {member?.memberName || `Member ${am.memberId}`} - 
                        {meeting?.date || am.meetingId} - 
                        Status: {am.availabilityStatus}
                      </option>
                    );
                  })}
              </select>
            </div>
            <div className="col-md-4 d-flex align-items-end gap-2">
              <button 
                className="btn btn-warning"
                onClick={testBackoutCreation}
                disabled={!selectedAvailability}
              >
                Test Backout
              </button>
              <button 
                className="btn btn-info"
                onClick={checkBackouts}
              >
                Check Backouts
              </button>
            </div>
          </div>

          <div className="mt-4">
            <h6>Debug Information:</h6>
            <ul className="list-unstyled">
              <li><strong>Available Members:</strong> {availableMembers.length}</li>
              <li><strong>Available Records:</strong> {availableMembers.filter(am => am.availabilityStatus === "AVAILABLE").length}</li>
              <li><strong>Meetings:</strong> {meetings.length}</li>
              <li><strong>Members:</strong> {members.length}</li>
            </ul>
          </div>

          <div className="alert alert-info mt-3">
            <strong>How to test:</strong>
            <ol>
              <li>Select an availability record that is currently "AVAILABLE"</li>
              <li>Click "Test Backout" to change it to "UNAVAILABLE"</li>
              <li>Check backend logs for backout creation</li>
              <li>Click "Check Backouts" to see if it was stored in database</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackoutTest;
