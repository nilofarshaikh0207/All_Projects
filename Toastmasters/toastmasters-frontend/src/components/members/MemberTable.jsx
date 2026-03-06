import React, { useEffect, useState } from "react";
import apiService from "../../api/api.js";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Tooltip } from '@mui/material';

function MembersTable() {
  const [members, setMembers] = useState([]);
  const { isVPEducation } = useAuth();

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      const response = await apiService.getMembers();
      setMembers(response.data.data);
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  const deleteMember = async (id) => {
    if (window.confirm("Are you sure you want to delete this member?")) {
      try {
        await apiService.deleteMember(id);
        fetchMembers(); // refresh after delete
      } catch (error) {
        console.error("Error deleting member:", error);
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

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">
          <i className="fas fa-users me-2"></i>
          Member Management
        </h2>
        {isVPEducation && (
          <button
            className="btn btn-primary"
            onClick={() => window.location.href = '/members/add'}
          >
            <i className="fas fa-plus me-1"></i>
            Add Member
          </button>
        )}
      </div>

      {members.length === 0 ? (
        <div className="alert alert-info text-center">
          <i className="fas fa-info-circle me-2"></i>
          No members found. Add your first member using the button above.
        </div>
      ) : (
        <div className="card shadow-sm">
          <div className="card-header bg-light">
            <h5 className="mb-0">
              <i className="fas fa-list me-2"></i>
              All Members ({members.length})
            </h5>
          </div>
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Member ID</th>
                    <th>Membership ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Contact</th>
                    <th>Gender</th>
                    <th>Date of Birth</th>
                    <th>Joining Date</th>
                    {isVPEducation && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.memberId}>
                      <td>
                        <span className="badge bg-primary text-white">
                          M{member.memberId}
                        </span>
                      </td>
                      <td>
                        <span className="badge bg-info text-white">
                          {member.membershipId || "N/A"}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <i className="fas fa-user me-2 text-primary"></i>
                          <span className="fw-semibold">{member.memberName}</span>
                        </div>
                      </td>
                      <td>{member.email || "N/A"}</td>
                      <td>{member.contact || "N/A"}</td>
                      <td>
                        {member.gender ? (
                          <span className="badge bg-secondary">
                            {member.gender}
                          </span>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td>{formatDate(member.dob)}</td>
                      <td>{formatDate(member.joiningDate)}</td>
                      {isVPEducation && (
                        <td>
                          <div className="btn-group" role="group">
                            <Tooltip title="Edit Member" arrow>
                              <IconButton
                                component={Link}
                                to={`/members/edit/${member.memberId}`}
                                color="primary"
                                size="small"
                                sx={{ mr: 1 }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Member" arrow>
                              <IconButton
                                color="error"
                                size="small"
                                onClick={() => deleteMember(member.memberId)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MembersTable;