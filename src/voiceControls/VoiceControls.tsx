import React, { useState } from "react";
import { useVoice } from "../voice/VoiceContext";
import { VoiceOrb } from "../components/VoiceOrb";
import { VoiceRecordingModal } from "../components/VoiceRecordingModal";

export default function VoiceControls() {
  const {
    voiceState,
    language,
    transcripts,
    interimText,
    isListening,
    startListening,
    stopListening,
    changeLanguage,
  } = useVoice();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
      setIsModalOpen(true);
    }
  };

  return (
    <>
      {/* Floating Bottom Dock */}
      <div className="fixed bottom-6 right-6 z-40">
        <VoiceOrb
          voiceState={voiceState}
          language={language}
          interimText={interimText}
          onToggle={toggleMic}
          onLanguageChange={changeLanguage}
          onOpenModal={() => setIsModalOpen(true)}
        />
      </div>

      {/* Full-Screen Immersive Voice Visualizer Modal */}
      <VoiceRecordingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        isListening={isListening}
        onToggleListening={toggleMic}
        interimText={interimText}
        transcripts={transcripts}
        language={language}
        onLanguageChange={changeLanguage}
      />
    </>
  );
}
