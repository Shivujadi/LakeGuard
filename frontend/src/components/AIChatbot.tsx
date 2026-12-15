import React, { useState } from 'react';

export const AIChatbot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [sessionId, setSessionId] = useState<string>();
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hello! I'm your LakeGuard AI Assistant. How can I help you today?"
    }
  ]);

  const sendMessage = async (question: string) => {
    if (!question.trim() || loading || !accessKey) return;

    setMessages(prev => [
      ...prev,
      { role: 'user', text: question }
    ]);

    setMessage('');
    setLoading(true);

    try {
      const response = await fetch(
        'https://lakeguard-4.onrender.com/api/chat',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-chat-key': accessKey
          },
          body: JSON.stringify({
            message: question,
            session_id: sessionId
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          response.status === 401
            ? 'Incorrect access key.'
            : 'AI assistant unavailable.'
        );
      }

      setSessionId(data.session_id);

      setMessages(prev => [
        ...prev,
        { role: 'assistant', text: data.reply }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: error instanceof Error
            ? error.message
            : 'Unable to connect. Please try again.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">

      {open && (
        <div className="mb-4 w-[360px] max-w-[calc(100vw-48px)] bg-slate-950 border border-slate-700 rounded-2xl shadow-2xl text-white overflow-hidden">

          <div className="bg-slate-900 p-4 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-cyan-400">
                LakeGuard AI Assistant
              </h3>
              <p className="text-xs text-slate-400">
                Application & Monitoring Support
              </p>
            </div>

            <button onClick={() => setOpen(false)}
              aria-label="Close chat">
              ✕
            </button>
          </div>

          <div className="p-3 border-b border-slate-700">
            <input
              type="password"
              value={accessKey}
              onChange={e => {
                setAccessKey(e.target.value);
                setSessionId(undefined);
              }}
              placeholder="Private testing access key"
              className="w-full bg-slate-900 rounded-lg p-2 text-sm border border-slate-700"
            />
          </div>

          <div className="h-64 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`p-3 rounded-xl text-sm whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-cyan-800 ml-8'
                    : 'bg-slate-800 mr-8'
                }`}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <p className="text-cyan-400 text-sm">
                LakeGuard AI is thinking...
              </p>
            )}
          </div>

          <div className="px-3 space-y-2">
            {[
              "How many incidents today?",
              "Which cameras are inactive?",
              "Show dumping hotspots"
            ].map(question => (
              <button
                key={question}
                disabled={loading || !accessKey}
                onClick={() => sendMessage(question)}
                className="block w-full text-left text-xs border border-slate-700 rounded-lg p-2 hover:bg-slate-800 disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              sendMessage(message);
            }}
            className="flex gap-2 p-3"
          >
            <input
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Ask LakeGuard AI..."
              maxLength={2000}
              className="flex-1 min-w-0 bg-slate-900 rounded-lg p-3 text-sm border border-slate-700"
            />

            <button
              type="submit"
              disabled={loading || !accessKey}
              className="bg-cyan-600 px-3 rounded-lg disabled:opacity-50"
            >
              Send
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 pb-3">
            Private Test · MVP Simulation Mode
          </p>
        </div>
      )}

      <button
        onClick={() => setOpen(!open)}
        className="bg-cyan-600 hover:bg-cyan-500 text-white px-5 py-3 rounded-full shadow-xl font-semibold"
      >
        {open ? 'Close Assistant' : 'AI Assistant'}
      </button>

    </div>
  );
};
