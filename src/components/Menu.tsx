import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { socketService } from '../services/socketService';
import { v4 as uuidv4 } from 'uuid';
import './Menu.css';

// Get server URL from environment or use relative URL for same-origin deployment
const getServerUrl = (): string => {
  // Check for environment variable first (for production deployment)
  const envUrl = import.meta.env.VITE_SERVER_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim();
  }
  
  // For same-origin deployment (both frontend and backend on same domain)
  // Use empty string to connect to the current host
  if (import.meta.env.PROD) {
    return '';
  }
  
  // Fallback for local development
  return 'http://localhost:3001';
};

interface MenuProps {
  onJoin: (roomId: string, userName: string) => void;
}

export const Menu: React.FC<MenuProps> = ({ onJoin }) => {
  const [roomId, setRoomId] = useState('');
  const [userName, setUserName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const { setUserName: setStoreUserName } = useStore();

  const generateRoomId = () => {
    return uuidv4().slice(0, 8).toUpperCase();
  };

  const handleCreateRoom = async () => {
    if (!userName.trim()) {
      setError('Venligst indtast dit brugernavn');
      return;
    }

    setError('');
    setIsCreating(true);
    setStoreUserName(userName.trim());

    try {
      const newRoomId = generateRoomId();
      const serverUrl = getServerUrl();
      await socketService.connect(serverUrl, newRoomId, userName.trim());
      onJoin(newRoomId, userName.trim());
    } catch (err) {
      setError('Kunne ikke oprette rum. Tjek venligst serverforbindelsen.');
      console.error('Fejl ved oprettelse af rum:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!userName.trim()) {
      setError('Venligst indtast dit brugernavn');
      return;
    }
    if (!roomId.trim()) {
      setError('Venligst indtast et rum-ID');
      return;
    }

    setError('');
    setIsCreating(true);
    setStoreUserName(userName.trim());

    try {
      const serverUrl = getServerUrl();
      await socketService.connect(serverUrl, roomId.trim().toUpperCase(), userName.trim());
      onJoin(roomId.trim().toUpperCase(), userName.trim());
    } catch (err) {
      setError('Kunne ikke tilslutte til rum. Tjek venligst serverforbindelsen.');
      console.error('Fejl ved tilslutning til rum:', err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="menu-screen">
      <div className="menu-content">
        <div className="logo-container">
          <div className="logo">🥽</div>
          <h1>QuestConnect VR</h1>
          <p>Multiplayer Chat Platform til Meta Quest</p>
        </div>

        <div className="input-group">
          <label>Dit Brugernavn</label>
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Indtast dit navn..."
            maxLength={20}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="menu-actions">
          <button
            className="btn btn-primary"
            onClick={handleCreateRoom}
            disabled={isCreating}
          >
            {isCreating ? 'Opretter...' : 'Opret Nyt Rum'}
          </button>

          <div className="divider">
            <span>ELLER</span>
          </div>

          <div className="input-group">
            <label>Rum-ID</label>
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              placeholder="Indtast rum-ID..."
              maxLength={8}
              style={{ textTransform: 'uppercase', letterSpacing: '2px' }}
            />
          </div>

          <button
            className="btn btn-secondary"
            onClick={handleJoinRoom}
            disabled={isCreating || !roomId.trim()}
          >
            {isCreating ? 'Tilslutter...' : 'Tilslut til Rum'}
          </button>
        </div>

        <div className="user-count">
          💡 Tip: Del dit rum-ID med venner for at chatte sammen!
        </div>
      </div>
    </div>
  );
};
