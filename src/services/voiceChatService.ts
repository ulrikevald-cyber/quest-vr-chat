import { socketService } from './socketService';

class VoiceChatService {
  private localStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private isInitialized: boolean = false;
  private speakingThreshold: number = 0.02;
  private checkInterval: number | null = null;

  async initialize(): Promise<boolean> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      this.localStream = stream;
      
      this.audioContext = new AudioContext();
      const source = this.audioContext.createMediaStreamSource(stream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      this.isInitialized = true;
      console.log('Voice chat initialiseret');
      return true;
    } catch (error) {
      console.error('Fejl ved initialisering af voice chat:', error);
      return false;
    }
  }

  startSpeakingDetection(): void {
    if (!this.analyser || this.checkInterval) return;

    this.checkInterval = window.setInterval(() => {
      if (!this.analyser) return;

      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);

      const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
      const normalized = average / 255;

      const isSpeaking = normalized > this.speakingThreshold;
      socketService.sendSpeaking(isSpeaking);
    }, 100);
  }

  stopSpeakingDetection(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  mute(): void {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = false;
      });
    }
  }

  unmute(): void {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((track) => {
        track.enabled = true;
      });
    }
  }

  setSpeakingThreshold(threshold: number): void {
    this.speakingThreshold = Math.max(0.001, Math.min(0.1, threshold));
  }

  getAudioLevel(): number {
    if (!this.analyser) return 0;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(dataArray);

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    return average / 255;
  }

  dispose(): void {
    this.stopSpeakingDetection();
    
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.isInitialized = false;
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}

export const voiceChatService = new VoiceChatService();
