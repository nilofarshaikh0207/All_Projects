// src/api/assignedRoleService.js
import axios from "axios";

const API_BASE_URL = "http://localhost:8080/assigned_roles";

const assignedRoleService = {
  getAssignedRolesByMeeting: (meetingId) => {
    console.log('🔍 Fetching assigned roles for meeting ID:', meetingId);
    console.log('🔍 Meeting ID type:', typeof meetingId);
    
    // ALWAYS ensure meeting ID has M prefix - this is the ultimate fix
    const normalizedMeetingId = String(meetingId).startsWith('M') ? meetingId : `M${meetingId}`;
    console.log('🔍 Normalized meeting ID:', normalizedMeetingId);
    console.log('🔍 API URL:', `${API_BASE_URL}/meeting/${normalizedMeetingId}`);
    
    return axios.get(`${API_BASE_URL}/meeting/${normalizedMeetingId}`);
  },
  assignRole: async (roleAssignment) => {
    try {
      console.log('🚀 assignRole called with:', JSON.stringify(roleAssignment, null, 2));
      console.log('🚀 Meeting ID in payload:', roleAssignment.meetingId, 'Type:', typeof roleAssignment.meetingId);
      const response = await axios.post(API_BASE_URL, roleAssignment);
      console.log('Backend response:', response.data);
      return response;
    } catch (error) {
      const resp = error.response;
      const details = {
        message: error.message,
        status: resp?.status,
        statusText: resp?.statusText,
        url: resp?.config?.url,
        method: resp?.config?.method,
        responseData: resp?.data,
      };
      try {
        console.error('Error in assignRole (detailed):', JSON.stringify(details, null, 2));
      } catch (_) {
        console.error('Error in assignRole (raw):', details);
      }
      throw error;
    }
  },
  getMemberRoleHistory: (memberId) => {
    return axios.get(`${API_BASE_URL}/history/member/${memberId}?limit=3`);
  },
  // Fetch a larger window of assignments for a member (used by Member Profile)
  getMemberAssignments: (memberId, limit = 1000) => {
    const lim = Number.isFinite(limit) ? limit : 1000;
    return axios.get(`${API_BASE_URL}/history/member/${memberId}?limit=${lim}`);
  },
  getAvailableRolesForMeeting: (meetingId) => {
    return axios.get(`${API_BASE_URL}/available-roles/meeting/${meetingId}`);
  },
  deleteAssignedRole: async (assignmentId) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/${assignmentId}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting assigned role:', error);
      throw error;
    }
  }
};

export default assignedRoleService;