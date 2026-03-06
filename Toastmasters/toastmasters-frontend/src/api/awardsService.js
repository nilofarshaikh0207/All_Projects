import axios from 'axios';

const AWARDS_BASE_URL = 'http://localhost:8080/awards';

const awardsService = {
  // Add a new award
  addAward: async (awardData) => {
    try {
      const response = await axios.post(`${AWARDS_BASE_URL}/addMeetingWinner`, awardData);
      return response;
    } catch (error) {
      console.error('Error adding award:', error);
      throw error;
    }
  },

  // Get all awards
  getAllAwards: async () => {
    try {
      const response = await axios.get(`${AWARDS_BASE_URL}/getAllMeetingWinner`);
      return response;
    } catch (error) {
      console.error('Error fetching all awards:', error);
      throw error;
    }
  },

  // Get awards by meeting ID
  getAwardsByMeeting: async (meetingId) => {
    try {
      const response = await axios.get(`${AWARDS_BASE_URL}/getAllMeetingWinnerByMeeting/${meetingId}`);
      return response;
    } catch (error) {
      console.error('Error fetching awards by meeting:', error);
      throw error;
    }
  },

  // Get awards by member ID
  getAwardsByMember: async (memberId) => {
    try {
      console.log('Fetching awards for member:', memberId);
      const response = await axios.get(`${AWARDS_BASE_URL}/getAllMeetingWinnerByMember/${memberId}`);
      return response;
    } catch (error) {
      console.error('Error fetching awards by member:', error);
      throw error;
    }
  },

  // Update award by member and meeting
  updateAward: async (memberId, meetingId, awardData) => {
    try {
      console.log('Updating award:', { memberId, meetingId, awardData });
      const updateUrl = `${AWARDS_BASE_URL}/updateMeetingWinnerByMemberAndMeeting/${memberId}/${meetingId}`;
      console.log('Update URL:', updateUrl);
      
      const response = await axios.put(updateUrl, awardData);
      return response;
    } catch (error) {
      console.error('Error updating award:', error);
      console.error('Request details:', { memberId, meetingId, awardData });
      console.error('Update URL that failed:', `${AWARDS_BASE_URL}/updateMeetingWinnerByMemberAndMeeting/${memberId}/${meetingId}`);
      console.error('Full error:', error.response?.data || error.message);
      console.error('Error status:', error.response?.status);
      throw error;
    }
  },

  // Delete award by member and meeting
  deleteAward: async (memberId, meetingId) => {
    try {
      console.log('Deleting award:', { memberId, meetingId });
      const deleteUrl = `${AWARDS_BASE_URL}/deleteMeetingWinnerByMemberAndMeeting/${memberId}/${meetingId}`;
      console.log('Delete URL:', deleteUrl);
      
      const response = await axios.delete(deleteUrl);
      return response;
    } catch (error) {
      console.error('Error deleting award:', error);
      console.error('Request details:', { memberId, meetingId });
      console.error('Delete URL that failed:', `${AWARDS_BASE_URL}/deleteMeetingWinnerByMemberAndMeeting/${memberId}/${meetingId}`);
      console.error('Full error:', error.response?.data || error.message);
      console.error('Error status:', error.response?.status);
      throw error;
    }
  }
};

export default awardsService;
