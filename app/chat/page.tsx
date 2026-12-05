"use client";

import { useState } from "react";

type Message = {
  label: "You" | "robot" | "System";
  text: string;
};

type ApiResponse = {
  steps?: Array<{
    content?: Array<{
      text?: string;
    }>;
  }>;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("Ready");
  const [loading, setLoading] = useState(false);

  function addMessage(label: Message["label"], text: string) {
    setMessages((prev) => [...prev, { label, text }]);
    setTimeout(() => {
      const history = document.getElementById("history");
      if (history) {
        history.scrollTop = history.scrollHeight;
      }
    }, 100);
  }

  function showReply(data: ApiResponse) {
    const message = data.steps?.[1]?.content?.[0]?.text
      ?? data.steps?.at(-1)?.content?.[0]?.text;

    if (message) {
      addMessage("robot", message);
    } else {
      throw new Error("The API response did not contain a reply.");
    }
  }

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const message = input.trim();
    addMessage("You", message);
    setInput("");
    setLoading(true);
    setStatus("Thinking...");

    try {
      const nextMessages: Message[] = [
        ...messages,
        { label: "You", text: message },
      ];
      const payload = {
        model: "gemini-flash-lite-latest",
        input:
          "Respond to the following chat history... Keep it conversational and short --- 2 sentences max"
          + JSON.stringify(nextMessages)
          + "My message:"
          + message,
      };

      const response = await fetch("https://htmlcats.com/api/ai/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? `Request failed (${response.status})`);
      }

      showReply(data as ApiResponse);
    } catch (error) {
      console.error(error);
      addMessage("System", "Something went wrong. Please try again.");
      setStatus("Error");
    } finally {
      setLoading(false);
      setStatus((current) => current === "Error" ? "Error" : "Ready");
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-4 font-sans">
      <h1 className="mb-4 text-xl font-bold">
        Gemini Chatbot
      </h1>

      {/* Chat messages */}
      <div className="mb-4 h-64 overflow-y-auto border border-gray-300 p-2"
         id="history">
     
        
        {messages.map((message, index) => (
          <div key={index} className="mb-2">
            <strong>{message.label}:</strong>{" "}
            {message.text}
          </div>
        ))}
      </div>

      {/* Chat form */}
      <div>
        <label
          htmlFor="message-input"
          className="mb-1 block"
        >
          Message
        </label>

        <textarea
          id="message-input"
          name="message"
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="mb-2 block w-full border border-gray-300 p-2"
        />

        <button
          type="button"
          onClick={sendMessage}
          disabled={!input.trim() || loading}
          className="border border-gray-300 px-3 py-1 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send"}
        </button>

        <p className="mt-2 text-sm text-gray-500">
          {status}
        </p>
      </div>
    </main>
  );
}