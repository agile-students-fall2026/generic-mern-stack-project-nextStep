import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema({
    taskId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    url: {
        type: String,
        required: true
    },
    requestedBy: {
        type: String,
        default: 'general'
    },
    steps: [{
        text: {
            type: String,
            required: true
        },
        image: {
            type: String,
            default: ''
        },
        link: {
            type: String,
            default: ''
        }
    }]
})
export default mongoose.model("Task", taskSchema)