/**
 * Main App component
 */

import { Header } from './components/Layout/Header';
import { Board } from './components/Board/Board';

function App() {
  return (
    <div className="min-h-screen">
      <Header />
      <Board />
    </div>
  );
}

export default App;
