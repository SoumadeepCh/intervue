'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VideoPlayer from '@/components/VideoPlayer';
import VideoControls from '@/components/VideoControls';
import ChatPanel from '@/components/ChatPanel';
import CollaborativeWhiteboard from '@/components/CollaborativeWhiteboard';
import CollaborativeCodeEditor from '@/components/CollaborativeCodeEditor';
import { useInterviewStore } from '@/lib/store';
import { useSocket } from '@/hooks/useSocket';

export default function InterviewRoom() {
  const params = useParams();
  const router = useRouter();
  const interviewId = params.id as string;
  const [showChat, setShowChat] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [userName, setUserName] = useState('You');
  const [userId, setUserId] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    localStream,
    participants,
    setLocalStream,
    setCurrentInterview,
    setCurrentUserId,
    reset,
    socketConnected,
  } = useInterviewStore();

  useEffect(() => {
    // Get user name and ID from localStorage or generate
    const storedName = localStorage.getItem('interviewUserName') || 'Interviewer';
    const storedUserId = localStorage.getItem('interviewUserId') || `user_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    setUserName(storedName);
    setUserId(storedUserId);
    localStorage.setItem('interviewUserId', storedUserId);
    setCurrentUserId(storedUserId);
    
    // Initialize media stream
    initializeMedia();
    setCurrentInterview(interviewId);

    return () => {
      cleanup();
    };
  }, [interviewId]);

  // Initialize Socket.io connection (only when userName and userId are set)
  const { sendChatMessage } = useSocket(
    interviewId && userName && userId ? interviewId : null,
    userName || '',
    userId || ''
  );

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      setHasJoined(true);
    } catch (error) {
      console.error('Error accessing media devices:', error);
      setError('Unable to access camera/microphone. Please check permissions.');
    }
  };

  const cleanup = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    reset();
  };

  const handleEndCall = () => {
    cleanup();
    router.push('/dashboard');
  };

  const currentParticipant = {
    id: 'local',
    name: userName,
    isVideoEnabled: true,
    isAudioEnabled: true,
    stream: localStream || undefined,
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Interview Room</h1>
          <p className="text-sm text-gray-400">Room ID: {interviewId}</p>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 overflow-hidden relative">
        {hasJoined ? (
          <div className="h-full grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Local video */}
            <VideoPlayer participant={currentParticipant} isLocal className="h-full" />
            
            {/* Remote participants */}
            {participants.map((participant) => (
              <VideoPlayer
                key={participant.id}
                participant={participant}
                className="h-full"
              />
            ))}

            {/* Placeholder for additional participants */}
            {participants.length === 0 && (
              <div className="h-full bg-gray-800 rounded-lg flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <p className="text-lg mb-2">Waiting for participants...</p>
                  <p className="text-sm">Share the room ID to invite others</p>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-white text-center">
              <p className="text-xl mb-4">Joining interview room...</p>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
            </div>
          </div>
        )}

        {/* Chat Panel */}
        {showChat && (
          <ChatPanel
            onClose={() => setShowChat(false)}
            currentUserName={userName}
            onSendMessage={sendChatMessage}
          />
        )}

        {/* Whiteboard */}
        {showWhiteboard && (
          <CollaborativeWhiteboard
            roomId={interviewId}
            onClose={() => setShowWhiteboard(false)}
          />
        )}

        {/* Code Editor */}
        {showCodeEditor && (
          <CollaborativeCodeEditor
            roomId={interviewId}
            onClose={() => setShowCodeEditor(false)}
          />
        )}

        {/* Connection Status */}
        {!socketConnected && (
          <div className="absolute top-4 right-4 bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm z-50">
            Connecting to room...
          </div>
        )}

        {socketConnected && (
          <div className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg text-sm z-50">
            Connected
          </div>
        )}

        {error && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-lg text-sm z-50">
            {error}
          </div>
        )}
      </div>

      {/* Controls */}
      <VideoControls
        onEndCall={handleEndCall}
        onToggleChat={() => {
          setShowChat(!showChat);
          // Close other panels when opening chat
          if (!showChat) {
            setShowWhiteboard(false);
            setShowCodeEditor(false);
          }
        }}
        showChat={showChat}
        onToggleWhiteboard={() => {
          setShowWhiteboard(!showWhiteboard);
          // Close other panels when opening whiteboard
          if (!showWhiteboard) {
            setShowChat(false);
            setShowCodeEditor(false);
          }
        }}
        showWhiteboard={showWhiteboard}
        onToggleCodeEditor={() => {
          setShowCodeEditor(!showCodeEditor);
          // Close other panels when opening code editor
          if (!showCodeEditor) {
            setShowChat(false);
            setShowWhiteboard(false);
          }
        }}
        showCodeEditor={showCodeEditor}
      />
    </div>
  );
}

