import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import StarRating from '../components/StarRating';
import '../components/home.css';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [reviewInputs, setReviewInputs] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [filter, setFilter] = useState({ brand: '', minPrice: '', maxPrice: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const displayMessage = (type, text) => {
    setMessage({ type, text });
    if (type === 'success') setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const fetchCars = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('http://localhost:5000/api/cars');
      setCars(Array.isArray(res.data) ? res.data : []);
    } catch {
      setCars([]);
      displayMessage('error', 'Failed to load cars.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const handleReviewInput = (carId, name, value) => {
    setReviewInputs(prev => ({
      ...prev,
      [carId]: {
        ...prev[carId],
        [name]: value
      }
    }));
  };

  const submitReview = async (carId) => {
    const review = reviewInputs[carId] || {};
    if (!review.rating && !review.comment?.trim()) {
      displayMessage('error', 'Please enter a rating or comment.');
      return;
    }
    const reviewData = { rating: review.rating || undefined, comment: review.comment?.trim() || '' };
    const token = localStorage.getItem("token");
    if (!token) {
      displayMessage('error', 'You must be logged in to post a review.');
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    try {
      await axios.post(`http://localhost:5000/api/cars/${carId}/review`, reviewData, { headers: { Authorization: `Bearer ${token}` } });
      setReviewInputs(prev => { const newInputs = { ...prev }; delete newInputs[carId]; return newInputs; });
      fetchCars();
      displayMessage('success', 'Review submitted!');
    } catch (err) {
      displayMessage('error', err.response?.data?.message || 'Could not submit review.');
    }
  };

  const handleFilterChange = (e) => setFilter(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleAddCarClick = () => navigate('/add-car');
  const handleLogout = () => { if (window.confirm('Are you sure?')) { localStorage.removeItem('token'); navigate('/login'); } };

  const filteredCars = cars.filter(car => 
    (!filter.brand || car.marke.toLowerCase().includes(filter.brand.toLowerCase())) &&
    (!filter.minPrice || car.price >= Number(filter.minPrice)) &&
    (!filter.maxPrice || car.price <= Number(filter.maxPrice))
  );

  return (
    <div className="home-container">
      <header className="home-header">
        <h1 className="home-title">🚗 Car Catalog</h1>
        <div className="home-actions">
          <button onClick={handleAddCarClick} className="btn add">+ Add Car</button>
          <button onClick={handleLogout} className="btn logout">Logout</button>
        </div>
      </header>

      <section className="filters">
        <input type="text" name="brand" placeholder="Filter by brand" value={filter.brand} onChange={handleFilterChange} className="filter-input" />
        <input type="number" name="minPrice" placeholder="Min price" value={filter.minPrice} onChange={handleFilterChange} className="filter-input" />
        <input type="number" name="maxPrice" placeholder="Max price" value={filter.maxPrice} onChange={handleFilterChange} className="filter-input" />
      </section>

      {message.text && <div className={`message ${message.type}`}>{message.text}</div>}
      {loading && <div className="message info">Loading cars...</div>}

      {filteredCars.length === 0 && !loading ? (
        <p className="no-cars">No cars available matching your criteria.</p>
      ) : (
        <div className="car-grid">
          {filteredCars.map(car => (
            <div key={car._id} className="car-card">
              {car.image ? (
                <img src={`http://localhost:5000${car.image}`} alt={`${car.marke} ${car.model}`} className="car-image" />
              ) : (
                <div className="no-image">No image available</div>
              )}

              <div className="car-info">
                <h3>{car.marke} {car.model} ({car.year})</h3>
                <p>💰 Price: €{car.price.toLocaleString()}</p>
                <p>{car.description || 'No description provided.'}</p>
              </div>

              <div className="review-section">
                <h4>⭐ Reviews:</h4>
                {car.reviews?.length > 0 ? (
                  <>
                    <p>Average Rating: {(car.reviews.reduce((acc, r) => acc + r.rating, 0) / car.reviews.length).toFixed(1)} / 5</p>
                    <div className="reviews">
                      {car.reviews.slice(0, 3).map((r, i) => (
                        <div key={r._id || i} className="review">
                          <StarRating value={r.rating} readOnly />
                          <p className="review-comment">"{r.comment}"</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="no-reviews">Be the first to leave a review!</p>
                )}
              </div>

              <div className="review-form">
                <StarRating value={Number(reviewInputs[car._id]?.rating || 0)} onChange={val => handleReviewInput(car._id, 'rating', val)} />
                <input type="text" name="comment" placeholder="comment here..." value={reviewInputs[car._id]?.comment || ''} 
                onChange={e => handleReviewInput(car._id, 'comment', e.target.value)} className="review-input" />
                <button onClick={() => submitReview(car._id)} className="btn send-review">Send Review</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
