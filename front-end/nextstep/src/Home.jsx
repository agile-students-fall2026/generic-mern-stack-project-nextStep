import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom'
import api from './api';
import useAccessibility from './useAccessibility';
import './css/pages.css'
import AuthContext from './assets/AuthProvider';

const Home = () => {
    useAccessibility();
    const { auth } = useContext(AuthContext);

    // List of tasks from the back end. Starts empty until it loads.
    const [tasks, setTasks] = useState([]);

    // Get the task list from the back end once, when the page first shows
    useEffect(() => {
        api.get('/tasks', {
            headers: auth.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {},
        })
            .then((response) => setTasks(response.data))
            .catch((error) => console.error('Could not load tasks', error));
    }, [auth.accessToken]);

    // Moves user to the task webpage.
    function moveUser(task) {
        navigate(`/task/${task.id}`);
    }
    const navigate = useNavigate()

    return (
        <>
            <div className="screen home-screen home-container">
                <main className="content home-content">
                    <header className="page-header">
                        <h1 className="page-title">Welcome to NextStep</h1>
                    </header>
                    <section className="home-welcome">
                        <h2 className="home-heading">What would you like to learn today?</h2>
                        <p className="page-description">Choose a task below to get started</p>
                    </section>

                    <section className="home-tasks">
                        {/* Show a message until the tasks load */}
                        {tasks.length === 0 && <p>Loading tasks...</p>}

                        <ul className="task-list">
                            {/* Render the tasks as a list of links */}
                            {tasks.map((task) => (
                                <li key={task.id} className="task-item">
                                    <button className="btn btn-secondary" onClick={() => moveUser(task)}>
                                        {task.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <button className="btn request-button " onClick={() => navigate('/request')}>Request a new how-to</button>
                </main>
                <button
                    className="menu-button"
                    onClick={() => navigate('/menu')}>
                    Menu
                </button>
            </div>
        </>
    )
}

export default Home
