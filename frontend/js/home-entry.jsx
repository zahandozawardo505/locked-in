import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from '../components/Navbar.jsx';
import '../css/pages/home.css';

// The homepage content stays as-is; only its navbar is rendered with React.
createRoot(document.getElementById('navbar-root')).render(
  <React.StrictMode>
    <Navbar />
  </React.StrictMode>,
);
