import { useChatContext } from "@/contexts/chat-context";
import { useMessageAnimation, type AnimationType } from "@/hooks/use-message-animation";
import { messagesByPlant$, type Message } from "@/src/livestore/queries";
import { formatDayLabel, isSameDay } from "@/utils/date-helpers";
import type { LegendListRef } from "@legendapp/list";
import { useQuery } from "@livestore/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type ListItem = { type: "separator"; label: string } | { type: "message"; message: Message };

interface MessageListContextValue {
  messages: readonly Message[];
  listData: ListItem[];
  flatListRef: React.RefObject<LegendListRef | null>;
  scrollToBottom: () => void;
  handleTypingIndicatorLayout: () => void;
  isGenerating: boolean;
  setIsGenerating: (value: boolean) => void;
  markAsNew: (id: string) => void;
  getAnimationType: (id: string, role: string) => AnimationType;
}

let MessageListContext = createContext<MessageListContextValue | null>(null);

export function MessageListProvider({ children }: { children: React.ReactNode }) {
  let { plantId } = useChatContext();
  let messages = useQuery(messagesByPlant$(plantId));

  let [isGenerating, setIsGenerating] = useState(false);
  let flatListRef = useRef<LegendListRef>(null);
  let { markAsNew, getAnimationType } = useMessageAnimation();

  let pendingSendScroll = useRef(false);
  let scrollToBottom = useCallback(() => {
    pendingSendScroll.current = true;
  }, []);

  let landSendScroll = useCallback(() => {
    if (!pendingSendScroll.current) return;
    pendingSendScroll.current = false;
    requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  let setGenerating = useCallback(
    (value: boolean) => {
      setIsGenerating(value);
      if (!value) landSendScroll();
    },
    [landSendScroll]
  );

  let didInitialScroll = useRef(false);
  useEffect(() => {
    if (didInitialScroll.current || messages.length === 0) return;
    didInitialScroll.current = true;

    let pending: ReturnType<typeof setTimeout>[] = [];
    function snapToEnd() {
      flatListRef.current?.scrollToEnd({ animated: false });
    }
    let raf = requestAnimationFrame(() => {
      snapToEnd();
      requestAnimationFrame(snapToEnd);
    });
    pending.push(setTimeout(snapToEnd, 100));
    pending.push(setTimeout(snapToEnd, 300));

    return () => {
      cancelAnimationFrame(raf);
      for (let id of pending) clearTimeout(id);
    };
  }, [messages.length]);

  let listData: ListItem[] = [];
  let lastTimestamp: number | null = null;

  for (let msg of messages) {
    if (lastTimestamp === null || !isSameDay(lastTimestamp, msg.createdAt)) {
      listData.push({ type: "separator", label: formatDayLabel(msg.createdAt) });
    }
    listData.push({ type: "message", message: msg });
    lastTimestamp = msg.createdAt;
  }

  return (
    <MessageListContext.Provider
      value={{
        messages,
        listData,
        flatListRef,
        scrollToBottom,
        handleTypingIndicatorLayout: landSendScroll,
        isGenerating,
        setIsGenerating: setGenerating,
        markAsNew,
        getAnimationType,
      }}
    >
      {children}
    </MessageListContext.Provider>
  );
}

export function useMessageList(): MessageListContextValue {
  let context = useContext(MessageListContext);
  if (!context) {
    throw new Error("useMessageList must be used within a MessageListProvider");
  }
  return context;
}
