'use client';

import { useEffect, useRef } from 'react';
import { InterviewParticipant } from '@/lib/store';
import { Mic, MicOff, Video, VideoOff, User } from 'lucide-react';

interface VideoPlayerProps {
  participant: InterviewParticipant;
  isLocal?: boolean;
  className?: string;
}

export default function VideoPlayer({ participant, isLocal = false, className = '' }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && participant.stream) {
      videoRef.current.srcObject = participant.stream;
    }
  }, [participant.stream]);

  return (
    <div className={`relative bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      {participant.stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800">
          <User className="h-24 w-24 text-gray-500" />
        </div>
      )}
      
      {/* Overlay with participant info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
        <div className="flex items-center justify-between">
          <span className="text-white font-medium">{participant.name}</span>
          <div className="flex gap-2">
            {participant.isAudioEnabled ? (
              <Mic className="h-4 w-4 text-white" />
            ) : (
              <MicOff className="h-4 w-4 text-red-400" />
            )}
            {participant.isVideoEnabled ? (
              <Video className="h-4 w-4 text-white" />
            ) : (
              <VideoOff className="h-4 w-4 text-red-400" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

