import express from 'express';
import Task from '../db-models/Task.js'

const router = express.Router();

//returning all general guides 
router.get('/', async (req, res) => {  //finding selected guide and return info and steps 
    try {
        const tasks = await Task.find({
            requestedBy: 'general'
        }).select('taskId title url')
        //converting taskId from MongoDB for exisitng front-end
        return res.json(
            tasks.map(task => ({
                id: task.taskId,
                title: task.title,
                url: task.url
            }))
        )
    } catch (error) {
        console.error('Error retrieving guides:', error)

        return res.status(500).json({
            error: "Retrieving guides failed"
        })
    }
})
router.get('/:taskId', async (req, res) => {  //finding selected guide and return info and steps 
    try {
        const task = await Task.findOne({
            taskId: req.params.taskId,
            requestedBy: 'general'
        })
        //return error mess if task does not exist 
        if (!task) {
            return res.status(404).json({
                error: 'Guide not found'
            })
        }
        //return tasks personal steps
        return res.json({
            taskId: task.taskId,
            title: task.title,
            url: task.url,
            steps: task.steps ?? []
        })
    } catch (error) {
        console.error('retrieving guide failed', error)
        return res.status(500).json({
            error: 'retrieving guide failed'
        })
    }
});

export default router;
