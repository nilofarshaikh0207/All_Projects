import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Alert, Spinner } from 'react-bootstrap';
import assignedRoleService from '../../api/assignedRoleService';

const RoleAssignmentsModal = ({ show, onHide, meetingId, meetingTheme }) => {
  const [roleAssignments, setRoleAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (show && meetingId) {
      fetchRoleAssignments();
    }
  }, [show, meetingId]);

  const fetchRoleAssignments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await assignedRoleService.getAssignedRolesByMeeting(meetingId);
      // The API returns data directly in response.data, not response.data.data
      const assignments = response.data || [];
      
      // Group roles by member
      const groupedByMember = assignments.reduce((acc, assignment) => {
        const memberName = assignment.memberName || 'Unknown Member';
        const roleName = assignment.roleName || assignment.roleType || 'Unknown Role';
        
        if (!acc[memberName]) {
          acc[memberName] = [];
        }
        acc[memberName].push(roleName);
        return acc;
      }, {});
      
      // Convert to array format for display
      const groupedAssignments = Object.entries(groupedByMember).map(([memberName, roles]) => ({
        memberName,
        roles: roles.join(', ')
      }));
      
      setRoleAssignments(groupedAssignments);
    } catch (error) {
      console.error('Error fetching role assignments:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        url: error.config?.url,
        message: error.message
      });
      setError(`Failed to load role assignments: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  };


  return (
    <Modal show={show} onHide={onHide} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>
          <i className="fas fa-users-cog me-2"></i>
          Role Assignments
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {meetingTheme && (
          <div className="mb-3">
            <h6 className="text-muted">
              <i className="fas fa-lightbulb me-2"></i>
              Meeting: {meetingTheme} (ID: {meetingId})
            </h6>
          </div>
        )}

        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="primary" />
            <p className="mt-2">Loading role assignments...</p>
          </div>
        ) : error ? (
          <Alert variant="danger">
            <i className="fas fa-exclamation-triangle me-2"></i>
            {error}
          </Alert>
        ) : roleAssignments.length === 0 ? (
          <Alert variant="info">
            <i className="fas fa-info-circle me-2"></i>
            No role assignments found for this meeting.
          </Alert>
        ) : (
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead className="table-dark">
                <tr>
                  <th>Member Name</th>
                  <th>Assigned Roles</th>
                </tr>
              </thead>
              <tbody>
                {roleAssignments.map((assignment, index) => (
                  <tr key={assignment.memberName || index}>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="fas fa-user me-2 text-primary"></i>
                        <span className="fw-semibold">{assignment.memberName}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-dark">{assignment.roles}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}

        {roleAssignments.length > 0 && (
          <div className="mt-3">
            <small className="text-muted">
              <i className="fas fa-info-circle me-1"></i>
              Total assignments: {roleAssignments.length}
            </small>
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default RoleAssignmentsModal;
