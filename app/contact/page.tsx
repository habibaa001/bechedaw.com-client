"use client";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Clock } from "lucide-react";
export default function Page() {
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [message, setMessage] = useState("");
  function send(e: FormEvent) {
    e.preventDefault();
    location.href = `mailto:support@bechedaw.com?subject=${encodeURIComponent("Marketplace enquiry from " + name)}&body=${encodeURIComponent(message + "\n\nFrom: " + email)}`;
  }
  return (
    <div className="container page-section">
      <div className="page-heading">
        <h1>Get in touch</h1>
        <p>
          Questions about buying, selling or your account? We are here to help.
        </p>
      </div>
      <div className="checkout-grid">
        <form className="panel form-panel" onSubmit={send}>
          <h2>Send a message</h2>
          <label>
            Name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Message
            <textarea
              required
              minLength={10}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <button className="btn primary">Open email draft</button>
          <small>
            Uses your email application; no message is stored on the
            marketplace.
          </small>
        </form>
        <div className="panel form-panel">
          <h2>Contact information</h2>
          <p className="detail-meta">
            <Mail size={20} /> support@bechedaw.com
          </p>
          <p className="detail-meta">
            <MapPin size={20} /> Dhaka, Bangladesh
          </p>
          <p className="detail-meta">
            <Clock size={20} /> Contact support for an update.
          </p>
        </div>
      </div>
    </div>
  );
}
