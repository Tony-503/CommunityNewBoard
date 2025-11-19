// ...existing code...
import React, { useState } from "react";
import { supabase } from '../client';
import "./RegisterForm.css";
import { useNavigate } from "react-router-dom";



const RegisterForm = ({ onSwitch }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setSubmitting(true);
        try {
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                 options: 
                 {
                  data: { displayName }   // Save name in user_metadata
                 }
            });

            if (signUpError) {
                console.error("Error signing up:", signUpError);
                setError(signUpError.message || "Failed to register.");
            } else {
                setSuccess("Registration successful.");
                // If a session is returned (no email confirmation required), redirect straight in
            
                const session = data?.session;
                if (session) {
                  window.location.href = '/';
                } else {
                  // Otherwise switch to login so user can sign in after confirming email
                  if (onSwitch) setTimeout(() => onSwitch(), 1200);
                }
            }
        } catch (err) {
            console.error("Network/register error", err);
            setError("Network error. See console for details.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="register-card">
            {error && <p className="error" role="alert" aria-live="assertive">{error}</p>}
            {success && <p className="success">{success}</p>}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                />
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                />
                <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                />
                <button type="submit" disabled={submitting} className="btn-primary">
                    {submitting ? "Registering..." : "Register"}
                </button>
                <p><button type="button" className="btn" onClick={() => navigate("/Readnews")}>Cancel</button></p>
            </form>
        </div>
    );
};

export default RegisterForm;
