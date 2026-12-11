"use client";

import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faChevronDown, faChevronUp } from "@fortawesome/free-solid-svg-icons";
import messageService, { type Message } from "~/services/message";

const formatReceivedDate = (isoDate: string) =>
    new Date(isoDate).toLocaleDateString("es-BO", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

const formatReceivedDateTime = (isoDate: string) =>
    new Date(isoDate).toLocaleString("es-BO", {
        dateStyle: "medium",
        timeStyle: "short",
    });

export default function MessagesList() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);
    const [expandedMessageId, setExpandedMessageId] = useState<number | null>(null);
    const service = useMemo(() => messageService(), []);

    useEffect(() => {
        service.getAllMessages()
            .then(setMessages)
            .catch((err) => setError(err instanceof Error ? err : new Error("Unknown error")))
            .finally(() => setIsLoading(false));
    }, [service]);

    const unreadCount = useMemo(
        () => messages.filter((message) => !message.is_read).length,
        [messages]
    );

    const handleDelete = async (messageId: number) => {
        if (!confirm("Delete this message?")) return;
        await service.deleteMessage(messageId);
        setMessages(messages.filter((message) => message.id !== messageId));
        if (expandedMessageId === messageId) setExpandedMessageId(null);
    };

    const toggleDetail = (messageId: number) => {
        setExpandedMessageId(expandedMessageId === messageId ? null : messageId);
    };

    return (
        <div className="flex-1 overflow-y-auto p-8 relative">
            <div className="flex items-center gap-4 mb-6 font-mono text-xs tracking-wider">
                <span className="text-text-muted">{messages.length} MESSAGES</span>
                <span className="text-text-muted">|</span>
                <span className="text-primary">{unreadCount} UNREAD</span>
            </div>

            {isLoading ? (
                <p className="text-text-muted font-mono text-sm">Loading messages...</p>
            ) : error ? (
                <p className="text-center font-mono text-sm text-error pb-12">
                    Failed to load messages. Please try again later.
                </p>
            ) : messages.length === 0 ? (
                <div className="text-center py-20">
                    <p className="text-text-muted font-mono text-sm">No messages yet.</p>
                </div>
            ) : (
                <ul className="flex flex-col gap-4 pb-12">
                    {messages.map((message) => {
                        const isExpanded = expandedMessageId === message.id;

                        return (
                            <li
                                key={message.id}
                                className="bg-white/5 border border-border-glass rounded-xl overflow-hidden hover:border-primary/30 transition-all"
                            >
                                <div
                                    className="flex items-start gap-4 p-5 cursor-pointer"
                                    onClick={() => toggleDetail(message.id)}
                                >
                                    <span
                                        aria-hidden
                                        className={`w-2 h-2 rounded-full mt-2 shrink-0 ${message.is_read ? "bg-white/10" : "bg-primary"}`}
                                    ></span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-3 mb-1">
                                            <h3 className="font-display font-bold text-white text-lg">
                                                {message.name}
                                            </h3>
                                            <span
                                                className={`px-2 py-1 rounded border text-[10px] font-mono font-bold tracking-wider uppercase ${message.is_read
                                                    ? "border-success/30 text-success"
                                                    : "border-amber-500/30 text-amber-400"
                                                    }`}
                                            >
                                                {message.is_read ? "READ" : "UNREAD"}
                                            </span>
                                        </div>
                                        {!isExpanded && (
                                            <p className="text-sm font-mono text-text-muted line-clamp-2">
                                                {message.body}
                                            </p>
                                        )}
                                        <p
                                            className="text-[11px] font-mono text-text-muted/70 mt-2"
                                            suppressHydrationWarning
                                        >
                                            {formatReceivedDate(message.created_at)}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            title={isExpanded ? "Hide Detail" : "Show Detail"}
                                            aria-expanded={isExpanded}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                toggleDetail(message.id);
                                            }}
                                            className="w-9 h-9 rounded-lg bg-void/80 border border-border-glass text-text-muted flex items-center justify-center hover:text-primary hover:border-primary/50 transition-all hover:cursor-pointer"
                                        >
                                            <FontAwesomeIcon
                                                icon={isExpanded ? faChevronUp : faChevronDown}
                                                className="text-sm"
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            title="Delete Message"
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                void handleDelete(message.id);
                                            }}
                                            className="w-9 h-9 rounded-lg bg-void/80 border border-red-400/50 text-red-400 flex items-center justify-center hover:bg-red-400 hover:text-void transition-all hover:cursor-pointer"
                                        >
                                            <FontAwesomeIcon icon={faTrash} className="text-sm" />
                                        </button>
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="border-t border-border-glass p-5 bg-void/40">
                                        <h4 className="font-mono text-[10px] uppercase tracking-widest text-text-muted mb-3">
                                            Message detail
                                        </h4>
                                        <p className="text-sm font-mono text-text-muted whitespace-pre-line mb-4">
                                            {message.body}
                                        </p>
                                        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
                                            <div>
                                                <dt className="text-text-muted/60 uppercase tracking-widest mb-1">
                                                    From
                                                </dt>
                                                <dd>
                                                    <a
                                                        href={`mailto:${message.email}`}
                                                        onClick={(event) => event.stopPropagation()}
                                                        className="text-primary hover:underline"
                                                    >
                                                        {message.email}
                                                    </a>
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-text-muted/60 uppercase tracking-widest mb-1">
                                                    Received
                                                </dt>
                                                <dd className="text-text-muted" suppressHydrationWarning>
                                                    {formatReceivedDateTime(message.created_at)}
                                                </dd>
                                            </div>
                                            <div>
                                                <dt className="text-text-muted/60 uppercase tracking-widest mb-1">
                                                    Service
                                                </dt>
                                                <dd className="text-text-muted">
                                                    {message.service_type ?? "—"}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
