import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Badge, Alert, Form, Row, Col } from 'react-bootstrap';
import gemOfMonthService from '../../api/gemOfMonthService';
import { useAuth } from '../../context/AuthContext';

const EditGemModal = ({ show, onHide, gem, onGemUpdated }) => {
  const { isVPEducation } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (show && gem) {
      loadMembersForMonth();
      // Pre-select the current gem member
      setSelectedMember({
        memberId: gem.memberId,
        memberName: gem.memberName,
        dayCount: gem.dayCount
      });
    }
  }, [show, gem]);

  const loadMembersForMonth = async () => {
    if (!gem?.month) return;
    
    try {
      setLoading(true);
      setError('');
      
      const date = new Date(gem.month);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      
      let membersData = [];
      
      try {
        membersData = await gemOfMonthService.getMembersByMonth(year, month);
        console.log('Members data loaded for month:', membersData);
      } catch (membersError) {
        console.error('Error loading members data:', membersError);
        // Fallback to the general endpoint
        try {
          membersData = await gemOfMonthService.getGemsOfLastMonth();
          console.log('Fallback data loaded:', membersData);
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
          setError('Unable to load member data. Please try again later.');
        }
      }
      
      // Sort members by day count in descending order
      const sortedMembers = Array.isArray(membersData) ? 
        [...membersData].sort((a, b) => (b.dayCount || 0) - (a.dayCount || 0)) : [];
      
      setMembers(sortedMembers);
      
    } catch (err) {
      console.error('Unexpected error loading members:', err);
      setError('Failed to load member data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleMemberSelect = (member) => {
    setSelectedMember(member);
  };

  const handleUpdateGem = async () => {
    if (!selectedMember) {
      setError('Please select a member');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const updatedGemData = {
        month: gem.month,
        memberId: selectedMember.memberId,
        memberName: selectedMember.memberName,
        dayCount: selectedMember.dayCount || 0
      };

      await gemOfMonthService.updateGemOfMonth(updatedGemData);
      setSuccess('Gem of the Month updated successfully!');
      setTimeout(() => {
        onGemUpdated();
        onHide();
      }, 1500);
      
    } catch (err) {
      console.error('Error updating gem:', err);
      setError('Failed to update Gem of the Month. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMember) {
      setShowConfirmation(true);
    }
  };

  const handleClose = () => {
    setError('');
    setSuccess('');
    setSelectedMember(null);
    setShowConfirmation(false);
    onHide();
  };

  const renderMemberRow = (member) => {
    const isSelected = selectedMember?.memberId === member.memberId;
    return (
      <tr 
        key={member.memberId} 
        className={isSelected ? 'table-active' : ''}
        onClick={() => handleMemberSelect(member)}
        style={{ cursor: 'pointer' }}
      >
        <td>
          <Form.Check 
            type="radio"
            name="memberSelect"
            checked={isSelected}
            onChange={() => handleMemberSelect(member)}
            onClick={(e) => e.stopPropagation()}
          />
        </td>
        <td>{member.memberName}</td>
        <td className="text-center">
          <Badge bg="primary">{member.dayCount || 0}</Badge>
        </td>
        <td>
          {member.rolesPlayed?.map((role, idx) => (
            <Badge key={idx} bg="info" className="me-1">
              {role.roleName}
            </Badge>
          )) || 'No roles'}
        </td>
      </tr>
    );
  };

  return (
    <>
      <Modal show={show} onHide={handleClose} size="lg">
        <Modal.Header closeButton className="bg-light">
          <Modal.Title className="text-primary">
            <i className="fas fa-edit me-2"></i>
            Edit Gem of the Month
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            
            <div className="mb-3">
              <h5>
                <i className="fas fa-calendar-alt me-2 text-primary"></i>
                {gem ? new Date(gem.month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : ''}
              </h5>
              <p className="text-muted">Select a member to be the Gem of the Month</p>
            </div>

            {loading ? (
              <div className="text-center my-4">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading members...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <Table hover className="align-middle">
                  <thead className="table-light">
                    <tr>
                      <th style={{ width: '40px' }}></th>
                      <th>Member</th>
                      <th className="text-center" style={{ width: '120px' }}>Meetings</th>
                      <th>Roles Played</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.length > 0 ? (
                      members.map(member => renderMemberRow(member))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-4 text-muted">
                          <i className="fas fa-user-friends fa-2x mb-2 d-block"></i>
                          No members found for this month
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer className="bg-light">
            <Button variant="outline-secondary" onClick={handleClose} disabled={loading}>
              <i className="fas fa-times me-2"></i>
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading || !selectedMember}
            >
              <i className="fas fa-save me-2"></i>
              Update Gem
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Confirmation Modal */}
      <Modal show={showConfirmation} onHide={() => setShowConfirmation(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Update</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to update the Gem of the Month to {selectedMember?.memberName}?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmation(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateGem} disabled={loading}>
            {loading ? 'Updating...' : 'Yes, Update'}
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default EditGemModal;
