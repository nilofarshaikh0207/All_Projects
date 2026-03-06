import React, { useState, useEffect } from 'react';
import { Modal, Button, Table, Badge, Alert, Form, Row, Col } from 'react-bootstrap';
import gemOfMonthService from '../../api/gemOfMonthService';

const AddGemModal = ({ show, onHide, selectedMonth, onGemAdded }) => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (show && selectedMonth) {
      loadMembersForMonth();
    }
  }, [show, selectedMonth]);

  const loadMembersForMonth = async () => {
    if (!selectedMonth) return;
    
    try {
      setLoading(true);
      setError('');
      
      const [year, month] = selectedMonth.split('-');
      let membersData = [];
      
      try {
        membersData = await gemOfMonthService.getMembersByMonth(parseInt(year), parseInt(month));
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
        [...membersData].sort((a, b) => b.dayCount - a.dayCount) : [];
      
      setMembers(sortedMembers);
      
    } catch (err) {
      console.error('Unexpected error loading members:', err);
      setError('Failed to load member data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setShowConfirmation(true);
  };

  const confirmSelection = async () => {
    if (!selectedMember || !selectedMonth) return;
    
    try {
      const [year, month] = selectedMonth.split('-');
      const gemData = {
        month: `${year}-${month.padStart(2, '0')}-01`, // First day of selected month
        memberId: selectedMember.memberId,
        memberName: selectedMember.memberName,
        dayCount: selectedMember.dayCount
      };
      
      await gemOfMonthService.selectGemOfMonth(gemData);
      setShowConfirmation(false);
      onGemAdded();
      onHide();
      
    } catch (err) {
      console.error('Error selecting gem:', err);
      setError('Failed to select Gem of the Month. Please try again.');
      setShowConfirmation(false);
    }
  };

  const getBadgeVariant = (count) => {
    if (count >= 4) return 'success';
    if (count >= 2) return 'primary';
    return 'secondary';
  };

  const getMonthLabel = () => {
    if (!selectedMonth) return '';
    const [year, month] = selectedMonth.split('-');
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  return (
    <>
      <Modal show={show && !showConfirmation} onHide={onHide} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="fas fa-crown me-2 text-warning"></i>
            Add Gem of the Month - {getMonthLabel()}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="alert alert-info">
            <i className="fas fa-info-circle me-2"></i>
            Select a member to be the Gem of the Month for {getMonthLabel()}. 
            Members are ranked by their meeting attendance and participation.
          </div>

          {loading ? (
            <div className="text-center py-4">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2">Loading members...</p>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Member</th>
                    <th>Meetings Attended</th>
                    <th>Roles Played</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {members.length > 0 ? (
                    members.map((member, index) => (
                      <tr key={member.memberId}>
                        <td>{index + 1}</td>
                        <td>
                          <strong>{member.memberName}</strong>
                        </td>
                        <td>
                          <Badge bg={getBadgeVariant(member.dayCount)}>
                            {member.dayCount} {member.dayCount === 1 ? 'meeting' : 'meetings'}
                          </Badge>
                        </td>
                        <td>
                          {member.rolesPlayed?.map((role, idx) => (
                            <Badge key={idx} bg="info" className="me-1 mb-1">
                              {role}
                            </Badge>
                          ))}
                        </td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleSelectMember(member)}
                            disabled={member.isGemOfMonth}
                          >
                            {member.isGemOfMonth ? 'Already Selected' : 'Select as Gem'}
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="text-center py-4">
                        No member data available for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Confirmation Modal */}
      <Modal show={showConfirmation} onHide={() => setShowConfirmation(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Selection</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to select <strong>{selectedMember?.memberName}</strong> as the Gem of the Month for {getMonthLabel()}?</p>
          <p className="mb-0">
            <strong>Meetings Attended:</strong> {selectedMember?.dayCount}
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmation(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmSelection}>
            Confirm Selection
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default AddGemModal;
