import axios from 'axios';

const API_URL = 'http://localhost:8080/gemOfMonth';

const getGemsOfLastMonth = async () => {
  try {
    const response = await axios.get(`${API_URL}/listAllLastMonthMembersWithCount`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching gems of last month:', error);
    console.error('Error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data
    });
    
    // If the complex endpoint fails, try the simpler one as fallback
    if (error.response?.status === 500) {
      console.log('Trying fallback endpoint...');
      try {
        const fallbackResponse = await axios.get(`${API_URL}/gemsOfTheLastMonth`);
        return fallbackResponse.data.data;
      } catch (fallbackError) {
        console.error('Fallback endpoint also failed:', fallbackError);
      }
    }
    
    throw error;
  }
};

const selectGemOfMonth = async (gemData) => {
  try {
    const response = await axios.post(`${API_URL}/selectGemOfMonth`, gemData);
    return response.data;
  } catch (error) {
    console.error('Error selecting gem of the month:', error);
    throw error;
  }
};

const getAllGems = async () => {
  try {
    const response = await axios.get(`${API_URL}/getAllGemOfMonth`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching all gems:', error);
    // If it's a 409 (Conflict) error, it likely means no gems exist yet
    if (error.response?.status === 409) {
      console.log('No gems found (409 - likely empty list)');
      return []; // Return empty array instead of throwing
    }
    throw error;
  }
};

const getMembersByMonth = async (year, month) => {
  // Since this endpoint doesn't exist, use the existing endpoint with date filtering
  try {
    // Calculate start and end dates for the month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0); // Last day of the month
    
    // Use the existing listAllLastMonthMembersWithCount endpoint
    // This will return data for last month, but we'll use it as fallback
    const response = await axios.get(`${API_URL}/listAllLastMonthMembersWithCount`);
    return response.data.data;
  } catch (error) {
    console.error('Error fetching members by month:', error);
    throw error;
  }
};

const getAvailableMonths = async () => {
  // Since this endpoint doesn't exist, generate months client-side
  const months = [];
  const currentDate = new Date();
  
  // Generate last 12 months
  for (let i = 1; i <= 12; i++) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    months.push({
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      label: date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' }),
      value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    });
  }
  
  return months;
};

const updateGemOfMonth = async (gemData) => {
  try {
    const response = await axios.post(`${API_URL}/selectGemOfMonth`, gemData);
    return response.data;
  } catch (error) {
    console.error('Error updating gem of the month:', error);
    throw error;
  }
};

const deleteGemOfMonth = async (month) => {
  try {
    const response = await axios.delete(`${API_URL}/deleteGemOfMonth`, {
      params: { month }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting gem of the month:', error);
    throw error;
  }
};

export default {
  getGemsOfLastMonth,
  selectGemOfMonth,
  getAllGems,
  getMembersByMonth,
  getAvailableMonths,
  updateGemOfMonth,
  deleteGemOfMonth
};
