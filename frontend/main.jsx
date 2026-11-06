import { createRoot } from 'react-dom/client';
import * as bootstrap from 'bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/archivo/standard.css';
import './css/variables.css';
import './css/global.css';
import './css/layout.css';
import './css/components.css';
import './css/theme.css';
import './css/site.css';
import './css/brand.css';
import App from './App.jsx';
import { bootSession } from './js/api/sync.js';

// Existing feature controllers use Bootstrap modals, dropdowns, and tooltips.
window.bootstrap = bootstrap;
// Load the signed-in user's data from the server into the browser cache before
// the first render, because page controllers read that cache synchronously.
// Controllers are initialized once per document by their React page's effect.
bootSession().then((status) => {
  window.lockedInConnection = status;
  createRoot(document.getElementById('root')).render(<App connection={status} />);
});
