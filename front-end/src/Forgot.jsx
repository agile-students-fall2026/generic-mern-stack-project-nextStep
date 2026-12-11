import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAccessibility from "./useAccessibility";
import "./css/pages.css";

export default function Forgot() {
    useAccessibility();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");

    function handleSubmit(event) {
        event.preventDefault();
        setMessage(
            "Password reset requests are not available yet. Please contact an administrator.",
        );
        setEmail("");
    }

    return (
        <div className="screen auth-screen">
            <main className="content auth-content">
                <button type="button" className="back-button" onClick={() => navigate("/login")}>
                    Back
                </button>

                <header className="auth-header">
                    <h1 className="auth-logo">NextStep</h1>
                    <p className="auth-tagline">Keeping you in the loop</p>
                </header>

                <section className="auth-section">
                    <h2 className="auth-title">Forgot Password</h2>
                    <p className="page-description">
                        Enter the email address associated with your account.
                    </p>
                    {message && <p className="auth-message" role="status">{message}</p>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <label className="field" htmlFor="forgot-email">Email</label>
                        <input
                            className="form-input"
                            id="forgot-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                        <button className="btn btn-primary" type="submit">
                            Request Password Reset
                        </button>
                    </form>

                    <p>
                        Remembered your password?{" "}
                        <Link className="auth-link" to="/login">Sign In</Link>
                    </p>
                </section>
            </main>
        </div>
    );
}