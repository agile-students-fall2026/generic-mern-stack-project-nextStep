# nextStep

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
* Step-by-step guide pages
* Request a new how-to
* My Requests page that shows your past requests
* Profile page
* Accessibility settings (text size, dark mode, low contrast)
* Chrome extension prototype that highlights the button to click on YouTube (in `extension/`)

## Project History

nextStep started from watching older family members struggle with apps that kept changing. Features moved, buttons were redesigned, and simple tasks became hard. We realized many older adults don't need a full lesson, just a nudge toward the next step.

Our first idea was an AI assistant that would notice when someone was stuck. We changed it to a library of simple guides that users can browse and request, because it is easier to use and easier to build well in one semester.

## Core Team

* Jasmin Contreras - [jsc9859](https://github.com/jsc9859)
* Solomon Kim - [Solirss](https://github.com/Solirss)
* Nalin - [NalNar](https://github.com/NalNar)

See our [Contribution guidelines](./CONTRIBUTING.md) for team norms and our git workflow.


## How to Run the Project

The React signup and login forms call the Express authentication API. To run
the connected app locally, start each process in a separate terminal:

1. In `back-end/`, run `npm install` once, then `PORT=3001 npm run dev` (API on
   port 3001; override the existing `PORT` setting if needed).
2. In `front-end/nextstep/`, run `npm install` once, then `npm run dev` (React on
   port 5173). Vite proxies `/api` calls to the backend. If the API uses a
   different port, set `VITE_API_PROXY_TARGET` to its base URL before starting
   Vite (for example `http://localhost:3002`).

The backend uses fake in-memory users, which reset when the backend restarts.
See [back-end/readme.txt](./back-end/readme.txt) for endpoint details and
references to the [Express routing guide](https://expressjs.com/en/guide/routing.html)
and [JWT introduction](https://jwt.io/introduction).

## Running the tests

The back-end has unit tests written with mocha and chai. c8 measures code coverage.
You do not need to start the server first, because the tests start their own copy.

1. Go to the back-end folder: `cd back-end`
2. Install packages (first time only): `npm install`
3. Run all tests: `npm test`
4. See code coverage: `npm run coverage`

Test files are in `back-end/test/`.

