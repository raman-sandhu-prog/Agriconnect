import { useEffect, useRef, useState } from "react";
import FarmerSidebar from "../../Components/Farmer/FarmerSidebar";
import FarmerNavbar from "../../Components/Farmer/FarmerNavbar";
import "./AgricultureAssistant.css";

const API_URL = "http://localhost:5000/api/ai-assistant/chat";

const initialSuggestions = [
  "How should I care for wheat?",
  "How can I improve soil health?",
  "How do I find a tractor?",
];

const AgricultureAssistant = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        "Namaste! 🌱 Welcome to the AgriConnect Agriculture Assistant.\n\n" +
        "I can help you with crop care, irrigation, soil health, pest management, " +
        "and finding agricultural services.\n\n" +
        "What would you like to know today?",
      suggestions: initialSuggestions,
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text = input) => {
    const question = text.trim();

    if (!question || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: question },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to get a response. Please try again."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: data.reply,
          suggestions: data.suggestions || [],
          category: data.category,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text:
            error.message === "Failed to fetch"
              ? "I couldn't connect to the AgriConnect server. Please make sure your backend is running on port 5000 and try again."
              : error.message || "Something went wrong. Please try again.",
          suggestions: [
            "How should I care for wheat?",
            "How can I improve soil health?",
          ],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    if (loading) return;

    setMessages([
      {
        role: "assistant",
        text:
          "Namaste! 🌱 Welcome back to AgriConnect Agriculture Assistant. " +
          "What farming question can I help you with?",
        suggestions: initialSuggestions,
      },
    ]);

    setInput("");
  };

  return (
    <div className="farmer-dashboard-layout">
      <FarmerSidebar
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="farmer-dashboard">
        <FarmerNavbar
          title="Agriculture Assistant"
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen((previous) => !previous)}
        />

        <div className="agri-assistant-page">
          <div className="agri-assistant-container">
            <header className="agri-assistant-header">
              <div className="agri-assistant-heading">
                <div className="agri-assistant-avatar">🌱</div>

                <div>
                  <h1>Agriculture Assistant</h1>
                  <p>Your farming companion on AgriConnect</p>

                  <span className="agri-assistant-status">
                    <span className="agri-status-dot"></span>
                    Assistant available
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="agri-clear-chat"
                onClick={clearChat}
                disabled={loading}
              >
                ↻ New Chat
              </button>
            </header>

            <div className="agri-assistant-notice">
              <span>💡</span>
              <p>
                Get general guidance on crops, irrigation, soil, and
                agricultural services. For region-specific advice, consult
                your local agricultural expert.
              </p>
            </div>

            <main
              className="agri-chat-messages"
              aria-live="polite"
              aria-label="Chat messages"
            >
              {messages.map((message, index) => (
                <div
                  className={`agri-chat-row ${
                    message.role === "user"
                      ? "agri-chat-row-user"
                      : "agri-chat-row-assistant"
                  }`}
                  key={`${index}-${message.role}`}
                >
                  {message.role === "assistant" && (
                    <div className="agri-chat-avatar">🌱</div>
                  )}

                  <div className="agri-chat-message-content">
                    <div className="agri-chat-bubble">
                      {message.text}
                    </div>

                    {message.suggestions?.length > 0 &&
                      message.role === "assistant" && (
                        <div className="agri-chat-suggestions">
                          <p>Try asking:</p>

                          {message.suggestions.map((suggestion) => (
                            <button
                              type="button"
                              key={suggestion}
                              onClick={() => sendMessage(suggestion)}
                              disabled={loading}
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="agri-chat-row agri-chat-row-assistant">
                  <div className="agri-chat-avatar">🌱</div>

                  <div className="agri-chat-bubble agri-typing">
                    Thinking
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </main>

            <form className="agri-chat-form" onSubmit={handleSubmit}>
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask a farming question..."
                aria-label="Your farming question"
                maxLength={1000}
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                Send <span>➤</span>
              </button>
            </form>

            <p className="agri-assistant-footer">
              AgriConnect Agriculture Assistant · General farming guidance
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AgricultureAssistant;