# nextStep

**Live app:** [http://107.170.10.52](http://107.170.10.52)

## About

nextStep is a web app that helps older adults learn how to do everyday things on popular websites, like YouTube, Amazon, and Facebook. Apps change all the time and buttons move around with every update, which makes simple tasks frustrating.

nextStep gives short, step-by-step guides. The user picks a task, like "How to mute a YouTube video", and sees one step at a time. They click to move to the next step, so they never get overwhelmed.

If a guide they need is missing, they can request a new how-to. They can see all their past requests and their status in **My Requests**. Some guides are for everyone, and some are made just for the person who asked for them.

The app is built for older users, so it has accessibility settings for bigger text, dark mode, and low contrast.

## Product Vision Statement

nextStep is for older adults who struggle to keep up with changing apps and websites. It gives simple, one-step-at-a-time guides and lets users ask for the help they need. Unlike long videos or help-center articles, nextStep keeps every step short and clear, so users can stay independent and confident online.

## Features

* Sign up and log in
* Home page with a list of how-to guides
* Step-by-step guide pages with pictures
* Request a new how-to
* My Requests page that shows your past requests and private guides made for you
* Admin page where admins review requests and publish guides
* Profile page
* Accessibility settings (text size, dark mode, low contrast)

## Project History

nextStep started from watching older family members struggle with apps that kept changing. Features moved, buttons were redesigned, and simple tasks became hard. We realized many older adults don't need a full lesson, just a nudge toward the next step.

Our first idea was an AI assistant that would notice when someone was stuck. We changed it to a library of simple guides that users can browse and request, because it is easier to use and easier to build well in one semester.

## Core Team

* Jasmin Contreras - [jsc9859](https://github.com/jsc9859)
* Solomon Kim - [Solirss](https://github.com/Solirss)
* Nalin - [NalNar](https://github.com/NalNar)

See our [Contribution guidelines](./CONTRIBUTING.md) for team norms and our git workflow.


## Setting Up the .env File

The back-end stores its data in MongoDB Atlas. The database login is secret, so it is kept in a `.env` file that is **not** in this repository.

1. Get the `.env` file from our team's messenger channel. It has been shared there with the course admins.
2. Put it in the `back-end/` folder, so the path is `back-end/.env`.

Never commit `.env`. It is already listed in `back-end/.gitignore`.

## How to Run the Project

Start the back-end and the front-end in two separate terminals.

1. Back-end: go to `back-end/`, run `npm install` once, then `npm run dev`. The API runs on port 3001, and you should see `Connected to MongoDB`.
2. Front-end: go to `front-end/`, run `npm install` once, then `npm run dev`. Open the link it prints (usually http://localhost:5173). Vite sends all `/api` calls to the back-end. If the API uses a different port, set `VITE_API_PROXY_TARGET` to its address before starting Vite (for example `http://localhost:3002`).

See [back-end/readme.txt](./back-end/readme.txt) for endpoint details 

## Deployment

The app is deployed on a DigitalOcean Droplet: [http://107.170.10.52](http://107.170.10.52)

* nginx serves the built front-end (`front-end/dist`) and sends `/api` calls to the back-end.
* The back-end runs with pm2 on port 3001.
* Every push to `master` is deployed automatically by GitHub Actions ([.github/workflows/deploy.yml](./.github/workflows/deploy.yml)). It connects to the Droplet over SSH, pulls the newest code, restarts the back-end, and rebuilds the front-end.
* The Droplet has its own `.env` file. It is not in this repository.

## Running the Tests

The back-end has unit tests written with mocha and chai. c8 measures code coverage.
You do not need to start the server first, because the tests start their own copy.
The tests use the `TEST_DSN` database, so make sure your `.env` file is set up first.

1. Go to the back-end folder: `cd back-end`
2. Install packages (first time only): `npm install`
3. Run all tests: `npm test`
4. See code coverage: `npm run coverage`

Test files are in `back-end/test/`. `test/setup.js` connects to the test database once before all tests and disconnects at the end.

