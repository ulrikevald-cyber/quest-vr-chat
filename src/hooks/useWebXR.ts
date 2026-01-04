import { useState, useEffect, useCallback } from 'react';

interface XRSessionState {
  isSupported: boolean;
  isActive: boolean;
  session: XRSession | null;
}

export function useWebXR() {
  const [xrState, setXrState] = useState<XRSessionState>({
    isSupported: false,
    isActive: false,
    session: null,
  });

  useEffect(() => {
    if ('xr' in navigator) {
      (navigator as Navigator & { xr: XRSystem }).xr.isSessionSupported('immersive-vr')
        .then((supported) => {
          setXrState((prev) => ({ ...prev, isSupported: supported }));
        })
        .catch(() => {
          setXrState((prev) => ({ ...prev, isSupported: false }));
        });
    }
  }, []);

  const startSession = useCallback(async () => {
    if (!xrState.isSupported) {
      throw new Error('WebXR understøttes ikke på denne enhed');
    }

    try {
      const session = await (navigator as Navigator & { xr: XRSystem }).xr.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking', 'layers'],
      });

      session.addEventListener('end', () => {
        setXrState({ isSupported: true, isActive: false, session: null });
      });

      setXrState({ isSupported: true, isActive: true, session });
      return session;
    } catch (error) {
      console.error('Fejl ved start af XR session:', error);
      throw error;
    }
  }, [xrState.isSupported]);

  const endSession = useCallback(() => {
    if (xrState.session) {
      xrState.session.end();
    }
  }, [xrState.session]);

  return {
    ...xrState,
    startSession,
    endSession,
  };
}
