import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { conversationService } from "../services/conversationService";
import {
  formatDateTime,
  getConversationTitle,
  getSubjectBadge,
} from "../utils/helpers";
import { useAuth } from "../context/AuthContext";
import { EmptyState } from "./ui/EmptyState";
import { LoadingSpinner } from "./ui/LoadingSpinner";

export const ChatPanel = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [messageLoading, setMessageLoading] = useState(false);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const response = await conversationService.getAll();
      setConversations(response.conversations);
      if (!selectedConversation && response.conversations.length) {
        setSelectedConversation(response.conversations[0]);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load conversations");
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    if (!conversationId) return;

    try {
      setMessageLoading(true);
      const response = await conversationService.getMessages(conversationId);
      setMessages(response.messages);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      setMessageLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation?._id) {
      loadMessages(selectedConversation._id);
    }
  }, [selectedConversation?._id]);

  const conversationRows = useMemo(
    () =>
      conversations.map((conversation) => ({
        ...conversation,
        title: getConversationTitle(conversation, user?._id),
        unread: conversation.unreadBy?.includes(user?._id),
      })),
    [conversations, user?._id]
  );

  const handleSend = async (event) => {
    event.preventDefault();

    if (!selectedConversation?._id || !text.trim()) return;

    try {
      const response = await conversationService.sendMessage(selectedConversation._id, { text });
      setMessages((current) => [...current, response.chatMessage]);
      setText("");
      await loadConversations();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading conversations..." />;
  }

  if (!conversations.length) {
    return (
      <EmptyState
        title="No conversations yet"
        description="Start a conversation from a pet or product details page to see it here."
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px,1fr]">
      <aside className="card-panel overflow-hidden">
        <div className="border-b border-orange-100 px-5 py-4">
          <h3 className="text-lg font-bold text-ink">Conversations</h3>
        </div>
        <div className="max-h-[640px] overflow-y-auto">
          {conversationRows.map((conversation) => (
            <button
              key={conversation._id}
              type="button"
              onClick={() => setSelectedConversation(conversation)}
              className={`flex w-full flex-col gap-2 border-b border-orange-50 px-5 py-4 text-left transition ${
                selectedConversation?._id === conversation._id ? "bg-orange-50" : "hover:bg-orange-50/60"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-semibold text-ink">{conversation.title}</h4>
                <span className="rounded-full bg-secondary/10 px-2 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary">
                  {getSubjectBadge(conversation)}
                </span>
              </div>
              <p className="line-clamp-1 text-sm text-muted">{conversation.lastMessage}</p>
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{formatDateTime(conversation.lastMessageAt)}</span>
                {conversation.unread ? <span className="font-bold text-primary">New</span> : null}
              </div>
            </button>
          ))}
        </div>
      </aside>

      <section className="card-panel flex min-h-[640px] flex-col overflow-hidden">
        <div className="border-b border-orange-100 px-6 py-4">
          <h3 className="text-lg font-bold text-ink">
            {getConversationTitle(selectedConversation, user?._id)}
          </h3>
          <p className="text-sm text-muted">{getSubjectBadge(selectedConversation)}</p>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto bg-orange-50/30 px-6 py-5">
          {messageLoading ? (
            <LoadingSpinner label="Loading chat..." />
          ) : (
            messages.map((message) => {
              const mine = message.sender?._id === user?._id;

              return (
                <div
                  key={message._id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xl rounded-3xl px-4 py-3 text-sm shadow-sm ${
                      mine ? "bg-primary text-white" : "bg-white text-ink"
                    }`}
                  >
                    <p className="font-semibold">{message.sender?.organizationName || message.sender?.name}</p>
                    <p className="mt-1 leading-6">{message.text}</p>
                    <p className={`mt-2 text-[11px] ${mine ? "text-white/80" : "text-muted"}`}>
                      {formatDateTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="border-t border-orange-100 bg-white px-6 py-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              className="input-field flex-1"
              placeholder="Type your message..."
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <button type="submit" className="btn-primary">
              Send
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
