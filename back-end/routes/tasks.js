import express from 'express';

const router = express.Router();

// List of tasks the user can pick on the Home page.
// Mock data for now. Later this will come from the database.
const tasks = [
    {
        id: 'youtube-fullscreen',
        title: 'How to make a YouTube video fullscreen',
        url: 'https://www.youtube.com'
    },
    {
        id: 'youtube-captions',
        title: 'How to turn on YouTube captions',
        url: 'https://www.youtube.com'
    },
    {
        id: 'youtube-volumn-up',
        title: 'How to turn up the volume on a YouTube video',
        url: 'https://www.youtube.com'
    },
    {
        id: 'youtube-mute',
        title: 'How to mute a YouTube video',
        url: 'https://www.youtube.com',
        //adding individual steps for this speficied task
        steps: [
            {
                text: 'Open Youtube and select a video to play.',
                image: '/api/images/step1.jpg'
            },
            {
                text: 'Find the speaker icon near the bottom of the video player.',
                image: '/api/images/step2.jpg'
            }
        ]
    },
    {
        id: 'youtube-history',
        title: 'How to see your YouTube watch history',
        url: 'https://www.youtube.com'
    },
    {
        id: 'youtube-subscriptions',
        title: 'How to see your YouTube subscriptions',
        url: 'https://www.youtube.com'
    },
    {
        id: 'amazon-orders',
        title: 'How to see your Amazon orders',
        url: 'https://www.amazon.com/'
    },
    {
        id: 'amazon-search',
        title: 'How to search on Amazon',
        url: 'https://www.amazon.com/'
    },
    {
        id: 'amazon-account',
        title: 'How to see your Amazon account',
        url: 'https://www.amazon.com/'
    },
    {
        id: 'facebook-marketplace',
        title: 'How to go to Facebook Marketplace',
        url: 'https://www.facebook.com/'
    },
];

// GET /api/tasks: sends the whole list for the Home page
// This has to be above /:taskId, or Express would treat "/" like a task id
router.get('/', (req, res) => {
    return res.json(tasks);
});

// GET /api/tasks/:taskId: sends the slides for one task
// Mock data for now. Real steps will come from the database
router.get('/:taskId', (req, res) => {  //finding selected guide and return info and steps 
    //const taskId = req.params.taskId;
    const task = tasks.find(    //finding the task that matches the taskId from the request parameters
        task => task.id === req.params.taskId
    )
    //return error mess if task does not exist 
    if (!task) {
        return res.status(404).json({
            error: 'Guide not found'
        })
    }
    //return tasks personal steps
    return res.json({
        taskId: task.id,
        title: task.title,
        url: task.url,
        steps: task.steps ?? []
    })

    // const steps = [
    //     { text: `${taskId} Step 1`, image: "/api/images/step1.jpg" },
    //     { text: `${taskId} Step 2`, image: "/api/images/step2.jpg" },
    //     { text: `${taskId} Step 3`, image: "/api/images/step3.jpg" },
    // ];
    //return res.json({ taskId: taskId, steps: steps });
});

export default router;
