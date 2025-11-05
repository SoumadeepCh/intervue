'use client';

import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare, Users, Palette, Code } from 'lucide-react';
import { useInterviewStore } from '@/lib/store';

interface VideoControlsProps {
  onEndCall: () => void;
  onToggleChat?: () => void;
  showChat?: boolean;
  onToggleWhiteboard?: () => void;
  showWhiteboard?: boolean;
  onToggleCodeEditor?: () => void;
  showCodeEditor?: boolean;
}

export default function VideoControls({ 
  onEndCall, 
  onToggleChat, 
  showChat = false,
  onToggleWhiteboard,
  showWhiteboard = false,
  onToggleCodeEditor,
  showCodeEditor = false,
}: VideoControlsProps) {
  const { isVideoEnabled, isAudioEnabled, toggleVideo, toggleAudio, participants } = useInterviewStore();

  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center gap-4 bg-gray-900/90 backdrop-blur-sm rounded-full px-6 py-4 shadow-xl">
        <button
          onClick={toggleAudio}
          className={`p-3 rounded-full transition-colors ${
            isAudioEnabled
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          aria-label={isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}
        >
          {isAudioEnabled ? (
            <Mic className="h-5 w-5" />
          ) : (
            <MicOff className="h-5 w-5" />
          )}
        </button>

        <button
          onClick={toggleVideo}
          className={`p-3 rounded-full transition-colors ${
            isVideoEnabled
              ? 'bg-gray-700 hover:bg-gray-600 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          aria-label={isVideoEnabled ? 'Turn off video' : 'Turn on video'}
        >
          {isVideoEnabled ? (
            <Video className="h-5 w-5" />
          ) : (
            <VideoOff className="h-5 w-5" />
          )}
        </button>

        {onToggleChat && (
          <button
            onClick={onToggleChat}
            className={`p-3 rounded-full transition-colors ${
              showChat
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
            aria-label="Toggle chat"
          >
            <MessageSquare className="h-5 w-5" />
          </button>
        )}

        {onToggleWhiteboard && (
          <button
            onClick={onToggleWhiteboard}
            className={`p-3 rounded-full transition-colors ${
              showWhiteboard
                ? 'bg-purple-600 hover:bg-purple-700 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
            aria-label="Toggle whiteboard"
          >
            <Palette className="h-5 w-5" />
          </button>
        )}

        {onToggleCodeEditor && (
          <button
            onClick={onToggleCodeEditor}
            className={`p-3 rounded-full transition-colors ${
              showCodeEditor
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-gray-700 hover:bg-gray-600 text-white'
            }`}
            aria-label="Toggle code editor"
          >
            <Code className="h-5 w-5" />
          </button>
        )}

        <div className="flex items-center gap-2 px-4 text-white">
          <Users className="h-4 w-4" />
          <span className="text-sm font-medium">{participants.length + 1}</span>
        </div>

        <button
          onClick={onEndCall}
          className="p-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors"
          aria-label="End call"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

