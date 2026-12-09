"use client";

import { useEffect, useRef, useState } from "react";
import { X, Send, MessageSquare, BadgeCheck, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const QUICK_REPLIES = [
  "Is this available for a site visit?",
  "Share the best final price / offer",
  "Send GujRERA & floor plan PDF",
  "Is there zero brokerage on this?",
];

export default function GarCityChatDrawer({ property, onClose }) {
  const [threads, setThreads] = useState({});
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);

  const threadKey = property?.slug || property?.id || "general";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("garcity_chats");
    if (saved) {
      try {
        setThreads(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const messages = threads[threadKey] || (property
    ? [
        {
          id: "welcome",
          sender: "seller",
          text: `Hello! You're connected with ${property.builder || "GarCity Partner"} regarding ${property.title}. Ask for floor plans, site visits, or price negotiation.`,
          time: "Just now",
        },
      ]
    : []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, threadKey]);

  if (!property) return null;

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const userMsg = { id: `u-${Date.now()}`, sender: "buyer", text: clean, time: now };

    const updated = {
      ...threads,
      [threadKey]: [...messages, userMsg],
    };
    setThreads(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("garcity_chats", JSON.stringify(updated));
    }
    setDraft("");

    // Simulated seller acknowledgment
    setTimeout(() => {
      const replyMsg = {
        id: `s-${Date.now()}`,
        sender: "seller",
        text: `Thanks for messaging about ${property.title}! Our advisor will confirm details & best offer shortly.`,
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      };
      setThreads((prev) => {
        const nextList = [...(prev[threadKey] || [...messages, userMsg]), replyMsg];
        const nextThreads = { ...prev, [threadKey]: nextList };
        if (typeof window !== "undefined") {
          localStorage.setItem("garcity_chats", JSON.stringify(nextThreads));
        }
        return nextThreads;
      });
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-[#09090B]/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 w-full max-w-md bg-card text-card-foreground border-l border-border shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm truncate">{property.builder || "GarCity Chat"}</span>
                <BadgeCheck className="w-4 h-4 text-[#4F46E5] dark:text-[#A78BFA] shrink-0" />
              </div>
              <div className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                <Building2 className="w-3 h-3 shrink-0" />
                <span>{property.title}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Property Context Pill */}
        <div className="px-4 py-2 bg-muted/40 border-b border-border flex items-center justify-between text-xs">
          <span className="font-semibold truncate">{property.priceDisplay}</span>
          <Badge variant="secondary" className="text-[10px] shrink-0">
            Direct Negotiation
          </Badge>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => {
            const isBuyer = msg.sender === "buyer";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBuyer ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    isBuyer
                      ? "bg-[#4F46E5] text-white rounded-br-xs"
                      : "bg-secondary text-secondary-foreground rounded-bl-xs border border-border"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Quick Replies + Composer */}
        <div className="p-3.5 border-t border-border space-y-2.5 bg-card">
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-0.5">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => sendMessage(qr)}
                className="shrink-0 px-2.5 py-1 rounded-full border border-border bg-muted/50 hover:border-[#A78BFA] text-[11px] font-medium cursor-pointer transition"
              >
                {qr}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="flex items-center gap-2"
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message or price offer..."
              className="flex-1"
            />
            <Button type="submit" size="icon" aria-label="Send message">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
