import express from 'express';
import Task from '../db-models/Task.js';
import { getAuthenticatedAccount } from '../authentication.js';

const router = express.Router();

// Show public guides to everyone, personal guides only to their owner, and all guides to admins.
router.get('/', async (req, res) => {
    try {
        const account = await getAuthenticatedAccount(req);
        const filter = account?.roles?.includes('admin')
            ? {}
            : account
                ? { $or: [{ requestedBy: 'general' }, { requestedBy: account.id }] }
                : { requestedBy: 'general' };
        const tasks = await Task.find(filter).select('taskId title url');
        return res.json(
            tasks.map(task => ({
                id: task.taskId,
                title: task.title,
                url: task.url
            }))
        )
    } catch (error) {
        console.error('Error retrieving guides:', error);
        return res.status(500).json({ error: "Retrieving guides failed" });
    }
});

router.get('/:taskId', async (req, res) => {
    try {
        const account = await getAuthenticatedAccount(req);
        const filter = account?.roles?.includes('admin')
            ? { taskId: req.params.taskId }
            : {
                taskId: req.params.taskId,
                $or: account
                    ? [{ requestedBy: 'general' }, { requestedBy: account.id }]
                    : [{ requestedBy: 'general' }],
            };
        const task = await Task.findOne(filter);
        if (!task) {
            return res.status(404).json({ error: 'Guide not found' });
        }
        return res.json({
            taskId: task.taskId,
            title: task.title,
            url: task.url,
            steps: task.steps ?? []
        });
    } catch (error) {
        console.error('retrieving guide failed', error);
        return res.status(500).json({ error: 'retrieving guide failed' });
    }
});

export default router;
