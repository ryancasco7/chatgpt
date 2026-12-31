"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type Chat = { id: string; title: string; messages: Message[] };

const starterPrompts = [
  { icon: "✦", title: "Explain something", detail: "Make a difficult topic easy to understand." },
  { icon: "⌘", title: "Write something", detail: "Draft, rewrite, or improve your text." },
  { icon: "▤", title: "Get ideas", detail: "Brainstorm ideas for your next project." },
  { icon: "⌁", title: "Learn something new", detail: "Explore a topic step by step." }
];

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const activeChat = chats.find((chat) => chat.id === activeId);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("chatgpt-clone-chats");
      if (saved) {
        const parsed = JSON.parse(saved) as Chat[];
        setChats(parsed);
        if (parsed.length) setActiveId(parsed[0].id);
      }
    } catch {
      localStorage.removeItem("chatgpt-clone-chats");
    }
  }, []);

  useEffect(() => {
    if (chats.length) localStorage.setItem("chatgpt-clone-chats", JSON.stringify(chats));
    else localStorage.removeItem("chatgpt-clone-chats");
  }, [chats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, loading]);

  function newChat() {
    setActiveId("");
    setInput("");
    setSidebarOpen(false);
  }

  function choosePrompt(prompt: string) {
    setInput(prompt);
  }

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const id = activeId || crypto.randomUUID();
    const previous = chats.find((chat) => chat.id === id);
    const userMessage: Message = { role: "user", content: text };
    const messages = [...(previous?.messages ?? []), userMessage];
    const updated: Chat = {
      id,
      title: previous?.title ?? (text.length > 34 ? text.slice(0, 34) + "…" : text),
      messages
    };

    setChats((current) => previous
      ? current.map((chat) => chat.id === id ? updated : chat)
      : [updated, ...current]);
    setActiveId(id);
    setInput("");
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_CHAT_API_URL;
      if (!apiUrl) {
        throw new Error("The website is published, but the AI backend is not connected yet. A secure Cloudflare Worker endpoint is needed.");
      }
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      const answer: Message = { role: "assistant", content: data.reply };
      setChats((current) => current.map((chat) =>
        chat.id === id ? { ...chat, messages: [...messages, answer] } : chat
      ));
    } catch (error) {
      const answer: Message = {
        role: "assistant",
        content: error instanceof Error ? error.message : "Unable to get a response. Please try again."
      };
      setChats((current) => current.map((chat) =>
        chat.id === id ? { ...chat, messages: [...messages, answer] } : chat
      ));
    } finally {
      setLoading(false);
    }
  }

  function deleteChat(id: string) {
    const remaining = chats.filter((chat) => chat.id !== id);
    setChats(remaining);
    if (activeId === id) setActiveId(remaining[0]?.id ?? "");
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="side-top">
          <div className="brand"><span className="brand-mark">✳</span><span>ChatGPT</span></div>
          <button className="icon-button close-sidebar" onClick={() => setSidebarOpen(false)} aria-label="Close menu">×</button>
          <button className="new-chat" onClick={newChat}><span>＋</span> New chat</button>
        </div>
        <div className="history-label">Your chats</div>
        <div className="history-list">
          {chats.map((chat) => (
            <div className={`history-item ${activeId === chat.id ? "selected" : ""}`} key={chat.id}>
              <button onClick={() => { setActiveId(chat.id); setSidebarOpen(false); }}>{chat.title}</button>
              <button className="delete-chat" onClick={() => deleteChat(chat.id)} aria-label="Delete chat">×</button>
            </div>
          ))}
          {!chats.length && <p className="empty-history">Your conversations will appear here.</p>}
        </div>
        <div className="sidebar-footer"><div className="avatar">G</div><div><strong>Guest</strong><small>Personal workspace</small></div></div>
      </aside>

      {sidebarOpen && <button className="scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu" />}
      <section className="main-panel">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">☰</button>
          <div className="model-picker">ChatGPT <span>⌄</span></div>
          <button className="top-new-chat" onClick={newChat}>＋ <span>New chat</span></button>
        </header>

        <div className={`conversation ${activeChat?.messages.length ? "has-messages" : ""}`}>
          {!activeChat?.messages.length ? (
            <div className="welcome">
              <div className="welcome-symbol">✳</div>
              <h1>What can I help with?</h1>
              <p>Ask anything. Start with an idea, a question, or a task.</p>
              <div className="prompt-grid">
                {starterPrompts.map((prompt) => (
                  <button className="prompt-card" key={prompt.title} onClick={() => choosePrompt(prompt.title + ": ")}>
                    <span className="prompt-icon">{prompt.icon}</span>
                    <span><strong>{prompt.title}</strong><small>{prompt.detail}</small></span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              {activeChat.messages.map((message, index) => (
                <article className={`message message-${message.role}`} key={index}>
                  {message.role === "assistant" && <div className="message-avatar">✳</div>}
                  <div className="message-content">{message.content}</div>
                </article>
              ))}
              {loading && <div className="message message-assistant"><div className="message-avatar">✳</div><div className="typing"><i></i><i></i><i></i></div></div>}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage();
                }
              }}
              placeholder="Message ChatGPT"
              rows={1}
              aria-label="Message ChatGPT"
            />
            <div className="composer-bottom">
              <span className="composer-hint">AI can make mistakes. Check important info.</span>
              <button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">↑</button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
