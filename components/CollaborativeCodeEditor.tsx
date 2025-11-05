'use client';

import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { X, Download, Code } from 'lucide-react';
import { getSocket } from '@/lib/socket';
import type * as monaco from 'monaco-editor';

interface CollaborativeCodeEditorProps {
  roomId: string;
  onClose: () => void;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'json', label: 'JSON' },
  { value: 'markdown', label: 'Markdown' },
];

export default function CollaborativeCodeEditor({ roomId, onClose }: CollaborativeCodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const socketRef = useRef<any>(null);
  const [code, setCode] = useState('// Start coding together...\n\n');
  const [language, setLanguage] = useState('javascript');
  const [isUpdatingFromRemote, setIsUpdatingFromRemote] = useState(false);

  useEffect(() => {
    if (!roomId) return;

    const socket = getSocket();
    socketRef.current = socket;

    // Listen for code changes from other users
    const handleCodeChange = (data: { code: string; userId: string }) => {
      if (data.userId !== socket.id && editorRef.current) {
        setIsUpdatingFromRemote(true);
        setCode(data.code);
        editorRef.current.setValue(data.code);
        setTimeout(() => setIsUpdatingFromRemote(false), 100);
      }
    };

    // Listen for language changes
    const handleLanguageChange = (data: { language: string; userId: string }) => {
      if (data.userId !== socket.id) {
        setLanguage(data.language);
      }
    };

    // Listen for sync events (initial state)
    const handleSync = (data: { code: string; language?: string; userId: string }) => {
      if (editorRef.current) {
        setIsUpdatingFromRemote(true);
        if (data.code) {
          setCode(data.code);
          editorRef.current.setValue(data.code);
        }
        if (data.language) {
          setLanguage(data.language);
        }
        setTimeout(() => setIsUpdatingFromRemote(false), 100);
      }
    };

    // Request initial code when joining
    socket.emit('code-editor-sync', { roomId });
    
    socket.on('code-editor-change', handleCodeChange);
    socket.on('code-editor-language', handleLanguageChange);
    socket.on('code-editor-sync', handleSync);

    return () => {
      socket.off('code-editor-change', handleCodeChange);
      socket.off('code-editor-language', handleLanguageChange);
      socket.off('code-editor-sync', handleSync);
    };
  }, [roomId]);

  const handleEditorDidMount = (editor: monaco.editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;

    // Listen for local changes
    editor.onDidChangeModelContent(() => {
      if (!isUpdatingFromRemote && socketRef.current) {
        const value = editor.getValue();
        setCode(value);
        
        // Broadcast changes (debounced)
        socketRef.current.emit('code-editor-change', {
          roomId,
          code: value,
          userId: socketRef.current.id,
        });
      }
    });
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    
    if (socketRef.current) {
      socketRef.current.emit('code-editor-language', {
        roomId,
        language: newLanguage,
        userId: socketRef.current.id,
      });
    }
  };

  const handleDownload = () => {
    const extension = language === 'javascript' ? 'js' : 
                     language === 'typescript' ? 'ts' :
                     language === 'python' ? 'py' :
                     language === 'java' ? 'java' :
                     language === 'cpp' ? 'cpp' :
                     language === 'csharp' ? 'cs' :
                     language === 'go' ? 'go' :
                     language === 'rust' ? 'rs' :
                     language === 'php' ? 'php' :
                     language === 'ruby' ? 'rb' :
                     language === 'html' ? 'html' :
                     language === 'css' ? 'css' :
                     language === 'json' ? 'json' :
                     'txt';
    
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `code.${extension}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute inset-0 bg-gray-900 z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Collaborative Code Editor</h2>
          </div>
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-3 py-1 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Download Code"
          >
            <Download className="h-5 w-5" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={(value) => {
            if (!isUpdatingFromRemote && value !== undefined) {
              setCode(value);
            }
          }}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            formatOnPaste: true,
            formatOnType: true,
          }}
        />
      </div>
    </div>
  );
}

