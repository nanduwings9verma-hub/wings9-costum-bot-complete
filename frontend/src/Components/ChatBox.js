import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { FiSend } from "react-icons/fi";

// Function to convert markdown links to clickable HTML
const renderTextWithLinks = (text) => {
  if (!text) return "";

  // Convert markdown links [text](url) to HTML <a> tags
  const withLinks = text.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: #FFD700; text-decoration: underline;">$1</a>'
  );

  // Convert newlines to <br> tags
  const withLineBreaks = withLinks.replace(/\n/g, "<br>");

  return { __html: withLineBreaks };
};

function ChatBox() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const introMessage = {
    sender: "bot",
    text: "Hi, Wings9 👋\n\nWings9 Management Consultancies is a Dubai-based business setup and consultancy firm that helps entrepreneurs establish and grow their businesses in the UAE.",
  };

  // Initialize with intro message if chat is empty
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([introMessage]);
    }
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
    let updatedMessages = [];

    // If it's the first user message, replace the intro message
    if (
      messages.length === 1 &&
      messages[0].sender === "bot" &&
      messages[0].text.includes("Wings9")
    ) {
      updatedMessages = [userMessage];
    } else {
      updatedMessages = [...messages, userMessage];
    }

    setMessages(updatedMessages);
    setPrompt("");
    setIsLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/chat", {
        prompt,
      });
      setMessages([
        ...updatedMessages,
        { sender: "bot", text: res.data.answer },
      ]);
    } catch (err) {
      setMessages([
        ...updatedMessages,
        { sender: "bot", text: "Server error. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "10px",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "#0f0f0f",
        color: "#FFD700",
        boxSizing: "border-box",
        "@media (min-width: 768px)": "padding: 20px",
      }}
    >
      <h2
        style={{
          color: "#FFD700",
          textShadow: "0 0 5px rgba(255, 215, 0, 0.5)",
          margin: "0 0 20px 0",
          textAlign: "center",
          fontSize: "24px",
          padding: "10px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
        }}
      >
        <span>Wings9</span>
        <span style={{ color: "#fff" }}>AI Assistant</span>
      </h2>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          marginBottom: "15px",
          padding: "15px",
          borderRadius: "12px",
          backgroundColor: "#1a1a1a",
          border: "1px solid #333",
          boxSizing: "border-box",
          "@media (min-width: 768px)": "padding: 20px; margin-bottom: 20px",
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: msg.sender === "user" ? "flex-end" : "flex-start",
              width: "100%",
              margin: "10px 0",
            }}
          >
            <div
              style={{
                padding: "10px 16px",
                borderRadius: "15px",
                backgroundColor: msg.sender === "user" ? "#2a2a2a" : "#1a1a1a",
                color: "#FFD700",
                border:
                  msg.sender === "user"
                    ? "1px solid #FFD700"
                    : "1px solid #333",
                maxWidth: "90%",
                "@media (min-width: 768px)": "max-width: 80%",
                wordWrap: "break-word",
                boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
              }}
            >
              <div
                dangerouslySetInnerHTML={renderTextWithLinks(msg.text)}
                style={{
                  color: "#FFD700",
                  lineHeight: "1.5",
                  whiteSpace: "pre-wrap",
                }}
              />
            </div>
          </div>
        ))}
        {isLoading && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              width: "100%",
              margin: "10px 0",
            }}
          >
            <div
              style={{
                padding: "10px 16px",
                borderRadius: "15px",
                backgroundColor: "#1a1a1a",
                color: "#FFD700",
                border: "1px solid #333",
                maxWidth: "80%",
                boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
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

      <div
        style={{
          position: "relative",
          width: "100%",
          padding: "15px",
          backgroundColor: "#1a1a1a",
          borderRadius: "12px",
          border: "1px solid #333",
          boxSizing: "border-box",
        }}
      >
        <div style={{ position: "relative", width: "100%" }}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message here..."
            style={{
              width: "100%",
              padding: "12px 50px 12px 20px",
              borderRadius: "25px",
              border: "1px solid #FFD700",
              outline: "none",
              fontSize: "14px",
              backgroundColor: "#2a2a2a",
              color: "#FFD700",
              boxShadow: "0 0 5px rgba(255, 215, 0, 0.3)",
              paddingRight: "50px",
              boxSizing: "border-box",
            }}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !prompt.trim()}
            style={{
              position: "absolute",
              right: "10px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              color: isLoading || !prompt.trim() ? "#555" : "#FFD700",
              cursor: isLoading || !prompt.trim() ? "not-allowed" : "pointer",
              fontSize: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "5px",
              borderRadius: "50%",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => {
              if (!isLoading && prompt.trim()) {
                e.target.style.color = "#fff";
                e.target.style.transform = "translateY(-50%) scale(1.1)";
              }
            }}
            onMouseOut={(e) => {
              if (!isLoading && prompt.trim()) {
                e.target.style.color = "#FFD700";
                e.target.style.transform = "translateY(-50%)";
              }
            }}
          >
            <FiSend />
          </button>
        </div>
      </div>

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

        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }

        ::-webkit-scrollbar-track {
          background: #1a1a1a;
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb {
          background: #ffd700;
          border-radius: 4px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #e6c200;
        }
      `}</style>
    </div>
  );
}

export default ChatBox;
