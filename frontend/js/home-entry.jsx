import React from 'react';
import { createRoot } from 'react-dom/client';
import Navbar from '../components/Navbar.jsx';

// The homepage content stays as-is; only its navbar is rendered with React.
createRoot(document.getElementById('navbar-root')).render(
  <React.StrictMode>
    <Navbar />
  </React.StrictMode>,
);
