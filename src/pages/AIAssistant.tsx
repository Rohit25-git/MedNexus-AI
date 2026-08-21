import React, { useState } from "react";
import axios from "axios";
import { useMedicalRecords } from "../context/MedicalRecordContext";
import { useAuth } from "../context/AuthContext";
import {
  Bot,
  Send,
  AlertTriangle,
  Brain,
  ChevronRight,
  FolderOpen,
  User,
} from "lucide-react";

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: Date;
}

export const AIAssistant: React.FC = () => {
  const { user } = useAuth();
  const { records } = useMedicalRecords();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "ai",
      text: `Hello ${
        user?.fullName || "Patient"
      }. I am your MedNexus AI Assistant. Ask me anything about your reports.`,
      timestamp: new Date(),
    },
  ]);

  const [inputVal, setInputVal] = useState("");
  const [selectedRecordId, setSelectedRecordId] = useState("all");
  const [isTyping, setIsTyping] = useState(false);

  const preCannedPrompts = [
    {
      label: "Explain my blood report",
      query: "Explain my blood report",
    },
    {
      label: "Summarize reports",
      query: "Summarize my reports",
    },
    {
      label: "Why is BP high?",
      query: "Why is my BP high?",
    },
    {
      label: "Lifestyle advice",
      query: "Give lifestyle advice",
    },
  ];

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputVal("");
    setIsTyping(true);

    try {
      let patientContext = "";

      if (selectedRecordId === "all") {
        patientContext = records
          .map((r) => {
            return `
Title: ${r.title}
Date: ${r.date}
Summary:
${r.aiInsights?.summary || ""}
`;
          })
          .join("\n-----------------\n");
      } else {
        const record = records.find((r) => r.id === selectedRecordId);

        if (record) {
          patientContext = `
Title: ${record.title}
Date: ${record.date}
Report: ${record.title}

Summary:
${record.aiInsights?.summary || ""}
`;
        }
      }

      const response = await axios.post(
        "http://127.0.0.1:8000/api/v1/ai/assistant",
        {
          patient_context: patientContext,
          question: textToSend,
        }
      );

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: response.data.answer,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error(err);

      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: "ai",
        text: "Unable to connect to the Clinical AI backend.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    }

    setIsTyping(false);
  };

  return (
  <div className="space-y-6">

    {/* Header */}
    <div>
      <h1 className="text-3xl font-bold flex items-center gap-3">
        <Bot className="h-8 w-8 text-primary-600" />
        AI Health Companion
      </h1>

      <p className="text-slate-500 mt-2">
        Ask questions about your uploaded medical records using the Clinical AI Assistant.
      </p>
    </div>

    {/* Disclaimer */}
    <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 flex gap-3">
      <AlertTriangle className="text-yellow-600 h-5 w-5 mt-1" />
      <div>
        <p className="font-semibold text-yellow-800">
          Clinical Disclaimer
        </p>
        <p className="text-sm text-yellow-700">
          This assistant provides educational information only.
          It is not a substitute for a licensed medical professional.
        </p>
      </div>
    </div>

    <div className="grid grid-cols-12 gap-6">

      {/* LEFT PANEL */}
      <div className="col-span-4 bg-white rounded-xl border p-5">

        <div className="flex items-center gap-2 mb-4">
          <FolderOpen className="h-5 w-5" />
          <h2 className="font-semibold">
            Patient Records
          </h2>
        </div>

        <select
          value={selectedRecordId}
          onChange={(e) => setSelectedRecordId(e.target.value)}
          className="w-full border rounded-lg p-2 mb-5"
        >
          <option value="all">
            All Records
          </option>

          {records.map((record) => (
            <option
              key={record.id}
              value={record.id}
            >
              {record.title}
            </option>
          ))}
        </select>

        <div className="space-y-2">

          <p className="font-semibold mb-2">
            Suggested Questions
          </p>

          {preCannedPrompts.map((item, index) => (
            <button
              key={index}
              onClick={() => handleSend(item.query)}
              className="w-full border rounded-lg p-3 text-left hover:bg-slate-100 flex justify-between items-center"
            >
              {item.label}

              <ChevronRight className="h-4 w-4" />
            </button>
          ))}

        </div>

        <div className="mt-8 flex items-center gap-2 text-sm text-green-600">
          <Brain className="h-5 w-5" />
          Clinical AI Connected
        </div>

      </div>

      {/* CHAT PANEL */}
      <div className="col-span-8 bg-white rounded-xl border p-5 flex flex-col h-[650px]">

        <div className="flex-1 overflow-y-auto space-y-4">

          {messages.map((message) => (

            <div
              key={message.id}
              className={`flex ${
                message.sender === "user"
                  ? "justify-end"
                  : "justify-start"
              }`}
            >

              <div
                className={`max-w-[80%] rounded-xl p-4 whitespace-pre-wrap ${
                  message.sender === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100"
                }`}
              >

                <div className="flex items-center gap-2 mb-2">

                  {message.sender === "user" ? (
                    <User className="h-4 w-4" />
                  ) : (
                    <Bot className="h-4 w-4" />
                  )}

                  <span className="font-semibold">
                    {message.sender === "user"
                      ? "You"
                      : "Clinical AI"}
                  </span>

                </div>

                {message.text}

              </div>

            </div>

          ))}

          {isTyping && (
            <div className="flex items-center gap-3">
              <Bot className="animate-spin h-5 w-5 text-blue-600" />
              <span>Clinical AI is analyzing...</span>
            </div>
          )}

        </div>

        <div className="border-t mt-4 pt-4 flex gap-3">

          <input
            className="flex-1 border rounded-lg p-3"
            placeholder="Ask your medical question..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend(inputVal);
              }
            }}
          />

          <button
            onClick={() => handleSend(inputVal)}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 flex items-center"
          >
            <Send className="h-5 w-5" />
          </button>

        </div>

      </div>

    </div>

  </div>
);

};