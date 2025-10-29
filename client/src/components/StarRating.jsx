import React from 'react';
import { Rating } from '@smastrom/react-rating';
import '@smastrom/react-rating/style.css';

const StarRating = ({ value, onChange, readOnly = false }) => {
  return (
    <Rating
      style={{ maxWidth: 100 }}
      value={value}
      onChange={onChange}
      readOnly={readOnly}
    />
  );
};

export default StarRating;
