import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { socketService } from '../services/socketService';
import './ChatUI.css';

interface ChatUIProps {
  isVRMode?: boolean;
}

export const ChatUI: React.FC<ChatUIProps> = ({ isVRMode = false }) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, userName, isMuted, setMuted } = useStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (inputText.trim()) {
      socketService.sendMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('da-DK', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`chat-container ${isVRMode ? 'vr-mode' : ''}`}>
      <div className="chat-header">
        <h3>💬 Chat</h3>
        <div className="chat-controls">
          <button
            className={`mute-btn ${isMuted ? 'muted' : 'unmuted'}`}
            onClick={() => setMuted(!isMuted)}
            title={isMuted ? 'Slå lyd fra' : 'Slå lyd til'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>
      
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-messages">
            Ingen beskeder endnu. Skriv noget for at starte samtalen!
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message ${msg.userName === userName ? 'own-message' : ''}`}
            >
              <div className="message-header">
                <span className="sender-name">{msg.userName}</span>
                <span className="message-time">{formatTime(msg.timestamp)}</span>
              </div>
              <div className="message-text">{msg.text}</div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="input-container">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Skriv en besked..."
          className="message-input"
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!inputText.trim()}
        >
          Send
        </button>
      </div>
    </div>
  );
};
