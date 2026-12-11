import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  Send,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useLanguage } from '../../lib/i18n';
import { appCopy } from '../../lib/appTranslations';
import {
  fetchChatMessages,
  markChatRoomReadByMember,
  sendChatMessage,
  supabase,
} from '../../lib/supabaseClient';
import type { ChatMessage, MemberBookingRequest, WebMember } from '../../types';

interface BookingRequestChatDrawerProps {
  request: MemberBookingRequest | null;
  memberProfile: WebMember;
  onClose: () => void;
  onRoomActivity?: () => void;
}

export const BookingRequestChatDrawer: React.FC<BookingRequestChatDrawerProps> = ({
  request,
  memberProfile,
  onClose,
  onRoomActivity,
}) => {
  const { language } = useLanguage();
  const copy = appCopy[language].booking;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const roomId = request?.chat_room_id || null;
  const isClosed =
    request?.status === 'APPROVED' ||
    request?.status === 'REJECTED' ||
    request?.status === 'CANCELLED_BY_MEMBER';

  const scrollToBottom = () => {
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  useEffect(() => {
    if (!roomId) return;
    let active = true;
    setLoading(true);

    fetchChatMessages(roomId)
      .then((msgs) => {
        if (!active) return;
        setMessages(msgs);
        scrollToBottom();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    void markChatRoomReadByMember(roomId).then(() => {
      onRoomActivity?.();
    });

    const channel = supabase
      .channel(`booking_req_chat:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'web_chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          setMessages((prev) => (prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]));
          scrollToBottom();
          if (newMsg.sender_type !== 'MEMBER') {
            void markChatRoomReadByMember(roomId);
          }
          onRoomActivity?.();
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [roomId]);

  if (!request) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending || !roomId || isClosed) return;

    setSending(true);
    setInputText('');
    try {
      const created = await sendChatMessage({
        room_id: roomId,
        sender_type: 'MEMBER',
        sender_name: memberProfile.full_name || 'Member',
        sender_id: memberProfile.auth_user_id,
        message_text: trimmed,
        metadata: {
          request_id: request.id,
          request_number: request.request_number,
        },
      });
      if (created) {
        setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
        scrollToBottom();
      }
      onRoomActivity?.();
    } finally {
      setSending(false);
    }
  };

  const renderStatusPill = () => {
    switch (request.status) {
      case 'PENDING_CONFIRMATION':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            {copy.statusPending}
          </span>
        );
      case 'IN_DISCUSSION':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">
            {copy.statusInDiscussion}
          </span>
        );
      case 'APPROVED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            {copy.statusApproved}
          </span>
        );
      case 'REJECTED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            {copy.statusRejected}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
            {copy.statusCancelled}
          </span>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-zen-linen w-full sm:max-w-lg h-[86dvh] sm:h-[80dvh] rounded-t-3xl sm:rounded-3xl border border-zen-sand/70 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 py-3.5 border-b border-zen-sand/50 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif text-base font-semibold text-zen-charcoal truncate">
                {copy.chatTitle}
              </h3>
              {renderStatusPill()}
            </div>
            <p className="text-[11px] text-zen-charcoal/70 mt-0.5 truncate">
              <strong className="font-mono">{request.request_number}</strong> • {request.name_outlet}
            </p>
            <p className="text-[11px] text-zen-charcoal/60 flex items-center gap-2 mt-0.5">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zen-matcha" />
                {request.requested_date}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-zen-matcha" />
                {request.requested_time} WIB
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-full hover:bg-zen-linen text-zen-charcoal/70 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Approved Official Code Banner */}
        {request.status === 'APPROVED' && request.posted_booking_number && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-emerald-800 shrink-0">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{copy.officialCodeLabel}:</span>
            </span>
            <code className="font-mono font-bold bg-white px-2.5 py-0.5 rounded-lg border border-emerald-200">
              {request.posted_booking_number}
            </code>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-3 bg-[#FAF7F2]">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-xs text-zen-charcoal/60 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-zen-matcha" />
              <span>{copy.chatEmpty}</span>
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center text-xs text-zen-charcoal/60 py-10">{copy.chatEmpty}</p>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_type === 'MEMBER';
              const isBot = msg.sender_type === 'BOT';
              const isStaff = msg.sender_type === 'OUTLET_STAFF' || msg.sender_type === 'WEB_ADMIN';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
                >
                  {!isMe && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-zen-sand/50 text-zen-charcoal/75">
                      {isBot ? (
                        <>
                          <Bot className="w-3 h-3 text-zen-matcha" />
                          <span>Zen Assistant</span>
                        </>
                      ) : isStaff ? (
                        <>
                          <Building2 className="w-3 h-3 text-amber-700" />
                          <span>{request.name_outlet}</span>
                        </>
                      ) : (
                        <>
                          <UserIcon className="w-3 h-3" />
                          <span>{msg.sender_name}</span>
                        </>
                      )}
                    </span>
                  )}
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs whitespace-pre-line ${
                      isMe
                        ? 'bg-zen-matcha text-white rounded-br-xs'
                        : isBot
                          ? 'bg-zen-linen text-zen-charcoal border border-zen-sand/70 rounded-bl-xs'
                          : 'bg-white text-zen-charcoal border border-zen-sand/60 rounded-bl-xs'
                    }`}
                  >
                    {msg.message_text}
                  </div>
                  <span className="text-[9px] text-zen-charcoal/50 px-1">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Input / Closed Bar */}
        {isClosed ? (
          <div className="bg-white px-4 py-3 border-t border-zen-sand/50 text-center text-xs text-zen-charcoal/65 shrink-0">
            {copy.chatClosedNotice}
          </div>
        ) : (
          <form
            onSubmit={handleSend}
            className="bg-white px-3.5 py-3 border-t border-zen-sand/50 flex items-center gap-2 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={copy.chatInputPlaceholder}
              disabled={sending}
              className="flex-1 bg-zen-linen/70 text-xs text-zen-charcoal placeholder:text-zen-charcoal/45 px-3.5 py-2.5 rounded-full border border-zen-sand/70 focus:outline-none focus:border-zen-matcha"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              aria-label={copy.chatSendBtn}
              className="w-9 h-9 rounded-full bg-zen-matcha hover:bg-zen-moss text-white flex items-center justify-center disabled:opacity-40 transition-colors shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
