import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { FiSend } from "react-icons/fi";

// Function to convert markdown links to clickable HTML
const renderTextWithLinks = (text) => {
  if (!text) return "";

  const withLinks = text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    `<a href="$2" target="_blank" rel="noopener noreferrer" style="color: #FFD700; text-decoration: underline;">$1</a>`
  );

  const withLineBreaks = withLinks.replace(/\n/g, "<br>");
  return { __html: withLineBreaks };
};

function ChatBox() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const introMessage = {
    sender: "bot",
    text: "Hi there! 👋\n\nI'm your AI assistant. How can I help you today?",
  };

  useEffect(() => {
    if (messages.length === 0) setMessages([introMessage]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = async () => {
    if (!prompt.trim() || isLoading) return;

    const userMessage = { sender: "user", text: prompt };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setPrompt("");
    setIsLoading(true);

    try {
      const res = await axios.post("https://wings9-costume-bot-1.onrender.com/api/chat", { prompt });
      setMessages([...updatedMessages, { sender: "bot", text: res.data.answer }]);
    } catch (err) {
      setMessages([...updatedMessages, { sender: "bot", text: "Server error. Please try again." }]);
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Closed State (Floating Icon)
  if (!isOpen) {
    return (
      <div
        onClick={() => setIsOpen(true)}
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "60px",
          height: "60px",
          borderRadius: "50%",
          backgroundColor: "#4e44ce",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          zIndex: 1000,
        }}
      >
        <span style={{ fontSize: "24px", color: "#fff" }}>💬</span>
      </div>
    );
  }

  // 🔹 Open Chat Window
  return (
    <>
      <div
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "350px",
          height: "500px",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: "#333",
          borderRadius: "12px",
          boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
          zIndex: 1000,
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            backgroundColor: "#4e44ce",
            color: "white",
            padding: "15px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "16px" }}>AI Assistant</h3>
          <button
            onClick={() => setIsOpen(false)}
            style={{
              background: "none",
              border: "none",
              color: "white",
              fontSize: "20px",
              cursor: "pointer",
              padding: 0,
            }}
          >
            ×
          </button>
        </div>

        {/* Messages Section */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "15px",
            backgroundColor: "#f9f9f9",
          }}
        >
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent:
                  msg.sender === "user" ? "flex-end" : "flex-start",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  padding: "10px 15px",
                  borderRadius: "15px",
                  backgroundColor:
                    msg.sender === "user" ? "#4e44ce" : "#e0e0e0",
                  color: msg.sender === "user" ? "#fff" : "#333",
                  maxWidth: "80%",
                  fontSize: "14px",
                  lineHeight: "1.4",
                }}
                dangerouslySetInnerHTML={renderTextWithLinks(msg.text)}
              />
            </div>
          ))}

          {isLoading && (
            <div
              style={{
                display: "flex",
                justifyContent: "flex-start",
                marginBottom: "12px",
              }}
            >
              <div
                style={{
                  padding: "10px 15px",
                  borderRadius: "15px",
                  backgroundColor: "#e0e0e0",
                  color: "#333",
                }}
              >
                <span className="typing-dots">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Section */}
        <div
          style={{
            padding: "15px",
            borderTop: "1px solid #e0e0e0",
            backgroundColor: "#fff",
          }}
        >
          <div style={{ position: "relative" }}>
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message..."
              style={{
                width: "100%",
                padding: "12px 45px 12px 15px",
                borderRadius: "25px",
                border: "1px solid #e0e0e0",
                outline: "none",
                fontSize: "14px",
                backgroundColor: "#f5f5f5",
                color: "#333",
                boxSizing: "border-box",
              }}
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !prompt.trim()}
              style={{
                position: "absolute",
                right: "8px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "#4e44ce",
                border: "none",
                color: "#fff",
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor:
                  isLoading || !prompt.trim() ? "not-allowed" : "pointer",
                opacity: isLoading || !prompt.trim() ? 0.5 : 1,
                transition: "all 0.2s ease",
              }}
            >
              <FiSend size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        @keyframes blink {
          0% {
            opacity: 0.2;
          }
          20% {
            opacity: 1;
          }
          100% {
            opacity: 0.2;
          }
        }
        .typing-dots span {
          animation-name: blink;
          animation-duration: 1.4s;
          animation-iteration-count: infinite;
          animation-fill-mode: both;
          color: #ffd700;
          text-shadow: 0 0 5px rgba(255, 215, 0, 0.5);
          font-size: 1.5em;
          margin: 0 2px;
        }
        .typing-dots span:nth-child(2) {
          animation-delay: 0.2s;
        }
        .typing-dots span:nth-child(3) {
          animation-delay: 0.4s;
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-thumb {
          background: #ffd700;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #e6c200;
        }
      `}</style>
    </>
  );
}

export default ChatBox;
