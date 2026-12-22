"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/data/profile";

// No backend: the form composes an email in the visitor's own mail app,
// so messages are never silently dropped.
export const ContactForm = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [composed, setComposed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = `Hello from ${name.trim()}`;
    const body = `${message.trim()}\n\n${name.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setComposed(true);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-14 max-w-xl space-y-5 border-t pt-8">
      <h3 className="font-semibold">Write a message</h3>
      <div className="space-y-2">
        <Label htmlFor="contact-name">Your name</Label>
        <Input
          id="contact-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
          className="bg-card"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          className="bg-card"
        />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit">Compose email</Button>
        <p className="text-sm text-muted-foreground">Opens in your email app.</p>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {composed &&
          `If your email app didn't open, write to ${profile.email} directly.`}
      </p>
    </form>
  );
};
