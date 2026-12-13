import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import useAccessibility from "./useAccessibility";
import "./css/pages.css";

const securityQuestions = [
    "What was the name of your first pet?",
    "What city were you born in?",
    "What was the name of your first school?",
];

export default function Forgot() {
    useAccessibility();
    const navigate = useNavigate();
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const newPassword = formData.get("newPassword");
        setError("");
        setMessage("");
        if (newPassword !== formData.get("confirmPassword")) {
            setError("New password and confirmation do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await api.post("/auth/forgot-password", {
                email: formData.get("email"),
                age: Number(formData.get("age")),
                securityQuestion: formData.get("securityQuestion"),
                securityAnswer: formData.get("securityAnswer"),
                newPassword,
            });
            setMessage(response.data.message);
            form.reset();
        } catch (requestError) {
            setError(
                requestError?.response?.data?.message ??
                (requestError?.response ? "Password reset failed. Please try again." : "Unable to reach the server."),
            );
        } finally {
            setSubmitting(false);
        }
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
                        Enter your account details to reset your password.
                    </p>
                    {message && <p className="auth-message" role="status">{message}</p>}
                    {error && <p className="errmsg" role="alert">{error}</p>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <label className="field" htmlFor="forgot-email">Email</label>
                        <input
                            className="form-input"
                            id="forgot-email"
                            type="email"
                            autoComplete="email"
                            name="email"
                            required
                        />
                        <label className="field" htmlFor="forgot-age">Age</label>
                        <input
                            className="form-input"
                            id="forgot-age"
                            name="age"
                            type="number"
                            min="0"
                            max="130"
                            step="1"
                            required
                        />
                        <label className="field" htmlFor="forgot-question">Security question</label>
                        <select
                            className="form-input"
                            id="forgot-question"
                            name="securityQuestion"
                            defaultValue=""
                            required
                        >
                            <option value="" disabled>Select your registered question</option>
                            {securityQuestions.map((question) => (
                                <option key={question} value={question}>{question}</option>
                            ))}
                        </select>
                        <label className="field" htmlFor="forgot-answer">Security answer</label>
                        <input
                            className="form-input"
                            id="forgot-answer"
                            name="securityAnswer"
                            autoComplete="off"
                            minLength="2"
                            maxLength="100"
                            required
                        />
                        <label className="field" htmlFor="forgot-new-password">New password</label>
                        <input
                            className="form-input"
                            id="forgot-new-password"
                            name="newPassword"
                            type="password"
                            autoComplete="new-password"
                            minLength="8"
                            required
                        />
                        <label className="field" htmlFor="forgot-confirm-password">Confirm new password</label>
                        <input
                            className="form-input"
                            id="forgot-confirm-password"
                            name="confirmPassword"
                            type="password"
                            autoComplete="new-password"
                            minLength="8"
                            required
                        />
                        <button className="btn btn-primary" type="submit" disabled={submitting}>
                            {submitting ? "Resetting..." : "Reset Password"}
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