import React from 'react';
import { createRoot } from 'react-dom/client';
import { CardView } from './components/CardView.jsx';
import './styles/global.css';

/**
 * @function App
 * @description Main application entry tree wrapper.
 */
const App = () => {
  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>Figma Verified Design Framework</h1>
      <CardView 
        variant="desktop" 
        title="Production Data View" 
        imageUrl="https://picsum.photos/600/400" 
      />
    </main>
  );
};

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App />);