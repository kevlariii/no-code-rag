import React, { useRef, useEffect } from 'react';
import { MessageSquare, AlertCircle, Sparkles, KeyRound } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatInput } from './ChatInput';
import { useStore } from '../../state/store';
import { chatWithRAG, generateId } from '../../api';

export const ChatPanel: React.FC = () => {
  const {
    messages,
    addMessage,
    isTyping,
    setIsTyping,
    documents,
    apiSettings,
    setSettingsOpen,
  } = useStore();
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const embeddedDocs = documents.filter((d) => d.status === 'embedded');
  const hasKnowledgeBase = embeddedDocs.length > 0;
  const hasApiKey = !!apiSettings.apiKey;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (content: string) => {
    if (!apiSettings.apiKey) {
      setSettingsOpen(true);
      return;
    }
    
    // Add user message
    const userMessage = {
      id: generateId(),
      role: 'user' as const,
      content,
      timestamp: new Date(),
    };
    addMessage(userMessage);

    // Generate AI response
    setIsTyping(true);
    const response = await chatWithRAG(
      content,
      apiSettings.apiKey,
      apiSettings.model,
      apiSettings.embeddingModel,
      {
        topK: 4,
        temperature: 0.7,
        maxNewTokens: 512,
      }
    );
    setIsTyping(false);
    addMessage(response);
  };

  return (
    <div className="h-full flex flex-col bg-[#FAFAFA]">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-white">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <MessageSquare size={20} className="text-gray-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Chat</h2>
              <p className="text-sm text-gray-500">
                {hasKnowledgeBase
                  ? `${embeddedDocs.length} document${embeddedDocs.length !== 1 ? 's' : ''} available`
                  : 'No documents indexed yet'}
              </p>
            </div>
          </div>

          {/* Knowledge base status indicator */}
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
              hasKnowledgeBase
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-amber-50 text-amber-600'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                hasKnowledgeBase ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            {hasKnowledgeBase ? 'Knowledge base active' : 'Generic mode'}
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
              <div className="p-4 bg-gray-100 rounded-2xl mb-4">
                <Sparkles size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Start a conversation
              </h3>
              <p className="text-gray-500 max-w-sm">
                Ask questions about your documents. The AI will use your
                knowledge base to provide accurate, contextual answers.
              </p>

              {/* Warning when no API key */}
              {!hasApiKey && (
                <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 border border-blue-100 rounded-xl max-w-sm">
                  <KeyRound
                    size={20}
                    className="text-blue-500 flex-shrink-0 mt-0.5"
                  />
                  <div className="text-left">
                    <p className="text-sm font-medium text-blue-700">
                      API key required
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      Click Settings in the top right to add your Hugging Face
                      API token.
                    </p>
                  </div>
                </div>
              )}

              {/* Warning when no knowledge base */}
              {hasApiKey && !hasKnowledgeBase && (
                <div className="mt-6 flex items-start gap-3 p-4 bg-amber-50 border border-amber-100 rounded-xl max-w-sm">
                  <AlertCircle
                    size={20}
                    className="text-amber-500 flex-shrink-0 mt-0.5"
                  />
                  <div className="text-left">
                    <p className="text-sm font-medium text-amber-700">
                      No documents indexed
                    </p>
                    <p className="text-xs text-amber-600 mt-1">
                      Add and index documents in the left panel to get
                      document-specific answers.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Typing indicator */}
          {isTyping && <TypingIndicator />}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={handleSendMessage} />
    </div>
  );
};
