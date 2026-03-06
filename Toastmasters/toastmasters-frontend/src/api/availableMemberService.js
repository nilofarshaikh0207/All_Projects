import axios from "axios";

const API_BASE_URL = "http://localhost:8080/available-members";

const availableMemberService = {
  getAllAvailableMembers: () => {
    return axios.get(`${API_BASE_URL}/getAllMembers`);
  },

  // Get only members who marked themselves as AVAILABLE (excluding UNAVAILABLE and TENTATIVE)
  getOnlyAvailableMembers: () => {
    console.log('🚨🚨🚨 [API SERVICE] NEW METHOD CALLED - getOnlyAvailableMembers() 🚨🚨🚨');
    console.log('[availableMemberService] Fetching only AVAILABLE members...');
    return axios.get(`${API_BASE_URL}/getAllMembers`).then(response => {
      const allMembers = response?.data?.data ?? response?.data ?? response ?? [];
      
      // Filter to only include AVAILABLE members
      const availableOnly = allMembers.filter(member => {
        const status = member.availabilityStatus || member.status;
        return status === 'AVAILABLE';
      });
      
      console.log('[availableMemberService] Filtered members:', {
        total: allMembers.length,
        availableOnly: availableOnly.length,
        filtered: allMembers.length - availableOnly.length
      });
      
      // Return in the same format as the original response
      return {
        ...response,
        data: Array.isArray(response?.data?.data) ? { data: availableOnly } : availableOnly
      };
    });
  },

  getAvailableMembersByMeeting: (meetingId) => {
    return axios.get(`${API_BASE_URL}/meeting/${meetingId}`);
  },

  // Robust variant: tries multiple ID formats and falls back to filtering all
  getAvailableMembersByMeetingRobust: async (meetingId) => {
    // Backend expects IDs in the form 'M12', 'M13', etc.
    const idM = String(meetingId).trim().toUpperCase().startsWith('M')
      ? String(meetingId).trim().toUpperCase()
      : `M${String(meetingId).trim()}`;

    console.log(`[availableMemberService] Trying to fetch available members for meeting: ${idM}`);

    // Since the backend controller doesn't have /meeting/{meetingId} endpoint,
    // we'll directly use the fallback approach
    try {
      console.log(`[availableMemberService] Fetching all members and filtering by meeting: ${idM}`);
      const allRes = await axios.get(`${API_BASE_URL}/getAllMembers`);
      const all = allRes?.data?.data ?? allRes?.data ?? [];
      const norm = (v) => String(v ?? '').trim().toUpperCase();
      const inputM = norm(idM);
      const filtered = (Array.isArray(all) ? all : []).filter(x => norm(x.meetingId) === inputM);
      console.log(`[availableMemberService] Found ${filtered.length} available members for meeting ${idM}`);
      return filtered;
    } catch (e) {
      console.warn('[availableMemberService] getAllMembers failed', e);
      return [];
    }
  },

  // Robust fetch by ID: tries multiple endpoint shapes and normalizes response
  getAvailableMemberById: async (id) => {
    const candidates = [
      `${API_BASE_URL}/${id}`,
      `${API_BASE_URL}/getById/${id}`,
      `${API_BASE_URL}/id/${id}`,
    ];
    // Try direct endpoints first
    for (const url of candidates) {
      try {
        const res = await axios.get(url);
        const data = res?.data?.data ?? res?.data ?? null;
        if (data && typeof data === 'object') return data;
      } catch (e) {
        if (e?.response?.status === 404) continue;
        // eslint-disable-next-line no-console
        console.warn('[availableMemberService] getById variant failed for', url, e);
      }
    }
    // Fallback: fetch all and find by id (support various id key names)
    try {
      const allRes = await axios.get(`${API_BASE_URL}/getAllMembers`);
      const all = allRes?.data?.data ?? allRes?.data ?? [];
      const idMatches = (obj, target) => {
        const keys = ['id', 'availableMemberId', 'availabilityId', 'memberAvailabilityId'];
        return keys.some(k => obj && obj[k] !== undefined && String(obj[k]) === String(target));
      };
      const match = (Array.isArray(all) ? all : []).find(x => idMatches(x, id));
      if (match) return match;
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('[availableMemberService] fallback getAllMembers in getById failed', e);
    }
    throw new Error('Available member not found');
  },

  addAvailableMember: (availableMember) => {
    console.log('[availableMemberService] Making POST request to:', `${API_BASE_URL}/add`);
    console.log('[availableMemberService] Request payload:', JSON.stringify(availableMember, null, 2));
    console.log('[availableMemberService] Request headers will include:', {
      'Content-Type': 'application/json'
    });
    
    return axios.post(`${API_BASE_URL}/add`, availableMember, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
  },

  updateAvailableMember: (id, availableMember) => {
    return axios.put(`${API_BASE_URL}/update/${id}`, availableMember);
  },

  deleteAvailableMember: (id) => {
    return axios.delete(`${API_BASE_URL}/delete/${id}`);
  },
};

export default availableMemberService;