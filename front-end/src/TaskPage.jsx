import { useState, useEffect, useContext } from 'react';
import api from './api';
import { useParams, useNavigate } from 'react-router-dom';
import useAccessibility from './useAccessibility';
import './css/pages.css';
import AuthContext from './assets/AuthProvider';

// Shows one step at a time for the task the user picked. Clicking the box moves on.
const TaskPage = () => {
    useAccessibility();
    const { auth } = useContext(AuthContext);
    const navigate = useNavigate();
    // Reads the id out of the URL /task/youtube-fullscreen
    const { taskId } = useParams();
    //state to hold the steps for the task
    // setSteps is a function that updates the steps state. When you call setSteps, React will redraw the page with the new steps. 
    const [steps, setSteps] = useState([]);

    //stores the title recieved from backend
    const [title, setTitle] = useState('')

    //tracks if were waiting for backend response 
    const [loading, setLoading] = useState(true)

    //stores error message 
    const [error, setError] = useState('')

    // useState remembers which step is showing. A plain variable would reset on every redraw.
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        let ignore = false

        //resetting page is another guide is selected
        setLoading(true)
        setError('')
        setSteps([])
        setTitle('')
        setCurrent(0)
        //request the selected guide by user to backend
        api.get(`/tasks/${taskId}`, {
            headers: auth.accessToken ? { Authorization: `Bearer ${auth.accessToken}` } : {},
        }).then((response) => {
            if (ignore) return
            setTitle(response.data.title)   //storing the guide title and instructions 
            setSteps(response.data.steps ?? [])

        }).catch((err) => {
            if (ignore) return
            setError(//display error if guidance is not found
                err.response?.status === 404 ? 'Guide not found.' : 'Unable to load guide.'
            )
        }).finally(() => {
            if (!ignore) {
                setLoading(false)
            }
        })
        return () => {
            ignore = true
        }
    }, [taskId, auth.accessToken])



    function nextStep() {
        // 3 steps means positions 0, 1, 2, so stop at length - 1
        if (current < steps.length - 1) {
            setCurrent(current + 1);
        }
    }

    // Goes back one step so the user can see a step they missed.
    // Step 1 is position 0, so stop there.
    function previousStep() {
        if (current > 0) {
            setCurrent(current - 1);
        }
    }

    // If the steps are not loaded, show a loading message.
    if (loading) {
        return <p>Loading guide...</p>;
    }

    if (error) {
        return (
            <div className="task-container">
                <p>{error}</p>
                <button type='button' className='back-button' onClick={() => navigate('/home')}>
                    Back to Guides
                </button>
            </div>
        );
    }
    //if the guide exists but there are no instructions 
    if (steps.length === 0) {
        return (
            <div className='task-container'>
                <h1 className='guide-title'>{title}</h1>
                <p>No guidance steps available yet.</p>
                <button type="button" className='back-button' onClick={() => navigate('/home')}>
                    Back to Guides
                </button>
            </div>

        )
    }
    return (
        <div className='task-container' onClick={nextStep}>
            <h1 className='guide-title'>{title}</h1>
            <button type='button' className='back-button' onClick={() => navigate('/home')}>
                Back to Guides
            </button>

            <div className='step-screen' onClick={nextStep}>
                {steps[current].image && (
                    <img className='step-image' src={steps[current].image} alt={`Illustration for step ${current + 1}`} />
                )}
                <p>{steps[current].text}</p>
                {steps[current].link && (
                    <a
                        href={steps[current].link}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => event.stopPropagation()}
                    >
                        Open related link
                    </a>
                )}
            </div>
            <p>{current + 1} of {steps.length}</p>

            {/* Buttons to move between steps.
                stopPropagation stops the click from also reaching the page,
                because clicking the page already goes to the next step. */}
            <div className='step-buttons'>
                {/* No previous step on step 1 */}
                {current > 0 && (
                    <button
                        type='button'
                        className='btn btn-secondary previous-step-button'
                        onClick={(event) => {
                            event.stopPropagation();
                            previousStep();
                        }}
                    >
                        Previous
                    </button>
                )}

                {/* No next step on the last step */}
                {current < steps.length - 1 && (
                    <button
                        type='button'
                        className='btn btn-primary next-step-button'
                        onClick={(event) => {
                            event.stopPropagation();
                            nextStep();
                        }}
                    >
                        Next
                    </button>
                )}
            </div>
        </div>
    )
};

export default TaskPage;
