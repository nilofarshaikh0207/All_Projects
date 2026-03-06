import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import assignedRoleService from '../../api/assignedRoleService';
import seMappingService from '../../api/seMappingService';

const RoleAssignmentModal = ({ 
  isOpen, 
  onClose, 
  meetingId, 
  memberId, 
  memberName, 
  meetingRoles = [], 
  allRoles = [], 
  assignedRoles = {}, 
  availableMembers = [], 
  allMembers = [],
  onRoleAssigned 
}) => {
  const [selectedRole, setSelectedRole] = useState('');
  const [showEvaluatorAssignment, setShowEvaluatorAssignment] = useState(false);
  const [showSpeakerAssignment, setShowSpeakerAssignment] = useState(false);
  const [selectedEvaluator, setSelectedEvaluator] = useState('');
  const [selectedSpeaker, setSelectedSpeaker] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingMappings, setExistingMappings] = useState([]);
  const [editingMapping, setEditingMapping] = useState(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setSelectedRole('');
      setShowEvaluatorAssignment(false);
      setShowSpeakerAssignment(false);
      setSelectedEvaluator('');
      setSelectedSpeaker('');
      setEditingMapping(null);
      fetchExistingMappings();
    }
  }, [isOpen, meetingId]);

  // Fetch existing Speaker-Evaluator mappings for this meeting
  const fetchExistingMappings = async () => {
    if (!meetingId) return;
    
    try {
      console.log('🔍 Fetching existing mappings for meeting:', meetingId);
      const response = await seMappingService.getMappingsForMeeting(meetingId);
      console.log('🔍 Mappings response:', response.data);
      setExistingMappings(response.data || []);
    } catch (error) {
      console.error('Error fetching existing mappings:', error);
      setExistingMappings([]);
    }
  };

  // Helper to normalize role IDs
  const normalizeRoleId = (id) => String(id ?? '').replace(/^R/i, '');

  // Helper to map assigned roleId back to base role
  const mapAssignedToBaseId = (assignedRoleId) => {
    const assignedStr = String(assignedRoleId);
    const mr = meetingRoles.find(mr => {
      const ids = [mr.meetingRoleId, mr.id, mr.roleInstanceId, String(mr.roleId)].filter(Boolean).map(String);
      return ids.includes(assignedStr);
    });
    if (mr) {
      const base = mr.baseRoleId || mr.roleId || mr.role?.roleId;
      return normalizeRoleId(base);
    }
    const baseRaw = assignedStr.includes('_') ? assignedStr.split('_')[0] : assignedStr;
    return normalizeRoleId(baseRaw);
  };

  // Check if role is Speaker role
  const isSpeakerRole = (roleId) => {
    const baseId = normalizeRoleId(roleId);
    const baseRole = allRoles.find(r => normalizeRoleId(r.roleId) === baseId);
    return baseRole?.roleName?.toLowerCase().includes('speaker') || baseId === '12';
  };

  // Check if role is Evaluator role
  const isEvaluatorRole = (roleId) => {
    const baseId = normalizeRoleId(roleId);
    const baseRole = allRoles.find(r => normalizeRoleId(r.roleId) === baseId);
    return baseRole?.roleName?.toLowerCase().includes('evaluator');
  };

  // Get available roles for assignment
  const getAvailableRoles = () => {
    const allAssignedRoles = Object.values(assignedRoles).flatMap(roles => roles);
    const norm = (v) => String(v ?? '').replace(/^R/i, '');

    // Group meeting roles by base role
    const groups = new Map();
    for (const mr of meetingRoles) {
      const baseIdRaw = mr.baseRoleId || mr.roleId || mr.role?.roleId;
      const baseId = norm(baseIdRaw);
      if (!baseId) continue;
      if (!groups.has(baseId)) {
        const baseRole = allRoles.find(r => norm(r.roleId) === baseId);
        const baseName = baseRole?.roleName || mr.role?.roleName || mr.roleName || 'Role';
        groups.set(baseId, { baseId, name: baseName, total: 0, assigned: 0 });
      }
      groups.get(baseId).total += 1;
    }

    // Count assigned roles
    for (const a of allAssignedRoles) {
      const assignedBase = mapAssignedToBaseId(a.roleId);
      const g = groups.get(assignedBase);
      if (g) g.assigned = (g.assigned || 0) + 1;
    }

    // Return roles with remaining slots
    const availableRoles = [];
    for (const g of groups.values()) {
      const remaining = Math.max((g.total || 0) - (g.assigned || 0), 0);
      if (remaining > 0) {
        availableRoles.push({
          baseId: g.baseId,
          name: g.name,
          remaining: remaining,
          total: g.total
        });
      }
    }

    return availableRoles.sort((a, b) => a.name.localeCompare(b.name));
  };

  // Get available members for evaluator assignment (with evaluator preference first)
  const getAvailableMembersForEvaluator = () => {
    const allAssignedMembers = Object.keys(assignedRoles);
    const availableForAssignment = availableMembers.filter(am => 
      am.memberId !== memberId && // Can't evaluate themselves
      String(am.availabilityStatus || '').toUpperCase() === 'AVAILABLE'
    );

    // Sort by evaluator preference and ensure proper member names
    return availableForAssignment.map(am => ({
      ...am,
      memberName: getMemberName(am.memberId) // Ensure proper name
    })).sort((a, b) => {
      const aHasEvaluatorPref = (a.preferredRoles || []).some(role => 
        role.roleName?.toLowerCase().includes('evaluator')
      );
      const bHasEvaluatorPref = (b.preferredRoles || []).some(role => 
        role.roleName?.toLowerCase().includes('evaluator')
      );
      
      if (aHasEvaluatorPref && !bHasEvaluatorPref) return -1;
      if (!aHasEvaluatorPref && bHasEvaluatorPref) return 1;
      return 0;
    });
  };

  // Get available members for speaker assignment (with speaker preference first)
  const getAvailableMembersForSpeaker = () => {
    const availableForAssignment = availableMembers.filter(am => 
      am.memberId !== memberId && // Can't be their own speaker
      String(am.availabilityStatus || '').toUpperCase() === 'AVAILABLE'
    );

    // Sort by speaker preference and ensure proper member names
    return availableForAssignment.map(am => ({
      ...am,
      memberName: getMemberName(am.memberId) // Ensure proper name
    })).sort((a, b) => {
      const aHasSpeakerPref = (a.preferredRoles || []).some(role => 
        role.roleName?.toLowerCase().includes('speaker')
      );
      const bHasSpeakerPref = (b.preferredRoles || []).some(role => 
        role.roleName?.toLowerCase().includes('speaker')
      );
      
      if (aHasSpeakerPref && !bHasSpeakerPref) return -1;
      if (!aHasSpeakerPref && bHasSpeakerPref) return 1;
      return 0;
    });
  };

  // Get member name by ID
  const getMemberName = (memberId) => {
    // First try to find in available members (has memberName)
    const availableMember = availableMembers.find(am => am.memberId === memberId);
    if (availableMember?.memberName) {
      return availableMember.memberName;
    }
    
    // Then try to find in all members (has name or memberName)
    const allMember = allMembers.find(m => m.memberId === memberId || m.id === memberId);
    if (allMember) {
      return allMember.memberName || allMember.name || `Member ${memberId}`;
    }
    
    return `Member ${memberId}`;
  };

  // Handle role selection
  const handleRoleSelection = (roleBaseId) => {
    setSelectedRole(roleBaseId);
    
    // Check if it's a speaker role to show evaluator assignment option
    if (isSpeakerRole(roleBaseId)) {
      setShowEvaluatorAssignment(true);
      setShowSpeakerAssignment(false);
    } else if (isEvaluatorRole(roleBaseId)) {
      setShowSpeakerAssignment(true);
      setShowEvaluatorAssignment(false);
    } else {
      setShowEvaluatorAssignment(false);
      setShowSpeakerAssignment(false);
    }
  };

  // Find first unassigned instance for a role
  const getFirstUnassignedInstanceId = (baseRoleId) => {
    console.log(`🎯 Modal getFirstUnassignedInstanceId called for:`, baseRoleId);
    
    const allAssignedRoles = Object.values(assignedRoles || {}).flatMap(roles => roles || []);
    const norm = (v) => String(v ?? '').replace(/^R/i, '');
    const targetBase = norm(baseRoleId);

    // Find all meeting role instances for this base role
    const candidates = meetingRoles.filter((mr) => {
      const mrBase = mr.baseRoleId || mr.roleId || mr.role?.roleId;
      const normalizedMrBase = norm(mrBase);
      return normalizedMrBase === targetBase;
    });

    console.log(`🎯 Modal found ${candidates.length} candidates:`, candidates.map(c => ({
      roleId: c.roleId,
      instanceNumber: c.instanceNumber,
      meetingRoleId: c.meetingRoleId,
      id: c.id
    })));

    if (candidates.length === 0) {
      console.log(`❌ Modal: No candidates found for ${baseRoleId}`);
      return null;
    }

    // Get assigned roles for this base role only
    const relevantAssignments = allAssignedRoles.filter(a => {
      const assignedBase = norm(a.roleId);
      return assignedBase === targetBase;
    });

    console.log(`🎯 Modal found ${relevantAssignments.length} relevant assignments:`, relevantAssignments.map(a => ({
      roleId: a.roleId,
      instanceNumber: a.instanceNumber,
      memberName: a.memberName
    })));

    // Build set of taken instance numbers
    const takenInstanceNumbers = new Set(
      relevantAssignments
        .map(a => a.instanceNumber)
        .filter(n => Number.isInteger(n) && n >= 1)
    );

    console.log(`🎯 Modal taken instance numbers:`, Array.from(takenInstanceNumbers));

    // Find first available instance
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      const instanceNumber = candidate.instanceNumber || (i + 1);
      
      console.log(`🎯 Modal checking candidate ${i + 1}:`, {
        instanceNumber,
        isTaken: takenInstanceNumbers.has(instanceNumber),
        candidate: {
          roleId: candidate.roleId,
          instanceNumber: candidate.instanceNumber,
          meetingRoleId: candidate.meetingRoleId
        }
      });
      
      if (!takenInstanceNumbers.has(instanceNumber)) {
        const result = candidate.meetingRoleId || candidate.id || candidate.roleInstanceId || candidate.roleId;
        console.log(`✅ Modal found available instance:`, result);
        return result;
      }
    }
    
    console.log(`❌ Modal: All instances are assigned`);
    return null; // All instances are assigned
  };

  // Get role name for display
  const getRoleName = (roleId) => {
    const baseId = normalizeRoleId(roleId);
    const baseRole = allRoles.find(r => normalizeRoleId(r.roleId) === baseId);
    return baseRole?.roleName || 'Role';
  };

  // Handle role assignment
  const handleAssignRole = async () => {
    if (!selectedRole) return;

    setLoading(true);
    try {
      // Get the first unassigned instance for this role
      const instanceId = getFirstUnassignedInstanceId(selectedRole);
      if (!instanceId) {
        Swal.fire("Info", "All instances for this role are already assigned.", "info");
        return;
      }

      // Check if member performed this role in the last 3 meetings
      try {
        const roleDisplay = getRoleName(selectedRole);
        const rl = String(roleDisplay || '').toLowerCase();
        // Check all roles, not just Speaker/Evaluator
        const isDupRestricted = true; // Apply warning to all roles
        
        if (isDupRestricted) {
          try {
            const hist = await assignedRoleService.getMemberRoleHistory(memberId);
            const list = Array.isArray(hist?.data) ? hist.data : [];
          
            const conflict = list.some(h => {
              // Check by role name (exact match)
              const nameOk = String(h.roleName || '').toLowerCase() === rl;
              if (nameOk) return true;
              
              // Check by base role ID
              const base = mapAssignedToBaseId(h.roleId);
              const baseMatch = String(base).replace(/^R/i, '') === String(selectedRole).replace(/^R/i, '');
              if (baseMatch) return true;
              
              // Additional check: if roleId matches directly
              const directMatch = String(h.roleId || '').replace(/^R/i, '') === String(selectedRole).replace(/^R/i, '');
              return directMatch;
            });
            
            if (conflict) {
              const result = await Swal.fire({
                title: 'Assign Recently Performed Role?',
                text: `${memberName} performed '${roleDisplay}' in one of the last 3 meetings. Do you still want to assign this role?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Yes, assign anyway',
                cancelButtonText: 'No, cancel'
              });
              
              if (!result.isConfirmed) {
                setLoading(false);
                return;
              }
            }
          } catch (historyError) {
            console.error('🔍 Error fetching member role history:', historyError);
          }
        }
      } catch (e) {
        console.warn('[handleAssignRole] recent-history precheck failed (continuing)', e);
      }

      // Assign the role
      await assignedRoleService.assignRole({
        meetingId: meetingId,
        memberId: memberId,
        roleId: instanceId
      });

      // If speaker role and evaluator selected, assign evaluator and create mapping
      if (isSpeakerRole(selectedRole) && selectedEvaluator) {
        // Find evaluator role instance
        const evaluatorRoles = meetingRoles.filter(mr => {
          const baseId = normalizeRoleId(mr.baseRoleId || mr.roleId || mr.role?.roleId);
          const matchingRole = allRoles.find(r => normalizeRoleId(r.roleId) === baseId);
          return matchingRole?.roleName?.toLowerCase().includes('evaluator');
        });

        if (evaluatorRoles.length > 0) {
          const evaluatorBaseId = normalizeRoleId(evaluatorRoles[0].baseRoleId || evaluatorRoles[0].roleId);
          const evaluatorInstanceId = getFirstUnassignedInstanceId(evaluatorBaseId);
          
          if (evaluatorInstanceId) {
            // Assign evaluator role
            await assignedRoleService.assignRole({
              meetingId: meetingId,
              memberId: selectedEvaluator,
              roleId: evaluatorInstanceId
            });

            // Create speaker-evaluator mapping
            await seMappingService.assignEvaluator(meetingId, memberId, selectedEvaluator);
          } else {
            // Show a more specific error message
            Swal.fire("Info", "No available evaluator roles found for this meeting.", "info");
            return;
          }
        } else {
          Swal.fire("Info", "No evaluator roles are defined for this meeting.", "info");
          return;
        }
      }

      // If evaluator role and speaker selected, assign speaker and create mapping
      if (isEvaluatorRole(selectedRole) && selectedSpeaker) {
        // Find speaker role instance
        const speakerRoles = meetingRoles.filter(mr => {
          const baseId = normalizeRoleId(mr.baseRoleId || mr.roleId || mr.role?.roleId);
          return allRoles.find(r => normalizeRoleId(r.roleId) === baseId)?.roleName?.toLowerCase().includes('speaker') || baseId === '12';
        });

        if (speakerRoles.length > 0) {
          const speakerInstanceId = getFirstUnassignedInstanceId(normalizeRoleId(speakerRoles[0].baseRoleId || speakerRoles[0].roleId));
          if (speakerInstanceId) {
            // Assign speaker role
            await assignedRoleService.assignRole({
              meetingId: meetingId,
              memberId: selectedSpeaker,
              roleId: speakerInstanceId
            });

            // Create speaker-evaluator mapping
            await seMappingService.assignEvaluator(meetingId, selectedSpeaker, memberId);
          }
        }
      }

      Swal.fire("Success", "Role(s) assigned successfully!", "success");
      onRoleAssigned();
      onClose();
    } catch (error) {
      console.error('Error assigning role:', error);
      Swal.fire("Error", "Failed to assign role. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle editing existing Speaker-Evaluator mapping
  const handleEditMapping = (mapping) => {
    setEditingMapping(mapping);
    setSelectedSpeaker(mapping.speakerId);
    setSelectedEvaluator(mapping.evaluatorId);
    setShowEvaluatorAssignment(true);
    setShowSpeakerAssignment(true);
  };

  // Handle updating existing mapping
  const handleUpdateMapping = async () => {
    if (!editingMapping || !selectedSpeaker || !selectedEvaluator) {
      Swal.fire("Error", "Please select both speaker and evaluator.", "error");
      return;
    }

    setLoading(true);
    try {
      // Remove old mapping
      await seMappingService.unassignEvaluator(meetingId, editingMapping.speakerId, editingMapping.evaluatorId);
      
      // Create new mapping
      await seMappingService.assignEvaluator(meetingId, selectedSpeaker, selectedEvaluator);

      Swal.fire("Success", "Speaker-Evaluator mapping updated successfully!", "success");
      setEditingMapping(null);
      fetchExistingMappings();
      onRoleAssigned();
    } catch (error) {
      console.error('Error updating mapping:', error);
      Swal.fire("Error", "Failed to update mapping. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle deleting existing mapping
  const handleDeleteMapping = async (mapping) => {
    const result = await Swal.fire({
      title: 'Delete Mapping?',
      text: `This will remove the Speaker-Evaluator assignment between ${mapping.speakerName} and ${mapping.evaluatorName}. Are you sure?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await seMappingService.unassignEvaluator(meetingId, mapping.speakerId, mapping.evaluatorId);
        Swal.fire("Deleted!", "Speaker-Evaluator mapping has been deleted.", "success");
        fetchExistingMappings();
        onRoleAssigned();
      } catch (error) {
        console.error('Error deleting mapping:', error);
        Swal.fire("Error", "Failed to delete mapping. Please try again.", "error");
      }
    }
  };

  if (!isOpen) return null;

  const availableRoles = getAvailableRoles();
  const availableMembersForEvaluator = getAvailableMembersForEvaluator();
  const availableMembersForSpeaker = getAvailableMembersForSpeaker();

  return (
    <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Assign Role to {memberName}</h5>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>
          <div className="modal-body">
            {/* Role Selection */}
            <div className="mb-4">
              <h6>Select Role</h6>
              <div className="row">
                {availableRoles.map(role => (
                  <div key={role.baseId} className="col-md-6 mb-2">
                    <button
                      className={`btn w-100 ${selectedRole === role.baseId ? 'btn-primary' : 'btn-outline-primary'}`}
                      onClick={() => handleRoleSelection(role.baseId)}
                    >
                      {role.name}
                      <br />
                      <small>({role.remaining}/{role.total} available)</small>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Existing Speaker-Evaluator Mappings */}
            {existingMappings.length > 0 && (
              <div className="mb-4">
                <h6>Existing Speaker-Evaluator Mappings</h6>
                <div className="table-responsive">
                  <table className="table table-sm table-striped">
                    <thead>
                      <tr>
                        <th>Speaker</th>
                        <th>Evaluator</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {existingMappings.map(mapping => (
                        <tr key={mapping.id}>
                          <td>{mapping.speakerName}</td>
                          <td>{mapping.evaluatorName}</td>
                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => handleEditMapping(mapping)}
                              disabled={loading}
                            >
                              <i className="fas fa-edit"></i> Edit
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeleteMapping(mapping)}
                              disabled={loading}
                            >
                              <i className="fas fa-trash"></i> Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {editingMapping && (
                  <div className="alert alert-info">
                    <i className="fas fa-info-circle me-2"></i>
                    Editing mapping: <strong>{editingMapping.speakerName}</strong> → <strong>{editingMapping.evaluatorName}</strong>
                  </div>
                )}
              </div>
            )}

            {/* Evaluator Assignment (shown when Speaker role is selected) */}
            {showEvaluatorAssignment && (
              <div className="mb-4">
                <h6>Assign Evaluator for this Speaker</h6>
                <p className="text-muted">Select a member to evaluate this speaker (optional)</p>
                <select 
                  className="form-select"
                  value={selectedEvaluator}
                  onChange={(e) => setSelectedEvaluator(e.target.value)}
                >
                  <option value="">No evaluator (assign later)</option>
                  {availableMembersForEvaluator.map(member => {
                    const hasEvaluatorPref = (member.preferredRoles || []).some(role => 
                      role.roleName?.toLowerCase().includes('evaluator')
                    );
                    return (
                      <option key={`eval-${member.memberId}`} value={member.memberId}>
                        {member.memberName} 
                        {hasEvaluatorPref && ' ⭐ (Prefers Evaluator)'}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Speaker Assignment (shown when Evaluator role is selected) */}
            {showSpeakerAssignment && (
              <div className="mb-4">
                <h6>Assign Speaker for this Evaluator</h6>
                <p className="text-muted">Select a member for this evaluator to evaluate (optional)</p>
                <select 
                  className="form-select"
                  value={selectedSpeaker}
                  onChange={(e) => setSelectedSpeaker(e.target.value)}
                >
                  <option value="">No speaker (assign later)</option>
                  {availableMembersForSpeaker.map(member => {
                    const hasSpeakerPref = (member.preferredRoles || []).some(role => 
                      role.roleName?.toLowerCase().includes('speaker')
                    );
                    return (
                      <option key={`speaker-${member.memberId}`} value={member.memberId}>
                        {member.memberName} 
                        {hasSpeakerPref && ' ⭐ (Prefers Speaker)'}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            
            {editingMapping ? (
              // Editing existing mapping
              <>
                <button 
                  type="button" 
                  className="btn btn-outline-secondary me-2" 
                  onClick={() => setEditingMapping(null)}
                  disabled={loading}
                >
                  Cancel Edit
                </button>
                <button 
                  type="button" 
                  className="btn btn-success" 
                  onClick={handleUpdateMapping}
                  disabled={!selectedSpeaker || !selectedEvaluator || loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Updating...
                    </>
                  ) : (
                    'Update Mapping'
                  )}
                </button>
              </>
            ) : (
              // Creating new assignment
              <button 
                type="button" 
                className="btn btn-primary" 
                onClick={handleAssignRole}
                disabled={!selectedRole || loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Assigning...
                  </>
                ) : (
                  'Assign Role'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleAssignmentModal;
