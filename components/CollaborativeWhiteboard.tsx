'use client';

import { useEffect, useRef, useState } from 'react';
import { ReactSketchCanvas, ReactSketchCanvasRef } from 'react-sketch-canvas';
import { X, Trash2, Download } from 'lucide-react';
import { useInterviewStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';

interface CollaborativeWhiteboardProps {
  roomId: string;
  onClose: () => void;
}

export default function CollaborativeWhiteboard({ roomId, onClose }: CollaborativeWhiteboardProps) {
  const canvasRef = useRef<ReactSketchCanvasRef>(null);
  const socketRef = useRef<any>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const { currentInterviewId } = useInterviewStore();

  useEffect(() => {
    if (!roomId) return;

    const socket = getSocket();
    socketRef.current = socket;

    // Listen for drawing events from other users
    const handlePathsChange = async (pathsData: any) => {
      if (canvasRef.current && !isDrawing) {
        try {
          // Extract paths from the socket event payload (may be wrapped in an object)
          const paths = pathsData?.paths || pathsData;
          // Parse JSON string if needed, otherwise use the array directly
          const pathsArray = typeof paths === 'string' ? JSON.parse(paths) : paths;
          await canvasRef.current.loadPaths(pathsArray);
        } catch (error) {
          console.error('Error loading paths:', error);
        }
      }
    };

    socket.on('whiteboard-draw', handlePathsChange);

    // Listen for clear events
    const handleClear = () => {
      if (canvasRef.current && !isDrawing) {
        canvasRef.current.clearCanvas();
      }
    };

    socket.on('whiteboard-clear', handleClear);

    return () => {
      socket.off('whiteboard-draw', handlePathsChange);
      socket.off('whiteboard-clear', handleClear);
    };
  }, [roomId, isDrawing]);

  const handleStroke = async () => {
    if (!socketRef.current || !roomId || !canvasRef.current) return;
    
    setIsDrawing(true);
    
    // Get the current paths from the canvas
    const paths = await canvasRef.current.exportPaths();
    
    // Broadcast drawing to all participants
    socketRef.current.emit('whiteboard-draw', {
      roomId,
      paths,
    });
    
    // Small delay to prevent too many updates
    setTimeout(() => setIsDrawing(false), 300);
  };

  const handleClear = async () => {
    if (!socketRef.current || !roomId) return;
    
    if (canvasRef.current) {
      canvasRef.current.clearCanvas();
    }
    
    // Broadcast clear to all participants
    socketRef.current.emit('whiteboard-clear', { roomId });
  };

  const handleExport = async () => {
    if (!canvasRef.current) return;
    
    try {
      const image = await canvasRef.current.exportImage('png');
      const link = document.createElement('a');
      link.download = `whiteboard-${Date.now()}.png`;
      link.href = image;
      link.click();
    } catch (error) {
      console.error('Error exporting image:', error);
    }
  };

  return (
    <div className="absolute inset-0 bg-gray-900 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Collaborative Whiteboard</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Export as PNG"
          >
            <Download className="h-5 w-5" />
          </button>
          <button
            onClick={handleClear}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Clear Canvas"
          >
            <Trash2 className="h-5 w-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative bg-white">
        <ReactSketchCanvas
          ref={canvasRef}
          strokeColor="#000000"
          strokeWidth={3}
          canvasColor="#FFFFFF"
          onChange={handleStroke}
          onStroke={handleStroke}
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </div>
  );
}

