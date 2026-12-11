"use client";

import { useState, useEffect, useMemo } from "react";
import messageService, { type Message } from "~/services/message";

export function useMessages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const service = useMemo(() => messageService(), []);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setIsLoading(true);
        const data = await service.getAllMessages();
        setMessages(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Unknown error"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [service]);

  return { messages, isLoading, error };
}
