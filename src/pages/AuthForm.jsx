// ...existing code...
import React, { useState } from "react";
import "./AuthForm.css";
import { supabase } from '../client';
import { useNavigate } from "react-router-dom";

const AuthForm = ({ onSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        console.error("Error signing in:", signInError);
        setError(signInError.message || "Failed to sign in.");
      } else {
        // successful sign-in
        if (onSuccess) onSuccess(data);
        window.location.href = "/";
      }
    } catch (err) {
      console.error("Network/sign-in error", err);
      setError("Network error. See console for details.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-form">
      <form onSubmit={handleSubmit}>
        {error && (
          <p className="auth-error" role="alert" aria-live="assertive">{error}</p>
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "Signing in..." : "Sign In"}
        </button>
        <p><button type="button" className="btn" onClick={() => navigate("/Readnews")}>Cancel</button></p>
      </form>
    </div>
  );
};

export default AuthForm;