import { AudioModule, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useCallback, useEffect, useState } from 'react';

import { VOICE_RECORDING_OPTIONS } from '@/lib/voice/recordingOptions';

export type VoicePermissionState = 'unknown' | 'granted' | 'denied';

export function useVoiceRecorder() {
  const recorder = useAudioRecorder(VOICE_RECORDING_OPTIONS);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [permission, setPermission] = useState<VoicePermissionState>('unknown');
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await AudioModule.requestRecordingPermissionsAsync();
        if (!cancelled) {
          setPermission(status.granted ? 'granted' : 'denied');
        }
        await setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: true,
        });
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Could not initialize audio.');
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const startRecording = useCallback(async () => {
    if (permission === 'denied') {
      setError(
        'Microphone access is denied. Enable microphone permission in system settings to record.',
      );
      return false;
    }
    setError(null);
    try {
      await recorder.prepareToRecordAsync(VOICE_RECORDING_OPTIONS);
      recorder.record();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start recording.');
      return false;
    }
  }, [permission, recorder]);

  const pauseRecording = useCallback(() => {
    try {
      recorder.pause();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not pause recording.');
    }
  }, [recorder]);

  const resumeRecording = useCallback(() => {
    try {
      recorder.record();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not resume recording.');
    }
  }, [recorder]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    try {
      await recorder.stop();
      return recorder.uri;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not stop recording.');
      return null;
    }
  }, [recorder]);

  const resetRecorder = useCallback(async () => {
    try {
      await recorder.prepareToRecordAsync(VOICE_RECORDING_OPTIONS);
    } catch {
      // Ignore — next user action will surface errors.
    }
  }, [recorder]);

  return {
    ready,
    permission,
    error,
    setError,
    recorderState,
    isRecording: recorderState.isRecording,
    isPaused: recorderState.durationMillis > 0 && !recorderState.isRecording && recorderState.canRecord,
    durationMillis: recorderState.durationMillis,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    resetRecorder,
  };
}