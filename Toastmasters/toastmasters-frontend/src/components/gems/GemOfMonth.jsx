import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, Badge, Alert, Form, Row, Col } from 'react-bootstrap';
import Swal from 'sweetalert2';
import gemOfMonthService from '../../api/gemOfMonthService';
import AddGemModal from './AddGemModal';
import EditGemModal from './EditGemModal';
import { useAuth } from '../../context/AuthContext';
import './GemOfMonth.css';

const GemOfMonth = () => {
  const { isVPEducation } = useAuth();
  const [gems, setGems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [availableMonths, setAvailableMonths] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingGem, setEditingGem] = useState(null);

  useEffect(() => {
    initializeData();
  }, []);

  useEffect(() => {
    if (selectedMonth) {
      filterGemsByMonth();
    } else {
      loadAllGems();
    }
  }, [selectedMonth]);

  const initializeData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load available months and all gems
      const monthsData = await gemOfMonthService.getAvailableMonths();
      console.log('Available months loaded:', monthsData);
      setAvailableMonths(monthsData);
      
      await loadAllGems();
      
    } catch (err) {
      console.error('Unexpected error initializing data:', err);
      setError('Failed to initialize data. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const loadAllGems = async () => {
    try {
      const gemsData = await gemOfMonthService.getAllGems();
      console.log('All gems data loaded:', gemsData);
      setGems(Array.isArray(gemsData) ? gemsData : []);
    } catch (gemsError) {
      console.error('Error loading gems:', gemsError);
      if (gemsError.response?.status === 409) {
        console.log('No gems found (409 - likely empty list)');
        setGems([]);
      } else {
        setError('Failed to load gems data.');
      }
    }
  };

  const filterGemsByMonth = async () => {
    if (!selectedMonth) {
      loadAllGems();
      return;
    }
    
    try {
      const allGems = await gemOfMonthService.getAllGems();
      const filteredGems = allGems.filter(gem => {
        const gemDate = new Date(gem.month);
        const [year, month] = selectedMonth.split('-');
        return gemDate.getFullYear() === parseInt(year) && 
               (gemDate.getMonth() + 1) === parseInt(month);
      });
      setGems(filteredGems);
    } catch (error) {
      console.error('Error filtering gems:', error);
      setGems([]);
    }
  };

  const handleAddGem = () => {
    if (!selectedMonth) {
      Swal.fire('Select Month', 'Please select a month first to add a Gem of the Month.', 'warning');
      return;
    }
    setShowAddModal(true);
  };

  const handleGemAdded = () => {
    setSuccess('Gem of the Month has been added successfully!');
    initializeData();
    setTimeout(() => setSuccess(''), 5000);
  };

  const handleEditGem = (gem) => {
    setEditingGem(gem);
    setShowEditModal(true);
  };

  const handleGemUpdated = () => {
    setSuccess('Gem of the Month has been updated successfully!');
    initializeData();
    setTimeout(() => setSuccess(''), 5000);
  };

  const handleDeleteGem = async (gem) => {
    try {
      const result = await Swal.fire({
        title: 'Delete Gem of the Month',
        text: `Are you sure you want to delete ${gem.memberName} as Gem of the Month?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!'
      });

      if (result.isConfirmed) {
        await gemOfMonthService.deleteGemOfMonth(gem.month);
        Swal.fire('Deleted!', 'Gem of the Month has been deleted.', 'success');
        initializeData();
      }
    } catch (error) {
      console.error('Error deleting gem:', error);
      Swal.fire('Error', 'Failed to delete Gem of the Month. Please try again.', 'error');
    }
  };

  const clearFilters = () => {
    setSelectedMonth('');
    loadAllGems();
  };

  const getBadgeVariant = (count) => {
    if (count >= 4) return 'success';
    if (count >= 2) return 'primary';
    return 'secondary';
  };

  if (loading) {
    return (
      <div className="container mt-4 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading gems...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Error in Gem of Month Component</h4>
          <p>{error}</p>
          <button 
            className="btn btn-outline-danger" 
            onClick={() => {
              setError('');
              initializeData();
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <style>
        {`
          .gem-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 25px rgba(255, 215, 0, 0.3) !important;
            border-color: #ffa500 !important;
          }
          
          .gem-card {
            position: relative;
            overflow: hidden;
          }
          
          .gem-card::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent);
            transform: rotate(45deg);
            transition: all 0.6s;
            opacity: 0;
          }
          
          .gem-card:hover::before {
            animation: shine 0.6s ease-in-out;
          }
          
          @keyframes shine {
            0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); opacity: 0; }
            50% { opacity: 1; }
            100% { transform: translateX(100%) translateY(100%) rotate(45deg); opacity: 0; }
          }
        `}
      </style>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">
          <span className="me-2" style={{ fontSize: '2rem' }}>👑</span>
          Gem of the Month
        </h2>
        {isVPEducation && (
          <Button variant="primary" size="lg" onClick={handleAddGem}>
            <span className="me-2">👑</span>Add Gem of Month
          </Button>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Filters */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            <i className="fas fa-filter me-2"></i>Filter Gems
          </h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Month</label>
              <select 
                className="form-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                <option value="">All Months</option>
                {availableMonths.map(month => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6 d-flex align-items-end">
              <div className="btn-group w-100">
                <button className="btn btn-outline-secondary" onClick={clearFilters}>
                  <i className="fas fa-times me-2"></i>Clear Filter
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gems Grid */}
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <h5 className="mb-0">👑 Gems Gallery ({gems.length})</h5>
        <div className="d-flex gap-2">
          <span className="badge bg-primary fs-6">{gems.length} Gems</span>
        </div>
      </div>

      {gems.length === 0 ? (
        <div className="text-center py-5">
          <div className="mb-4">
            <span style={{ fontSize: '4rem' }}>👑</span>
          </div>
          <h4 className="text-muted mb-3">No Gems Found</h4>
          <p className="text-muted mb-4">
            {selectedMonth 
              ? 'No gems found for the selected month.' 
              : 'No gems have been added yet. Start recognizing excellence!'
            }
          </p>
          {isVPEducation && (
            <Button variant="primary" size="lg" onClick={handleAddGem}>
              <span className="me-2">👑</span>Add First Gem
            </Button>
          )}
        </div>
      ) : (
        <div className="row g-4">
          {gems.map((gem, index) => (
            <div className="col-lg-4 col-md-6 col-sm-12" key={`${gem.memberId}-${gem.month}-${index}`}>
              <div className="card h-100 shadow-sm border-0 gem-card" style={{ 
                background: 'linear-gradient(135deg, #fff9c4 0%, #fff 100%)',
                border: '2px solid #ffd700 !important',
                transition: 'all 0.3s ease'
              }}>
                <div className="card-body d-flex flex-column">
                  {/* Crown Header */}
                  <div className="text-center mb-3">
                    <span style={{ 
                      fontSize: '3rem', 
                      filter: 'drop-shadow(2px 2px 4px rgba(255,215,0,0.3))' 
                    }}>
                      👑
                    </span>
                  </div>

                  {/* Gem Info */}
                  <div className="text-center mb-3 flex-grow-1">
                    <h5 className="card-title fw-bold text-dark mb-3" style={{ 
                      color: '#b8860b !important',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.1)'
                    }}>
                      {gem.memberName}
                    </h5>
                    
                    <div className="mb-2">
                      <span className="badge bg-success fs-6 px-3 py-2">
                        🎉 Gem of the Month
                      </span>
                    </div>
                    
                    <div className="mb-2">
                      <small className="text-muted">
                        <strong>Month:</strong> {new Date(gem.month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </small>
                    </div>

                    <div>
                      <Badge bg={getBadgeVariant(gem.dayCount)} className="mb-2">
                        {gem.dayCount} {gem.dayCount === 1 ? 'meeting' : 'meetings'}
                      </Badge>
                    </div>
                  </div>

                  {/* Actions */}
                  {isVPEducation && (
                    <div className="text-center mt-auto">
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-primary"
                          onClick={() => handleEditGem(gem)}
                          title="Edit Gem"
                        >
                          <i className="fas fa-edit me-1"></i>Edit
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          onClick={() => handleDeleteGem(gem)}
                          title="Delete Gem"
                        >
                          <i className="fas fa-trash me-1"></i>Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Decorative Elements */}
                <div className="position-absolute top-0 start-0 p-2">
                  <span style={{ fontSize: '1rem', opacity: 0.3 }}>⭐</span>
                </div>
                <div className="position-absolute top-0 end-0 p-2">
                  <span style={{ fontSize: '1rem', opacity: 0.3 }}>⭐</span>
                </div>
                <div className="position-absolute bottom-0 start-0 p-2">
                  <span style={{ fontSize: '0.8rem', opacity: 0.2 }}>🎊</span>
                </div>
                <div className="position-absolute bottom-0 end-0 p-2">
                  <span style={{ fontSize: '0.8rem', opacity: 0.2 }}>🎊</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Gem Modal */}
      <AddGemModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        selectedMonth={selectedMonth}
        onGemAdded={handleGemAdded}
      />

      {/* Edit Gem Modal */}
      <EditGemModal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        gem={editingGem}
        onGemUpdated={handleGemUpdated}
      />
    </div>
  );
};

export default GemOfMonth;
