import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import StarRating from '../components/StarRating';
import '../components/AddCar.css';

const AddCar = () => {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState({ marke: '', model: '', year: '', price: '', description: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchCars = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/cars/mycars', { headers: { Authorization: token ? `Bearer ${token}` : '' } });
        setCars(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load cars');
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, [token]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFileChange = e => { setFile(e.target.files[0] || null); setError(''); };

  const handleAddCar = async e => {
    e.preventDefault();
    if (!form.marke || !form.model || !form.year || !form.price) { setError('Marke, Model, Year, Price required'); return; }

    const formData = new FormData();
    Object.keys(form).forEach(key => formData.append(key, form[key]));
    if (file) formData.append('image', file);

    try {
      await api.post('/cars', formData, { headers: { Authorization: token ? `Bearer ${token}` : '' } });

      setForm({ marke: '', model: '', year: '', price: '', description: '' });
      setFile(null);

      const { data } = await api.get('/cars/mycars', { headers: { Authorization: token ? `Bearer ${token}` : '' } });
      setCars(data);

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add car');
    }
  };

  const handleDelete = async id => {
    if (!window.confirm('Delete this car?')) return;
    try {
      await api.delete(`/cars/${id}`, { headers: { Authorization: token ? `Bearer ${token}` : '' } });
      setCars(prev => prev.filter(car => car._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete car');
    }
  };

  return (
    <div className="add-car-page-wrapper">
      <div className="add-car-container">
        <h2>Add New Car</h2>
        {error && <p className="message error">{error}</p>}
        <form className="add-car-form" onSubmit={handleAddCar}>
          {['marke','model','year','price','description'].map(field => (
            <input
              key={field}
              name={field}
              placeholder={field.charAt(0).toUpperCase() + field.slice(1) + (['marke','model','year','price'].includes(field)?' *':'')}
              type={['year','price'].includes(field)?'number':'text'}
              value={form[field]}
              onChange={handleChange}
            />
          ))}
          <input type="file" onChange={handleFileChange} />
          <div className="action-buttons-sticky">
            <button type="submit" className="btn add">Add Car</button>
            <button type="button" className="btn back-to-home" onClick={() => navigate('/home')}>Back to Home</button>
          </div>
        </form>

        <h3>My Cars</h3>
        {loading ? <p>Loading...</p> : (
          cars.length === 0 ? <p className="no-cars">No cars added yet</p> :
          <div className="car-grid">
            {cars.map(car => (
              <div key={car._id} className="car-card">
                {car.image ? <img className="car-image" src={`http://localhost:5000${car.image}`} alt={car.model} /> : <div className="no-image">No Image</div>}
                <div className="car-info">
                  <h3>{car.marke} {car.model} ({car.year})</h3>
                  <p>{car.description || 'No description'}</p>
                  <p className="price">€{car.price.toLocaleString()}</p>
                </div>
                <div className="review-section">
                  <h4>Reviews:</h4>
                  {car.reviews?.length > 0 ? car.reviews.map((r,i) => (
                    <div key={i} className="review">
                      <StarRating value={r.rating} readOnly />
                      <p>{r.comment || 'No comment'}</p>
                    </div>
                  )) : <p className="no-reviews">No reviews yet</p>}
                </div>
                <button className="btn delete" onClick={() => handleDelete(car._id)}>Delete Car</button>
              </div>
            ))}
          </div>
        )}
      </div>
      <footer className="google-style-footer">
        <p>Car App &copy; {new Date().getFullYear()} - Privacy Policy - Terms of Service</p>
      </footer>
    </div>
  );
};

export default AddCar;
