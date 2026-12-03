import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/components.css';
import './styles/base.css';
import './styles/home.css';
import '../public/fonts/google/fonts.css';

createRoot(document.getElementById('app')!).render(<App />);
