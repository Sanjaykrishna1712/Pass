import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageErrors, setImageErrors] = useState({
    applicant_photo: false,
    study_certificate: false
  });

  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('No authentication token found');
          setLoading(false);
          return;
        }
        
        console.log('Making profile request with token:', token ? 'Present' : 'Missing');
        
        const response = await fetch(`http://localhost:5000/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include'
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Profile error response:', errorText);
          let errorMessage = 'Failed to load profile data';
          
          try {
            const errorData = JSON.parse(errorText);
            errorMessage = errorData.message || errorMessage;
          } catch (e) {
            errorMessage = errorText || `HTTP ${response.status}`;
          }
          
          setError(errorMessage);
          return;
        }
        
        const data = await response.json();
        console.log('Profile data received:', data);
        
        if (data.success) {
          setProfileData(data.user);
        } else {
          setError(data.message || 'Failed to load profile data');
        }
      } catch (error) {
        console.error('Network error details:', error);
        setError(`Network error: ${error.message}. Please check if the server is running.`);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadProfileData();
    } else {
      setLoading(false);
      setError('User information not available');
    }
  }, [user]);

  const formatDate = (dateString) => {
    if (!dateString || dateString === 'None') return 'Not specified';
    try {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (error) {
      return dateString;
    }
  };

  const handleImageError = (imageType) => {
    setImageErrors(prev => ({
      ...prev,
      [imageType]: true
    }));
  };

  // Safe value getter to handle undefined/null values
  const getValue = (value) => {
    return value || 'Not provided';
  };

  // Skeleton Loading Component (keep your existing one)
  const ProfileSkeleton = () => (
    <div className="profile-container">
      <div className="profile-header">
        <div className="skeleton-text" style={{width: '200px', height: '32px'}}></div>
      </div>
      
      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-avatar skeleton"></div>
          
          <div className="profile-details">
            <div className="skeleton-text" style={{width: '180px', height: '28px', margin: '0 auto 10px'}}></div>
            <div className="skeleton-text" style={{width: '220px', height: '18px', margin: '0 auto 30px'}}></div>
            
            {[1, 2, 3, 4].map(section => (
              <div key={section} className="profile-section">
                <div className="skeleton-text" style={{width: '160px', height: '20px', marginBottom: '15px'}}></div>
                <div className="detail-grid">
                  {[1, 2, 3].map(item => (
                    <div key={item} className="detail-item">
                      <div className="skeleton-text" style={{width: '120px', height: '14px', marginBottom: '5px'}}></div>
                      <div className="skeleton-text" style={{width: '180px', height: '16px'}}></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (error) {
    return (
      <div className="profile-container">
        <div className="profile-error-state">
          <div className="error-icon">⚠️</div>
          <h3>Unable to load profile</h3>
          <p>{error}</p>
          <button 
            className="retry-button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="profile-container">
        <div className="profile-error-state">
          <div className="error-icon">❌</div>
          <h3>No profile data available</h3>
          <p>Please check if you're logged in correctly</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>User Profile</h1>
      </div>
      
      <div className="profile-content">
        <div className="profile-card">
          <div className="profile-user-header">
            <div className="profile-avatar">
              {profileData.applicant_photo_filename && !imageErrors.applicant_photo ? (
                <img 
                  src={`http://localhost:5000/uploads/applicantPhotos/${profileData.applicant_photo_filename}`} 
                  alt="Applicant" 
                  className="profile-photo"
                  onError={() => handleImageError('applicant_photo')}
                />
              ) : (
                <span className="avatar-fallback">
                  {profileData.name ? profileData.name.charAt(0).toUpperCase() : 'U'}
                </span>
              )}
            </div>
            <h2>{getValue(profileData.name)}</h2>
            <p className="profile-email">{getValue(profileData.email)}</p>
          </div>

          <div className="profile-details">
            {/* Personal Information */}
            <div className="profile-section">
              <h3>Personal Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">User ID:</span>
                  <span className="detail-value">{getValue(profileData._id)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Gender:</span>
                  <span className="detail-value">{getValue(profileData.gender)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Date of Birth:</span>
                  <span className="detail-value">{formatDate(profileData.dob)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Aadhar Number:</span>
                  <span className="detail-value">{getValue(profileData.aadhar_number)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Mobile Number:</span>
                  <span className="detail-value">{getValue(profileData.mobile_no)}</span>
                </div>
              </div>
            </div>
            
            {/* Address Information */}
            <div className="profile-section">
              <h3>Address Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">District:</span>
                  <span className="detail-value">{getValue(profileData.district)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Mandal:</span>
                  <span className="detail-value">{getValue(profileData.mandal)}</span>
                </div>
                <div className="detail-item full-width">
                  <span className="detail-label">Address:</span>
                  <span className="detail-value">{getValue(profileData.address)}</span>
                </div>
              </div>
            </div>
            
            {/* Education Information */}
            <div className="profile-section">
              <h3>Education Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Institution Name:</span>
                  <span className="detail-value">{getValue(profileData.institution_name)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Course Name:</span>
                  <span className="detail-value">{getValue(profileData.course_name)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Current Year:</span>
                  <span className="detail-value">{getValue(profileData.present_course_year)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Admission Number:</span>
                  <span className="detail-value">{getValue(profileData.admission_number)}</span>
                </div>
                <div className="detail-item full-width">
                  <span className="detail-label">Institution Address:</span>
                  <span className="detail-value">{getValue(profileData.inst_address)}</span>
                </div>
              </div>
            </div>
            
            {/* Bus Pass Information */}
            <div className="profile-section">
              <h3>Bus Pass Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Pass Type:</span>
                  <span className="detail-value">{getValue(profileData.pass_type)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Service Type:</span>
                  <span className="detail-value">{getValue(profileData.service_type)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Renewal Frequency:</span>
                  <span className="detail-value">{getValue(profileData.renewal_frequency)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Application Status:</span>
                  <span className="detail-value">{getValue(profileData.application_status)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Account Created:</span>
                  <span className="detail-value">{formatDate(profileData.created_at)}</span>
                </div>
              </div>
            </div>

            {/* Applicant Photo */}
            <div className="profile-section">
              <h3>Profile Verification</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Applicant Photo:</span>
                  {profileData.applicant_photo_filename && !imageErrors.applicant_photo ? (
                    <img 
                      src={`http://localhost:5000/uploads/applicantPhotos/${profileData.applicant_photo_filename}`} 
                      alt="Applicant" 
                      className="profile-image"
                      onError={() => handleImageError('applicant_photo')}
                    />
                  ) : (
                    <span className="detail-value">Not uploaded or failed to load</span>
                  )}
                </div>
              </div>
            </div>

            {/* Study Certificate */}
            <div className="profile-section">
              <h3>Study Certificate</h3>
              <div className="detail-grid">
                <div className="detail-item full-width">
                  <span className="detail-label">Study Certificate:</span>
                  {profileData.study_certificate_filename || profileData.study_certificate_url ? (
                    <div className="document-preview">
                      <a 
                        href={profileData.study_certificate_url || `http://localhost:5000/uploads/studyCertificates/${profileData.study_certificate_filename}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="document-link"
                      >
                        <i className="fas fa-file-pdf"></i> View Study Certificate
                      </a>
                      
                      {/* Download Button */}
                      <a 
                        href={profileData.study_certificate_url || `http://localhost:5000/uploads/studyCertificates/${profileData.study_certificate_filename}`}
                        download
                        className="download-button"
                      >
                        <i className="fas fa-download"></i> Download Certificate
                      </a>
                    </div>
                  ) : (
                    <span className="detail-value no-document">No study certificate uploaded</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;