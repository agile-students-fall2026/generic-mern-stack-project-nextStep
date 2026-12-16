import { useContext, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthContext from './assets/AuthProvider';
import api from './api';
import useAccessibility from './useAccessibility';
import './css/pages.css';

const emptyGuide = { title: '', url: '', steps: [{ text: '', image: '', link: '' }] };

// Adds https:// when the admin types an address like "zoom.us".
// The back end only accepts addresses that start with http:// or https://.
function addHttps(text) {
    const trimmed = text.trim();
    if (trimmed === '') {
        return '';
    }
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        return trimmed;
    }
    return 'https://' + trimmed;
}

export default function AdminPage() {
    useAccessibility();
    const { auth } = useContext(AuthContext);
    const navigate = useNavigate();
    const isAdmin = Boolean(auth.accessToken && auth.roles?.includes('admin'));
    const [requests, setRequests] = useState([]);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [guide, setGuide] = useState(emptyGuide);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    // Load the full request queue only for an admin; the API also enforces this role.
    useEffect(() => {
        if (!isAdmin) {
            return;
        }

        let ignore = false;
        api.get('/requests/admin', {
            headers: { Authorization: `Bearer ${auth.accessToken}` },
        }).then((response) => {
            if (!ignore) setRequests(response.data);
        }).catch((requestError) => {
            if (!ignore) {
                setError(requestError.response?.data?.message ?? 'Unable to load requests.');
            }
        }).finally(() => {
            if (!ignore) setLoading(false);
        });

        return () => { ignore = true; };
    }, [auth.accessToken, isAdmin]);

    if (!isAdmin) {
        return <Navigate to="/home" replace />;
    }

    function startAnswer(request) {
        setSelectedRequest(request);
        setGuide({ ...emptyGuide });
        setError('');
        setMessage('');
    }

    function updateStep(index, field, value) {
        setGuide((current) => ({
            ...current,
            steps: current.steps.map((step, stepIndex) =>
                stepIndex === index ? { ...step, [field]: value } : step,
            ),
        }));
    }

    async function publishGuide(event) {
        event.preventDefault();
        if (!selectedRequest) return;

        setSaving(true);
        setError('');
        setMessage('');
        try {
            // The API assigns this guide to the requesting user and completes the request.
            const response = await api.post(
                `/requests/${selectedRequest.id}/answer`,
                {
                    title: guide.title,
                    url: addHttps(guide.url),
                    steps: guide.steps.map((step) => ({
                        text: step.text,
                        image: addHttps(step.image),
                        link: addHttps(step.link),
                    })),
                },
                { headers: { Authorization: `Bearer ${auth.accessToken}` } },
            );
            setRequests((current) => current.map((request) =>
                request.id === response.data.request.id ? response.data.request : request,
            ));
            setMessage(`Guide published for “${selectedRequest.text}”.`);
            setSelectedRequest(null);
        } catch (publishError) {
            setError(publishError.response?.data?.message ?? 'Unable to publish the guide.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="screen admin-screen">
            <main className="content admin-content">
                <button className="back-button" type="button" onClick={() => navigate('/settings')}>
                    Back
                </button>
                <header className="page-header">
                    <h1 className="page-title">Admin requests</h1>
                    <p className="page-description">Review requests and publish private step-by-step guides.</p>
                </header>

                {error && <p className="admin-error" role="alert">{error}</p>}
                {message && <p role="status">{message}</p>}
                {loading && <p>Loading requests...</p>}
                {!loading && requests.length === 0 && <p>No requests have been submitted yet.</p>}

                <ul className="admin-request-list">
                    {requests.map((request) => (
                        <li className="admin-request-card" key={request.id}>
                            <p>{request.text}</p>
                            <p>Submitted: {request.date}</p>
                            <p>Status: {request.status}</p>
                            {request.taskId ? (
                                <Link to={`/task/${request.taskId}`}>View private guide</Link>
                            ) : (
                                <button
                                    className="btn btn-primary"
                                    type="button"
                                    onClick={() => startAnswer(request)}
                                    aria-expanded={selectedRequest?.id === request.id}
                                    aria-controls={`admin-guide-${request.id}`}
                                >
                                    Create guide
                                </button>
                            )}
                            {selectedRequest?.id === request.id && (
                                <section
                                    id={`admin-guide-${request.id}`}
                                    className="admin-guide-form-section"
                                >
                                    <h2>Create a guide</h2>
                                    <p>For request: {selectedRequest.text}</p>
                                    <form className="admin-guide-form" onSubmit={publishGuide}>
                                        <label className="field">
                                            Guide title
                                            <input
                                                className="form-input"
                                                required
                                                maxLength={120}
                                                value={guide.title}
                                                onChange={(event) => setGuide({ ...guide, title: event.target.value })}
                                            />
                                        </label>
                                        <label className="field">
                                            Website URL
                                            <input
                                                className="form-input"
                                                type="text"
                                                inputMode="url"
                                                autoCapitalize="none"
                                                placeholder="https://example.com"
                                                required
                                                maxLength={2048}
                                                value={guide.url}
                                                onChange={(event) => setGuide({ ...guide, url: event.target.value })}
                                            />
                                        </label>
                                        <fieldset className="admin-steps">
                                            <legend>Steps</legend>
                                            {guide.steps.map((step, index) => (
                                                <div className="field" key={index}>
                                                    <label htmlFor={`admin-step-${index}`}>Step {index + 1}</label>
                                                    <textarea
                                                        id={`admin-step-${index}`}
                                                        className="request-textarea"
                                                        required
                                                        maxLength={1000}
                                                        value={step.text}
                                                        onChange={(event) => updateStep(index, 'text', event.target.value)}
                                                    />
                                                    <label className="field" htmlFor={`admin-step-image-${index}`}>
                                                        Image URL (optional)
                                                        <input
                                                            id={`admin-step-image-${index}`}
                                                            className="form-input"
                                                            type="text"
                                                            inputMode="url"
                                                            autoCapitalize="none"
                                                            placeholder="https://example.com"
                                                            maxLength={2048}
                                                            value={step.image}
                                                            onChange={(event) => updateStep(index, 'image', event.target.value)}
                                                        />
                                                    </label>
                                                    <label className="field" htmlFor={`admin-step-link-${index}`}>
                                                        Link (optional)
                                                        <input
                                                            id={`admin-step-link-${index}`}
                                                            className="form-input"
                                                            type="text"
                                                            inputMode="url"
                                                            autoCapitalize="none"
                                                            placeholder="https://example.com"
                                                            maxLength={2048}
                                                            value={step.link}
                                                            onChange={(event) => updateStep(index, 'link', event.target.value)}
                                                        />
                                                    </label>
                                                    {guide.steps.length > 1 && (
                                                        <button
                                                            className="btn btn-secondary"
                                                            type="button"
                                                            onClick={() => setGuide((current) => ({
                                                                ...current,
                                                                steps: current.steps.filter((_, stepIndex) => stepIndex !== index),
                                                            }))}
                                                        >
                                                            Remove step {index + 1}
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            {guide.steps.length < 50 && (
                                                <button
                                                    className="btn btn-secondary"
                                                    type="button"
                                                    onClick={() => setGuide({
                                                        ...guide,
                                                        steps: [...guide.steps, { text: '', image: '', link: '' }],
                                                    })}
                                                >
                                                    Add a step
                                                </button>
                                            )}
                                        </fieldset>
                                        <button className="btn btn-primary" type="submit" disabled={saving}>
                                            {saving ? 'Publishing...' : 'Publish private guide'}
                                        </button>
                                        <button
                                            className="btn btn-secondary"
                                            type="button"
                                            onClick={() => setSelectedRequest(null)}
                                            disabled={saving}
                                        >
                                            Cancel
                                        </button>
                                    </form>
                                </section>
                            )}
                        </li>
                    ))}
                </ul>
            </main>
        </div>
    );
}
