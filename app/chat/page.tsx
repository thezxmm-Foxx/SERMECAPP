'use client';

import { useState, useRef, useEffect } from 'react';
import { useChat } from '@/contexts/ChatContext';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useNotification } from '@/contexts/ToastContext';
import { BottomNav } from '@/components/layout/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { generateId } from '@/lib/auth';
import { Send, Image, Trash2, X } from 'lucide-react';

export default function ChatPage() {
  const { user, isLoading } = useAuthGuard();
  const { messages, addMessage, deleteMessage } = useChat();
  const { success, error: showError } = useNotification();
  const [messageText, setMessageText] = useState('');
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);
  const [deleteMenuOpen, setDeleteMenuOpen] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setSelectedPhotos([...selectedPhotos, result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setSelectedPhotos(selectedPhotos.filter((_, i) => i !== index));
  };

  const handleSendMessage = () => {
    if ((!messageText.trim() && selectedPhotos.length === 0) || !user) return;

    const newMessage = {
      id: generateId(),
      senderName: user.name,
      senderRole: user.role,
      senderId: user.id,
      content: messageText || (selectedPhotos.length > 0 ? '📷 Fotos compartidas' : ''),
      photos: selectedPhotos.length > 0 ? selectedPhotos : undefined,
      timestamp: new Date(),
    };

    addMessage(newMessage);
    setMessageText('');
    setSelectedPhotos([]);
    success('Mensaje enviado');
  };

  const handleDeleteMessage = (messageId: string, deleteForAll: boolean) => {
    deleteMessage(messageId, deleteForAll, user?.id || '');
    setDeleteMenuOpen(null);
    success(deleteForAll ? 'Mensaje eliminado para todos' : 'Mensaje eliminado para ti');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const formatTime = (date: Date) => {
    const d = new Date(date);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const isYesterday = new Date(now.getTime() - 86400000).toDateString() === d.toDateString();

    if (isToday) {
      return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
    } else if (isYesterday) {
      return 'Ayer';
    } else {
      return d.toLocaleDateString('es-PE', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-card border-b border-border px-4 py-4">
        <h1 className="text-2xl font-display font-bold text-primary">Chat del Equipo</h1>
      </div>

      {/* Messages - with proper spacing for input bar */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-40">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-center">Sin mensajes. ¡Inicia la conversación!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.senderId === user?.id ? 'justify-end' : 'justify-start'} group`}
            >
              <div className="flex items-end gap-2">
                <Card
                  className={`max-w-xs px-4 py-2 ${
                    message.senderId === user?.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">{message.senderName}</span>
                    <span className="text-xs opacity-75">{formatTime(message.timestamp)}</span>
                  </div>
                  {message.content && <p className="text-sm">{message.content}</p>}
                  
                  {/* Photos Grid */}
                  {message.photos && message.photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {message.photos.map((photo, idx) => (
                        <img
                          key={idx}
                          src={photo}
                          alt={`Foto ${idx + 1}`}
                          className="w-full h-24 object-cover rounded cursor-pointer hover:opacity-80 transition"
                          onClick={() => setExpandedPhoto(photo)}
                        />
                      ))}
                    </div>
                  )}

                  {message.quotationId && (
                    <p className="text-xs opacity-75 mt-1">📎 Cotización: {message.quotationId.slice(0, 6)}</p>
                  )}
                </Card>

                {/* Delete Button (visible on hover) */}
                {message.senderId === user?.id && (
                  <div className="relative">
                    <button
                      onClick={() => setDeleteMenuOpen(deleteMenuOpen === message.id ? null : message.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-muted rounded"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                    
                    {/* Delete Menu */}
                    {deleteMenuOpen === message.id && (
                      <div className="absolute bottom-8 right-0 bg-card border border-border rounded-lg shadow-lg z-50">
                        <button
                          onClick={() => handleDeleteMessage(message.id, true)}
                          className="block w-full text-left px-3 py-2 text-sm hover:bg-muted hover:rounded-t-lg text-foreground"
                        >
                          Eliminar para todos
                        </button>
                        <button
                          onClick={() => handleDeleteMessage(message.id, false)}
                          className="block w-full text-left px-3 py-2 text-sm hover:bg-muted hover:rounded-b-lg text-foreground border-t border-border"
                        >
                          Eliminar para ti
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Photo Preview */}
      {expandedPhoto && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-2xl max-h-96">
            <img src={expandedPhoto} alt="Foto ampliada" className="w-full h-full object-contain" />
            <button
              onClick={() => setExpandedPhoto(null)}
              className="absolute top-2 right-2 bg-destructive hover:bg-destructive/90 text-white rounded-full p-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Message Input - Fixed at bottom without interfering */}
      <div className="fixed bottom-20 left-0 right-0 bg-card border-t border-border p-3 z-20">
        <div className="max-w-full">
          {/* Photo Preview */}
          {selectedPhotos.length > 0 && (
            <div className="flex gap-2 mb-2 pb-2 border-b border-border flex-wrap">
              {selectedPhotos.map((photo, idx) => (
                <div key={idx} className="relative">
                  <img
                    src={photo}
                    alt={`Preview ${idx}`}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <button
                    onClick={() => removePhoto(idx)}
                    className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Input Row */}
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Escribe un mensaje..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
              className="flex-1"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-2 hover:bg-muted rounded-lg transition"
              title="Agregar foto"
            >
              <Image className="w-5 h-5 text-primary" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleAddPhoto}
              className="hidden"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!messageText.trim() && selectedPhotos.length === 0}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-3"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
