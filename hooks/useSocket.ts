'use client';

import { useEffect, useRef } from 'react';
import { getSocket, disconnectSocket } from '@/lib/socket';
import { useInterviewStore } from '@/lib/store';
import type { Socket } from 'socket.io-client';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

export const useSocket = (roomId: string | null, userName: string, userId: string) => {
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const {
    addParticipant,
    removeParticipant,
    updateParticipant,
    addMessage,
    setSocketConnected,
    setCurrentInterview,
    participants,
    localStream,
  } = useInterviewStore();

  // Helper functions
  const sendOffer = (targetSocketId: string, offer: RTCSessionDescriptionInit) => {
    if (!socketRef.current || !roomId) return;
    socketRef.current.emit('offer', {
      roomId,
      offer,
      targetSocketId,
    });
  };

  const sendAnswer = (targetSocketId: string, answer: RTCSessionDescriptionInit) => {
    if (!socketRef.current || !roomId) return;
    socketRef.current.emit('answer', {
      roomId,
      answer,
      targetSocketId,
    });
  };

  const sendIceCandidate = (targetSocketId: string, candidate: RTCIceCandidateInit) => {
    if (!socketRef.current || !roomId) return;
    socketRef.current.emit('ice-candidate', {
      roomId,
      candidate,
      targetSocketId,
    });
  };

  // Create peer connection
  const createPeerConnection = async (targetSocketId: string, isInitiator: boolean): Promise<RTCPeerConnection> => {
    if (!localStream) {
      throw new Error('Local stream not available');
    }

    const peerConnection = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionsRef.current.set(targetSocketId, peerConnection);

    // Add local stream tracks
    localStream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStream);
    });

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log('Received remote stream from:', targetSocketId);
      const remoteStream = event.streams[0];
      
      // Update participant with remote stream
      const participant = participants.find(p => p.socketId === targetSocketId);
      if (participant) {
        updateParticipant(participant.id, { stream: remoteStream });
      }
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        sendIceCandidate(targetSocketId, event.candidate);
      }
    };

    // Handle connection state changes
    peerConnection.onconnectionstatechange = () => {
      console.log(`Peer connection state with ${targetSocketId}:`, peerConnection.connectionState);
      
      if (peerConnection.connectionState === 'failed' || peerConnection.connectionState === 'disconnected') {
        // Try to reconnect
        setTimeout(() => {
          if (peerConnection.connectionState === 'failed') {
            peerConnection.restartIce();
          }
        }, 1000);
      }
    };

    // If we're the initiator, create and send offer
    if (isInitiator) {
      try {
        const offer = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offer);
        sendOffer(targetSocketId, offer);
      } catch (error) {
        console.error('Error creating offer:', error);
      }
    }

    return peerConnection;
  };

  useEffect(() => {
    if (!roomId || !userName || !userId) return;

    const socket = getSocket();
    socketRef.current = socket;

    // Function to join room once connected
    const joinRoom = () => {
      console.log('Joining room:', roomId, 'as', userName);
      socket.emit('join-room', { roomId, userName, userId });
    };

    // If socket is already connected, join immediately
    if (socket.connected) {
      console.log('Socket already connected, joining room');
      setSocketConnected(true);
      joinRoom();
    } else {
      // Wait for connection before joining
      console.log('Socket not connected, waiting...');
      socket.once('connect', () => {
        console.log('Socket connected, now joining room');
        setSocketConnected(true);
        joinRoom();
      });
      socket.connect();
    }

    // Handle room events
    socket.on('room-joined', ({ roomId: joinedRoomId }) => {
      console.log('Joined room:', joinedRoomId);
      setCurrentInterview(joinedRoomId);
    });

    socket.on('room-not-found', ({ roomId: notFoundRoomId }) => {
      console.error('Room not found:', notFoundRoomId);
      // This shouldn't happen anymore as rooms are auto-created, but keep for safety
      console.warn('Room not found event received, but rooms should auto-create');
    });

    socket.on('room-participants', async ({ participants: existingParticipants }) => {
      console.log('Existing participants:', existingParticipants);
      for (const p of existingParticipants) {
        if (p.socketId !== socket.id && localStream) {
          // Add participant first
          addParticipant({
            id: p.id || p.socketId,
            name: p.name,
            socketId: p.socketId,
            isVideoEnabled: true,
            isAudioEnabled: true,
          });

          // Create peer connection for existing participant
          await createPeerConnection(p.socketId, false);
        }
      }
    });

    socket.on('user-joined', async ({ userId: joinedUserId, userName: joinedUserName, socketId }) => {
      console.log('User joined:', joinedUserName, socketId);
      if (joinedUserId !== userId && localStream) {
        // Add participant
        addParticipant({
          id: joinedUserId || socketId,
          name: joinedUserName,
          socketId,
          isVideoEnabled: true,
          isAudioEnabled: true,
        });

        // Create peer connection (we initiate as we're already in the room)
        await createPeerConnection(socketId, true);
      }
    });

    socket.on('user-left', ({ socketId }) => {
      console.log('User left:', socketId);
      // Close peer connection
      const peerConnection = peerConnectionsRef.current.get(socketId);
      if (peerConnection) {
        peerConnection.close();
        peerConnectionsRef.current.delete(socketId);
      }

      const participant = participants.find(p => p.socketId === socketId);
      if (participant) {
        removeParticipant(participant.id);
      }
    });

    // Handle WebRTC signaling
    socket.on('offer', async ({ offer, socketId: fromSocketId }) => {
      console.log('Received offer from:', fromSocketId);
      if (!localStream) return;

      let peerConnection = peerConnectionsRef.current.get(fromSocketId);
      
      // Create peer connection if it doesn't exist
      if (!peerConnection) {
        peerConnection = await createPeerConnection(fromSocketId, false);
      }

      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        
        sendAnswer(fromSocketId, answer);
      } catch (error) {
        console.error('Error handling offer:', error);
      }
    });

    socket.on('answer', async ({ answer, socketId: fromSocketId }) => {
      console.log('Received answer from:', fromSocketId);
      const peerConnection = peerConnectionsRef.current.get(fromSocketId);
      
      if (peerConnection) {
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        } catch (error) {
          console.error('Error handling answer:', error);
        }
      }
    });

    socket.on('ice-candidate', ({ candidate, socketId: fromSocketId }) => {
      console.log('Received ICE candidate from:', fromSocketId);
      const peerConnection = peerConnectionsRef.current.get(fromSocketId);
      
      if (peerConnection && candidate) {
        try {
          peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
          console.error('Error adding ICE candidate:', error);
        }
      }
    });

    // Handle chat messages
    socket.on('chat-message', (message) => {
      addMessage({
        sender: message.sender,
        content: message.content,
      });
    });

    socket.on('connect', () => {
      console.log('Socket connected');
      // Connection handling is done in useEffect
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setSocketConnected(false);
    });

    // Cleanup on unmount
    return () => {
      // Close all peer connections
      peerConnectionsRef.current.forEach((pc) => {
        pc.close();
      });
      peerConnectionsRef.current.clear();

      if (roomId) {
        socket.emit('leave-room', { roomId });
      }
      socket.off('room-joined');
      socket.off('room-not-found');
      socket.off('room-participants');
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      socket.off('chat-message');
      socket.off('connect');
      socket.off('disconnect');
    };
  }, [roomId, userName, userId, localStream]);

  const sendChatMessage = (content: string) => {
    if (!socketRef.current || !roomId) return;
    socketRef.current.emit('chat-message', {
      roomId,
      message: content,
      userName,
      userId,
    });
  };

  return {
    socket: socketRef.current,
    sendChatMessage,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
  };
};

