import React, { useState } from "react";
import Swal from "sweetalert2";
import guestService from "../../api/guestService.js";

const GuestModal = ({ 
  show, 
  onClose, 
  onGuestAdded, 
  meetingId = null, 
  title = "Add Guest" 
}) => {
  const [guest, setGuest] = useState({
    memberName: "",
    email: "",
    contact: "",
    address: "",
    gender: "",
    role: "GUEST", // Fixed as GUEST
    password: "", // Optional password for guests
    mentorId: null
  });
  
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setGuest(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const guestData = {
        ...guest,
        dob: guest.dob || "1990-01-01" // Default DOB if not provided
      };

      console.log("Adding guest:", guestData);
      
      let response;
      if (meetingId) {
        // Add guest and automatically mark as available for meeting
        response = await guestService.addGuestToMeeting(guestData, meetingId);
      } else {
        // Just add guest to system
        response = await guestService.addGuest(guestData);
      }
      
      const addedGuest = response.data.data;

      Swal.fire({
        icon: "success",
        title: "Guest Added Successfully!",
        text: meetingId 
          ? "Guest has been added and marked as available for the meeting."
          : "Guest has been added to the system.",
        timer: 2000,
        showConfirmButton: false
      });

      // Reset form
      setGuest({
        memberName: "",
        email: "",
        contact: "",
        address: "",
        gender: "",
        role: "GUEST",
        password: "",
        mentorId: null
      });

      // Call callback if provided
      if (onGuestAdded) {
        onGuestAdded(addedGuest);
      }

      onClose();
    } catch (error) {
      console.error("Error adding guest:", error);
      let errorMessage = "Failed to add guest. Please try again.";
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status === 400) {
        errorMessage = "Invalid guest data. Please check all fields.";
      } else if (error.response?.status === 409) {
        errorMessage = "A member with this email already exists.";
      }

      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              <i className="fas fa-user-plus me-2"></i>
              {title}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={loading}
            ></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="alert alert-info">
                <i className="fas fa-info-circle me-2"></i>
                <strong>Guest Information:</strong> Guests will be added with role "GUEST" and can participate in meetings.
                {meetingId && " This guest will be automatically marked as available for the selected meeting."}
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="guestName" className="form-label">
                    <i className="fas fa-user me-1"></i>
                    Guest Name *
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="guestName"
                    name="memberName"
                    value={guest.memberName}
                    onChange={handleChange}
                    required
                    placeholder="Enter guest's full name"
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="guestEmail" className="form-label">
                    <i className="fas fa-envelope me-1"></i>
                    Email *
                  </label>
                  <input
                    type="email"
                    className="form-control"
                    id="guestEmail"
                    name="email"
                    value={guest.email}
                    onChange={handleChange}
                    required
                    placeholder="guest@example.com"
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="guestContact" className="form-label">
                    <i className="fas fa-phone me-1"></i>
                    Contact Number *
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    id="guestContact"
                    name="contact"
                    value={guest.contact}
                    onChange={handleChange}
                    required
                    placeholder="+1 234 567 8900"
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="guestGender" className="form-label">
                    <i className="fas fa-venus-mars me-1"></i>
                    Gender
                  </label>
                  <select
                    className="form-control"
                    id="guestGender"
                    name="gender"
                    value={guest.gender}
                    onChange={handleChange}
                    disabled={loading}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-12">
                  <label htmlFor="guestAddress" className="form-label">
                    <i className="fas fa-map-marker-alt me-1"></i>
                    Address
                  </label>
                  <textarea
                    className="form-control"
                    id="guestAddress"
                    name="address"
                    value={guest.address}
                    onChange={handleChange}
                    rows="2"
                    placeholder="Enter guest's address (optional)"
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="guestDob" className="form-label">
                    <i className="fas fa-calendar me-1"></i>
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    id="guestDob"
                    name="dob"
                    value={guest.dob}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label">
                    <i className="fas fa-user-tag me-1"></i>
                    Role
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    value="GUEST"
                    readOnly
                    style={{ backgroundColor: "#e9ecef" }}
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="guestPassword" className="form-label">
                    <i className="fas fa-lock me-1"></i>
                    Password (Optional)
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="guestPassword"
                    name="password"
                    value={guest.password}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onClose}
                disabled={loading}
              >
                <i className="fas fa-times me-1"></i>
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Adding Guest...
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus me-1"></i>
                    Add Guest
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GuestModal;
