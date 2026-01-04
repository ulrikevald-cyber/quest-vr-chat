import React, { useState, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { VRButton, XR, Controllers, Hands } from '@react-three/xr';
import { useStore, User, Message } from './store/useStore';
import { socketService } from './services/socketService';
import { voiceChatService } from './services/voiceChatService';
import { useWebXR } from './hooks/useWebXR';
import { Menu } from './components/Menu';
import { VRScene } from './components/VRScene';
import { Avatars } from './components/Avatar';
import { ChatUI } from './components/ChatUI';
import './App.css';

type AppState = 'loading' | 'menu' | 'connecting' | 'connected';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('loading');
  const [roomId, setRoomId] = useState<string>('');
  const { 
    setConnected, 
    setUsers, 
    addUser, 
    removeUser, 
    updateUser,
    addMessage, 
    isMuted,
    setVoiceActive,
    users,
    currentUser
  } = useStore();
  
  const xr = useWebXR();

  useEffect(() => {
    const timer = setTimeout(() => {
      setAppState('menu');
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const unsubscribeJoined = socketService.on('user-joined', (user: unknown) => {
      addUser(user as User);
    });

    const unsubscribeLeft = socketService.on('user-left', (userId: unknown) => {
      removeUser(userId as string);
    });

    const unsubscribeUsersUpdate = socketService.on('users-update', (usersData: unknown) => {
      setUsers(usersData as User[]);
    });

    const unsubscribeUserMoved = socketService.on('user-moved', (data: unknown) => {
      const moveData = data as { userId: string; position: [number, number, number]; rotation: [number, number, number] };
      updateUser(moveData.userId, { position: moveData.position, rotation: moveData.rotation });
    });

    const unsubscribeUserSpeaking = socketService.on('user-speaking', (data: unknown) => {
      const speakData = data as { userId: string; isSpeaking: boolean };
      updateUser(speakData.userId, { isSpeaking: speakData.isSpeaking });
    });

    const unsubscribeChatMessage = socketService.on('chat-message', (message: unknown) => {
      addMessage(message as Message);
    });

    return () => {
      unsubscribeJoined();
      unsubscribeLeft();
      unsubscribeUsersUpdate();
      unsubscribeUserMoved();
      unsubscribeUserSpeaking();
      unsubscribeChatMessage();
    };
  }, [addUser, removeUser, setUsers, updateUser, addMessage]);

  useEffect(() => {
    if (appState === 'connected' && !isMuted) {
      voiceChatService.initialize().then((success: boolean) => {
        if (success) {
          voiceChatService.startSpeakingDetection();
          setVoiceActive(true);
        }
      });
    }

    return () => {
      voiceChatService.dispose();
    };
  }, [appState, isMuted, setVoiceActive]);

  useEffect(() => {
    if (isMuted) {
      voiceChatService.mute();
    } else {
      voiceChatService.unmute();
    }
  }, [isMuted]);

  const handleJoin = useCallback((newRoomId: string, _userName: string) => {
    setRoomId(newRoomId);
    setAppState('connecting');
  }, []);

  useEffect(() => {
    if (appState === 'connecting') {
      const checkConnection = setInterval(() => {
        if (socketService.isConnected()) {
          setConnected(true);
          setAppState('connected');
          clearInterval(checkConnection);
        }
      }, 100);

      return () => clearInterval(checkConnection);
    }
  }, [appState, setConnected]);

  const handlePositionChange = useCallback((position: [number, number, number], rotation: [number, number, number]) => {
    socketService.sendPosition(position, rotation);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case 'loading':
        return (
          <div className="loading-screen">
            <div className="loading-spinner"></div>
            <p>Indlæser QuestConnect VR...</p>
          </div>
        );

      case 'menu':
        return <Menu onJoin={handleJoin} />;

      case 'connecting':
        return (
          <div className="loading-screen">
            <div className="loading-spinner"></div>
            <p>Tilslutter til rum...</p>
          </div>
        );

      case 'connected':
        return (
          <div className="vr-container">
            <div className="room-info">
              <span className="room-id">Rum-ID: {roomId}</span>
              <span className="user-count-info">Brugere: {users.length}</span>
            </div>
            
            {xr.isSupported ? (
              <div className="vr-mode-container">
                <VRButton className="vr-button" />
                <div className="canvas-container">
                  <Canvas>
                    <XR>
                      <Controllers />
                      <Hands />
                      <VRScene onUserPositionChange={handlePositionChange} />
                      <Avatars
                        users={users}
                        localUserId={currentUser?.id || ''}
                      />
                    </XR>
                  </Canvas>
                </div>
                <div className="chat-overlay">
                  <ChatUI isVRMode />
                </div>
              </div>
            ) : (
              <div className="non-vr-container">
                <div className="canvas-container">
                  <Canvas>
                    <VRScene onUserPositionChange={handlePositionChange} />
                    <Avatars
                      users={users}
                      localUserId={currentUser?.id || ''}
                    />
                  </Canvas>
                </div>
                <div className="desktop-chat">
                  <ChatUI />
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {renderContent()}
    </div>
  );
};

export default App;
