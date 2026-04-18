import React, { useRef, useState, useEffect } from 'react';
import "../styles/message.css";
import { FiMaximize2, FiMinimize2 } from "react-icons/fi";
import { IoMdSend } from "react-icons/io";

export default function MessageSidebar({ threadId, userId }) {
  const [toggled, setToggled] = useState(false);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const scrollRef = useRef(null);
  const chatHistory = useRef(null);
  const [isDispatching, messageDispatching] = useState(false);

  const fetchChatHistory = async () => {
    try {
      const res = await fetch(`/api/messaging?threadId=${threadId}`);
      const data = await res.json();
      if (data.messages) setMessages(data.messages);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    if (toggled) {
      fetchChatHistory();
      const interval = setInterval(fetchChatHistory, 15000);
      return () => clearInterval(interval);
    }
  }, [toggled]);


  const sendMessage = async () => {
    if (isDispatching) return;
    messageDispatching(true);
    const msg = message.trim();
    if (!msg) return;
    const temporaryMessagePayload = {
      id: Date.now(),
      content: msg,
      sender: "patient",
      createdAt: new Date().toISOString(),
      status: "sending..."
    };
    setMessages((prev) => [...prev, temporaryMessagePayload]);
    setMessage("");
    const payload = {
      threadId,
      userId,
      content: msg,
      sender: "patient"
    };
    try {
      const res = await fetch("/api/messaging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to send");
      await fetchChatHistory();
    } catch (err) {
      console.error("Send error:", err);
      setMessages((prev) => prev.filter(m => m.id !== temporaryMessagePayload.id));
      alert("Message failed to send. Please try again.");
    }
    finally {
      messageDispatching(false);
    }
  };


  useEffect(() => {
    if (chatHistory.current) {
      chatHistory.current.scrollTo({
        top: chatHistory.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);


  return (
    <div className={`message ${toggled ? 'maximize' : ''}`}>
      <header>
        <p>ChatBox</p>
        <div onClick={() => setToggled(!toggled)} className="cursor-pointer">
          {!toggled ? <FiMaximize2 /> : <FiMinimize2 />}
        </div>
      </header>

      {toggled && (
        <div className="chat-container">
          <div ref={chatHistory} className="message-list">
            {messages.map((msg) => (
              <div key={msg.id} className={`msg-bubble ${msg.sender}`}>
                <p>{msg.content}</p>
                <div className="flex justify-between items-center gap-2">
                  <p style={{ fontSize: "0.5rem" }}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>

                  {msg.status && (
                    <span className="text-[10px] italic opacity-70 animate-pulse">
                      {msg.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={scrollRef} />
          </div>

          <footer className='send'>
            <input
              placeholder='Enter message'
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button onClick={sendMessage}><IoMdSend /></button>
          </footer>
        </div>
      )}
    </div>
  );
}