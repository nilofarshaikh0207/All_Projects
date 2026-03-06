import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import guestService from "../../api/guestService.js";
import meetingService from "../../api/meetingservice.js";
import availableMemberService from "../../api/availableMemberService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import GuestModal from "./GuestModal.jsx";

const GuestManagement = () => {
  const [guests, setGuests] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [selectedMeeting, setSelectedMeeting] = useState("");
  const [filteredGuests, setFilteredGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [viewMode, setViewMode] = useState("all"); // "all" or "meeting"
  const { isVPEducation } = useAuth();

  useEffect(() => {
    if (isVPEducation) {
      fetchInitialData();
    }
  }, [isVPEducation]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchGuests(),
        fetchMeetings()
      ]);
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGuests = async () => {
    try {
      const response = await guestService.getAllGuests();
      const guestData = response.data.data || [];
      setGuests(guestData);
      
      if (viewMode === "all") {
        setFilteredGuests(guestData);
      }
    } catch (error) {
      console.error("Error fetching guests:", error);
      Swal.fire("Error", "Failed to fetch guests", "error");
    }
  };

  const fetchMeetings = async () => {
    try {
      const response = await meetingService.getAllMeetings();
      const meetingData = response.data.data || [];
      // Sort meetings by date (newest first)
      const sortedMeetings = meetingData.sort((a, b) => new Date(b.date) - new Date(a.date));
      setMeetings(sortedMeetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
    }
  };

  const fetchGuestsForMeeting = async (meetingId) => {
    try {
      setLoading(true);
      
      // Get all available members for the meeting
      const availableResponse = await availableMemberService.getAvailableMembersByMeetingRobust(meetingId);
      const availableMembers = availableResponse || [];
      
      // Filter for guests only
      const meetingGuests = [];
      for (const am of availableMembers) {
        const guest = guests.find(g => g.memberId === am.memberId);
        if (guest) {
          meetingGuests.push({
            ...guest,
            availabilityStatus: am.availabilityStatus,
            availabilityId: am.id
          });
        }
      }
      
      setFilteredGuests(meetingGuests);
    } catch (error) {
      console.error("Error fetching guests for meeting:", error);
      setFilteredGuests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleMeetingChange = (e) => {
    const meetingId = e.target.value;
    setSelectedMeeting(meetingId);
    
    if (meetingId) {
      setViewMode("meeting");
      fetchGuestsForMeeting(meetingId);
    } else {
      setViewMode("all");
      setFilteredGuests(guests);
    }
  };

  const handleDeleteGuest = async (guestId, guestName) => {
    const result = await Swal.fire({
      title: "Delete Guest?",
      text: `Are you sure you want to delete ${guestName}? This will remove them from all meetings.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete!"
    });

    if (result.isConfirmed) {
      try {
        await guestService.deleteGuest(guestId);
        Swal.fire("Deleted!", "Guest has been deleted.", "success");
        fetchGuests(); // Refresh the list
      } catch (error) {
        console.error("Error deleting guest:", error);
        Swal.fire("Error", "Failed to delete guest", "error");
      }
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

  const getStatusBadge = (status) => {
    switch (status?.toUpperCase()) {
      case "AVAILABLE":
        return <span className="badge bg-success">Available</span>;
      case "UNAVAILABLE":
      case "NOT_AVAILABLE":
        return <span className="badge bg-danger">Not Available</span>;
      case "TENTATIVE":
        return <span className="badge bg-warning text-dark">Tentative</span>;
      default:
        return <span className="badge bg-secondary">Not Responded</span>;
    }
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
            <i className="fas fa-user-friends me-2 text-info"></i>
            Guest Management
          </h2>
          <p className="text-muted mb-0">Manage guests and view their meeting participation</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setShowGuestModal(true)}
        >
          <i className="fas fa-plus me-1"></i>
          Add New Guest
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-6">
              <label className="form-label">Filter by Meeting</label>
              <select
                className="form-control"
                value={selectedMeeting}
                onChange={handleMeetingChange}
              >
                <option value="">All Guests</option>
                {meetings.map(meeting => (
                  <option key={meeting.meetingId} value={meeting.meetingId}>
                    {formatDate(meeting.date)} - {meeting.theme || "No Theme"}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <div className="d-flex gap-2">
                <button
                  className={`btn ${viewMode === "all" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => {
                    setViewMode("all");
                    setSelectedMeeting("");
                    setFilteredGuests(guests);
                  }}
                >
                  <i className="fas fa-users me-1"></i>
                  All Guests ({guests.length})
                </button>
                {selectedMeeting && (
                  <button
                    className={`btn ${viewMode === "meeting" ? "btn-info" : "btn-outline-info"}`}
                    onClick={() => {
                      if (selectedMeeting) {
                        setViewMode("meeting");
                        fetchGuestsForMeeting(selectedMeeting);
                      }
                    }}
                  >
                    <i className="fas fa-calendar me-1"></i>
                    Meeting Guests ({filteredGuests.length})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Guest List */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading guests...</p>
        </div>
      ) : filteredGuests.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="fas fa-info-circle me-2"></i>
          {viewMode === "meeting" 
            ? "No guests found for the selected meeting." 
            : "No guests found. Add your first guest using the button above."
          }
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-header bg-light">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              {viewMode === "meeting" 
                ? `Guests for Selected Meeting (${filteredGuests.length})`
                : `All Guests (${filteredGuests.length})`
              }
            </h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Guest ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Contact</th>
                    <th>Gender</th>
                    <th>Date Added</th>
                    {viewMode === "meeting" && <th>Availability</th>}
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((guest) => (
                    <tr key={guest.memberId}>
                      <td>
                        <span className="badge bg-info text-white">
                          G{guest.memberId}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className="fas fa-user-friends me-2 text-info"></i>
                          <span className="fw-semibold">{guest.memberName}</span>
                        </div>
                      </td>
                      <td>{guest.email || "N/A"}</td>
                      <td>{guest.contact || "N/A"}</td>
                      <td>
                        {guest.gender ? (
                          <span className="badge bg-secondary">
                            {guest.gender}
                          </span>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td>{formatDate(guest.joiningDate)}</td>
                      {viewMode === "meeting" && (
                        <td>{getStatusBadge(guest.availabilityStatus)}</td>
                      )}
                      <td>
                        <div className="btn-group" role="group">
                          <Link
                            to={`/members/edit/${guest.memberId}`}
                            className="btn btn-sm btn-outline-primary"
                            title="Edit Guest"
                          >
                            <i className="fas fa-edit"></i>
                          </Link>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDeleteGuest(guest.memberId, guest.memberName)}
                            title="Delete Guest"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Guest Modal */}
      <GuestModal
        show={showGuestModal}
        onClose={() => setShowGuestModal(false)}
        title="Add New Guest"
        onGuestAdded={() => {
          fetchGuests(); // Refresh the list
        }}
      />
    </div>
  );
};

export default GuestManagement;
