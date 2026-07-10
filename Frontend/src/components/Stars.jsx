import React from 'react';
import './Stars.scss';

const Stars = () => {
  const starCount = 90;
  const stars = [];
  for (let i = 0; i < starCount; i++) {
    stars.push(<div key={i} className="star"></div>);
  }
  return <div className="stars">{stars}</div>;
};

export default Stars;
