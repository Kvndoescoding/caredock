import React from 'react';
import './MovingBackground.css';

const MovingBackground: React.FC = () => {
  return (
    <div className="moving-background-container">
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      <div className="blob blob-4"></div>
      <div className="blob blob-5"></div>
    </div>
  );
};

export default MovingBackground;
