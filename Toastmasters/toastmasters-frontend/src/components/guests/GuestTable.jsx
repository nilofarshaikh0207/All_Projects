import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import guestService from "../../api/guestService.js";
import { useAuth } from "../../context/AuthContext.jsx";
import GuestModal from "./GuestModal.jsx";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Tooltip } from '@mui/material';

const GuestTable = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const { isVPEducation } = useAuth();

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async () => {
    try {
      setLoading(true);
      const response = await guestService.getAllGuests();
      setGuests(response.data.data || []);
    } catch (error) {
      console.error("Error fetching guests:", error);
      Swal.fire("Error", "Failed to fetch guests", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGuest = async (guestId, guestName) => {
    const result = await Swal.fire({
      title: "Delete Guest?",
      text: `Are you sure you want to delete ${guestName}? This action cannot be undone.`,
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
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">
          <i className="fas fa-user-friends me-2"></i>
          Guest Management
        </h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowGuestModal(true)}
        >
          <i className="fas fa-plus me-1"></i>
          Add Guest
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-2">Loading guests...</p>
        </div>
      ) : guests.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="fas fa-info-circle me-2"></i>
          No guests found. Add your first guest using the button above.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-header bg-light">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              All Guests ({guests.length})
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
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {guests.map((guest) => (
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
                      <td>
                        <div className="btn-group" role="group">
                          <Tooltip title="Edit Guest" arrow>
                            <IconButton
                              component={Link}
                              to={`/members/edit/${guest.memberId}`}
                              color="primary"
                              size="small"
                              sx={{ mr: 1 }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Delete Guest" arrow>
                            <IconButton
                              color="error"
                              size="small"
                              onClick={() => handleDeleteGuest(guest.memberId, guest.memberName)}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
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

export default GuestTable;
