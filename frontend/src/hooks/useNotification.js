// ============================================================
// hooks/useNotification.js — Browser Notification + Sounds
// ============================================================
//
// WHAT THIS DOES:
//   - Plays a sound when a new message arrives
//   - Shows browser notification if tab is not focused
//   - Requests notification permission on mount
//
// ============================================================

import { useEffect, useRef, useCallback } from "react";

export const useNotification = () => {
  const audioRef = useRef(null);

  // ─── Create audio element on mount ───
  useEffect(() => {
    // Create a simple notification sound using Web Audio API
    // (no external sound file needed!)
    audioRef.current = createNotificationSound();

    // Request browser notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // ─── Play notification sound ───
  const playSound = useCallback(() => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {
          // Browsers block autoplay; user interaction needed first
        });
      }
    } catch (error) {
      // Ignore audio errors
    }
  }, []);

  // ─── Show browser notification ───
  const showNotification = useCallback((title, body) => {
    // Only show if tab is not focused
    if (document.hidden && "Notification" in window && Notification.permission === "granted") {
      const notification = new Notification(title, {
        body,
        icon: "💬",
        tag: "chat-message", // Replaces previous notification
      });

      // Auto-close after 4 seconds
      setTimeout(() => notification.close(), 4000);

      // Focus window on click
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  }, []);

  // ─── Notify for new message ───
  const notifyNewMessage = useCallback(
    (senderName, text) => {
      playSound();
      showNotification(
        `New message from ${senderName}`,
        text.length > 50 ? text.substring(0, 50) + "..." : text
      );
    },
    [playSound, showNotification]
  );

  return {
    playSound,
    showNotification,
    notifyNewMessage,
  };
};

// ─── Create a simple notification sound ───
// Uses Web Audio API to generate a short "ding" sound
// No external file needed!
function createNotificationSound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 0.15, audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate a pleasant ding sound
    for (let i = 0; i < buffer.length; i++) {
      const t = i / audioContext.sampleRate;
      // Two overlapping frequencies for a richer sound
      data[i] = Math.sin(2 * Math.PI * 880 * t) * 0.3 * Math.exp(-8 * t)
              + Math.sin(2 * Math.PI * 1320 * t) * 0.2 * Math.exp(-10 * t);
    }

    // Convert to a playable audio element
    const offlineCtx = new OfflineAudioContext(1, buffer.length, audioContext.sampleRate);
    const source = offlineCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(offlineCtx.destination);
    source.start();

    // Create reusable audio element
    const audio = new Audio();
    offlineCtx.startRendering().then((renderedBuffer) => {
      const wav = audioBufferToWav(renderedBuffer);
      const blob = new Blob([wav], { type: "audio/wav" });
      audio.src = URL.createObjectURL(blob);
      audio.volume = 0.5;
    });

    audioContext.close();
    return audio;
  } catch (e) {
    return null;
  }
}

// ─── Convert AudioBuffer to WAV format ───
function audioBufferToWav(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  const data = buffer.getChannelData(0);
  const dataLength = data.length * bytesPerSample;
  const headerLength = 44;
  const arrayBuffer = new ArrayBuffer(headerLength + dataLength);
  const view = new DataView(arrayBuffer);

  // WAV header
  writeString(view, 0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, "WAVE");
  writeString(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, "data");
  view.setUint32(40, dataLength, true);

  // Write samples
  let offset = 44;
  for (let i = 0; i < data.length; i++) {
    const sample = Math.max(-1, Math.min(1, data[i]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }

  return arrayBuffer;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}
