import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { createEmptyChatSession, type ChatSession } from "@/lib/docs/chat-session";

interface ChatSessionContextValue {
  session: ChatSession;
  setSession: Dispatch<SetStateAction<ChatSession>>;
}

const ChatSessionContext = createContext<ChatSessionContextValue | null>(null);

// Intentionally no localStorage, sessionStorage, database, or module-global state.
// One mounted provider owns a tab's volatile session; a reload starts empty.
export function ChatSessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(createEmptyChatSession);
  return (
    <ChatSessionContext.Provider value={{ session, setSession }}>
      {children}
    </ChatSessionContext.Provider>
  );
}

export function useChatSession() {
  const context = useContext(ChatSessionContext);
  if (!context) throw new Error("ChatSessionProvider is required");
  return context;
}
