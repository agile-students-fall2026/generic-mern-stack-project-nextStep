import { expect } from "chai"
import { randomUUID } from "node:crypto"
import app from "../server.js"
import Task from "../db-models/Task.js"

describe("Tasks API", function () {
    let server
    let baseUrl
    let task

    // make a test guide and start the server
    before(async function () {
        const id = randomUUID().slice(0, 8)
        task = await Task.create({
            taskId: `test-guide-${id}`,
            title: "Test guide",
            url: "https://example.com",
            requestedBy: "general",
            steps: [
                { text: "First step", image: "/api/images/1-yt-vol.jpg" },
                { text: "Second step" },
            ],
        })

        server = app.listen(0)
        await new Promise((resolve, reject) => {
            server.once("listening", resolve)
            server.once("error", reject)
        })
        baseUrl = `http://127.0.0.1:${server.address().port}`
    })

    // stop the server and delete the test guide
    after(async function () {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close(error => error ? reject(error) : resolve())
            })
        }
        if (task) {
            await Task.deleteOne({ _id: task._id })
        }
    })

    it("returns the list of guides for the Home page", async function () {
        const response = await fetch(`${baseUrl}/api/tasks`)
        const data = await response.json()
        expect(response.status).to.equal(200)
        expect(data).to.be.an("array")
        const found = data.find(item => item.id === task.taskId)
        expect(found).to.exist
        expect(found.title).to.equal("Test guide")
    })

    it("returns one guide with its steps", async function () {
        const response = await fetch(`${baseUrl}/api/tasks/${task.taskId}`)
        const data = await response.json()
        expect(response.status).to.equal(200)
        expect(data.taskId).to.equal(task.taskId)
        expect(data.steps).to.have.lengthOf(2)
        expect(data.steps[0].text).to.equal("First step")
    })

    it("keeps the image path on a step", async function () {
        const response = await fetch(`${baseUrl}/api/tasks/${task.taskId}`)
        const data = await response.json()
        expect(data.steps[0].image).to.equal("/api/images/1-yt-vol.jpg")
    })

    it("returns 404 for a guide that does not exist", async function () {
        const response = await fetch(`${baseUrl}/api/tasks/not-a-real-guide`)
        expect(response.status).to.equal(404)
    })

    it("serves step images as static files", async function () {
        const response = await fetch(`${baseUrl}/api/images/1-yt-vol.jpg`)
        expect(response.status).to.equal(200)
    })
})