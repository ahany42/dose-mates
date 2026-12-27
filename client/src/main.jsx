import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import App from './App.jsx';
import './style.css';

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
