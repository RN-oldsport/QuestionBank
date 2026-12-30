// Boots the standalone demo by mounting App into the page root.

/**
 * Imports
 * __________________________________________________________________________________________________________________________
 */
import { createRoot } from 'react-dom/client';
import { App } from './App/App';
createRoot(document.getElementById('root')!).render(<App />);
