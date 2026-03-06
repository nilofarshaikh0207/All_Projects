import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api/members"; // Using same endpoint as members
const AVAILABLE_MEMBERS_URL = "http://localhost:8080/available-members";

const guestService = {
  // Add a guest (uses the same member API but with role "GUEST")
  addGuest: (guestData) => {
    const payload = {
      ...guestData,
      role: "GUEST",
      joiningDate: guestData.joiningDate || new Date().toISOString().split('T')[0],
      password: guestData.password || "guest123", // Default password if not provided
      mentorId: null // Guests don't have mentors
    };
    
    console.log('[guestService] Adding guest:', payload);
    return axios.post(`${API_BASE_URL}/add`, payload);
  },

  // Get all guests (filter members by role "GUEST")
  getAllGuests: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getMembers`);
      const allMembers = response.data.data || [];
      const guests = allMembers.filter(member => member.role === "GUEST");
      
      console.log('[guestService] Found guests:', guests.length);
      return {
        ...response,
        data: {
          ...response.data,
          data: guests
        }
      };
    } catch (error) {
      console.error('[guestService] Error fetching guests:', error);
      throw error;
    }
  },

  // Add guest to a specific meeting (automatically mark as available)
  addGuestToMeeting: async (guestData, meetingId) => {
    try {
      // First add the guest as a member
      const guestResponse = await guestService.addGuest(guestData);
      const addedGuest = guestResponse.data.data;

      // Then add them to available members for the meeting
      if (meetingId && addedGuest.memberId) {
        const availabilityData = {
          meetingId: meetingId,
          memberId: addedGuest.memberId,
          availabilityStatus: "AVAILABLE",
          preferredRoleIds: []
        };

        await axios.post(`${AVAILABLE_MEMBERS_URL}/add`, availabilityData);
        console.log('[guestService] Guest added to meeting availability');
      }

      return guestResponse;
    } catch (error) {
      console.error('[guestService] Error adding guest to meeting:', error);
      throw error;
    }
  },

  // Update guest information
  updateGuest: (guestId, guestData) => {
    const payload = {
      ...guestData,
      role: "GUEST", // Ensure role remains as GUEST
      mentorId: null // Guests don't have mentors
    };
    
    console.log('[guestService] Updating guest:', guestId, payload);
    return axios.patch(`${API_BASE_URL}/updateMember/${guestId}`, payload);
  },

  // Delete guest
  deleteGuest: (guestId) => {
    console.log('[guestService] Deleting guest:', guestId);
    return axios.delete(`${API_BASE_URL}/deleteMember/${guestId}`);
  },

  // Get guest by ID
  getGuestById: (guestId) => {
    console.log('[guestService] Fetching guest by ID:', guestId);
    return axios.get(`${API_BASE_URL}/getMemberById/${guestId}`);
  },

  // Get guests for a specific meeting with their availability status
  getGuestsForMeeting: async (meetingId) => {
    try {
      // Get all available members for the meeting
      const availableResponse = await axios.get(`${AVAILABLE_MEMBERS_URL}/getAllMembers`);
      const availableMembers = availableResponse.data.data || availableResponse.data || [];
      
      // Filter for this meeting
      const meetingMembers = availableMembers.filter(am => 
        String(am.meetingId).replace(/^M/i, '') === String(meetingId).replace(/^M/i, '')
      );

      // Get all members to check roles
      const membersResponse = await axios.get(`${API_BASE_URL}/getMembers`);
      const allMembers = membersResponse.data.data || [];

      // Filter for guests only and combine with availability data
      const guests = [];
      for (const am of meetingMembers) {
        const member = allMembers.find(m => m.memberId === am.memberId);
        if (member && member.role === "GUEST") {
          guests.push({
            ...member,
            availabilityStatus: am.availabilityStatus,
            availabilityId: am.id,
            preferredRoles: am.preferredRoles || []
          });
        }
      }

      console.log('[guestService] Found guests for meeting:', meetingId, guests.length);
      return guests;
    } catch (error) {
      console.error('[guestService] Error fetching guests for meeting:', error);
      throw error;
    }
  },

  // Get meeting statistics for guests
  getGuestMeetingStats: async () => {
    try {
      const [guestsResponse, availableResponse] = await Promise.all([
        guestService.getAllGuests(),
        axios.get(`${AVAILABLE_MEMBERS_URL}/getAllMembers`)
      ]);

      const guests = guestsResponse.data.data || [];
      const availableMembers = availableResponse.data.data || availableResponse.data || [];

      // Count guest participations by meeting
      const meetingStats = {};
      availableMembers.forEach(am => {
        const isGuest = guests.some(g => g.memberId === am.memberId);
        if (isGuest) {
          const meetingId = am.meetingId;
          if (!meetingStats[meetingId]) {
            meetingStats[meetingId] = 0;
          }
          meetingStats[meetingId]++;
        }
      });

      return {
        totalGuests: guests.length,
        meetingStats,
        activeGuests: Object.keys(meetingStats).length
      };
    } catch (error) {
      console.error('[guestService] Error fetching guest meeting stats:', error);
      throw error;
    }
  },

  // Check if a member is a guest
  isGuest: async (memberId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getMemberById/${memberId}`);
      const member = response.data.data;
      return member && member.role === "GUEST";
    } catch (error) {
      console.error('[guestService] Error checking if member is guest:', error);
      return false;
    }
  }
};

export default guestService;
