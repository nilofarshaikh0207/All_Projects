import axios from "axios";

const API_BASE_URL = "http://localhost:8080/backout";

const backoutService = {
  // Get all backouts
  getAllBackouts: () => {
    console.log('[backoutService] Fetching all backouts');
    return axios.get(`${API_BASE_URL}/getAllBackouts`);
  },

  // Get backouts by member ID
  getBackoutsByMember: (memberId) => {
    console.log('[backoutService] Fetching backouts for member:', memberId);
    return axios.get(`${API_BASE_URL}/getBackoutsByUser/${memberId}`);
  },

  // Get backouts by meeting ID
  getBackoutsByMeeting: (meetingId) => {
    console.log('[backoutService] Fetching backouts for meeting:', meetingId);
    return axios.get(`${API_BASE_URL}/getBackoutsByMeeting/${meetingId}`);
  },

  // Calculate days until meeting
  calculateDaysUntilMeeting: (meetingDate) => {
    const today = new Date();
    const meeting = new Date(meetingDate);
    const diffTime = meeting.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  },

  // Check if meeting is within 7 days
  isMeetingWithinWeek: (meetingDate) => {
    const daysUntil = backoutService.calculateDaysUntilMeeting(meetingDate);
    return daysUntil <= 7 && daysUntil >= 0;
  },

  // Get backout statistics
  getBackoutStats: async () => {
    try {
      const response = await backoutService.getAllBackouts();
      const backouts = response.data.data || [];
      
      // Group by member
      const memberStats = {};
      backouts.forEach(backout => {
        const memberId = backout.member.memberId;
        const memberName = backout.member.memberName;
        if (!memberStats[memberId]) {
          memberStats[memberId] = {
            memberId,
            memberName,
            count: 0,
            meetings: []
          };
        }
        memberStats[memberId].count++;
        memberStats[memberId].meetings.push(backout.meeting);
      });

      // Group by meeting
      const meetingStats = {};
      backouts.forEach(backout => {
        const meetingId = backout.meeting.meetingId;
        const meetingDate = backout.meeting.date;
        const meetingTheme = backout.meeting.theme;
        if (!meetingStats[meetingId]) {
          meetingStats[meetingId] = {
            meetingId,
            meetingDate,
            meetingTheme,
            count: 0,
            members: []
          };
        }
        meetingStats[meetingId].count++;
        meetingStats[meetingId].members.push(backout.member);
      });

      // Group by month
      const monthStats = {};
      backouts.forEach(backout => {
        const meetingDate = new Date(backout.meeting.date);
        const monthKey = `${meetingDate.getFullYear()}-${String(meetingDate.getMonth() + 1).padStart(2, '0')}`;
        const monthName = meetingDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        
        if (!monthStats[monthKey]) {
          monthStats[monthKey] = {
            monthKey,
            monthName,
            count: 0,
            backouts: []
          };
        }
        monthStats[monthKey].count++;
        monthStats[monthKey].backouts.push(backout);
      });

      return {
        total: backouts.length,
        memberStats: Object.values(memberStats),
        meetingStats: Object.values(meetingStats),
        monthStats: Object.values(monthStats)
      };
    } catch (error) {
      console.error('[backoutService] Error fetching backout stats:', error);
      throw error;
    }
  }
};

export default backoutService;
