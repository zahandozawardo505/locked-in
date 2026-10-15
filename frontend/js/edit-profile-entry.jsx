import React from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import EditProfile from '../pages/user/edit-profile.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EditProfile />
  </React.StrictMode>,
);
