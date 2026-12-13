## Authentication API

The Express API implements:

- `POST /api/auth/signup` with `name`, `username`, `email`, `password`, `age`,
  `securityQuestion`, and `securityAnswer`.
- `POST /api/auth/login` with `user` (username or email) and `pwd`.
- `POST /api/auth/forgot-password` with `email`, `age`, `securityQuestion`,
  `securityAnswer`, and `newPassword`. The account's registered recovery
  details must match before the password is changed. Existing accounts created
  before security questions were added need recovery details set before using
  this route.
- `PUT /api/profile` to update profile details.
- `PUT /api/profile/change-password` with the current and new password to
  change a password while signed in.

User accounts are stored in MongoDB using `db-models/User.js`. Passwords and
security answers are hashed with bcrypt, and successful logins return a
short-lived JWT in `accessToken`.

Requests submitted to `/api/requests` are saved in MongoDB using the schema in
`db-models/Request.js`.

### Run the demo

From `back-end/`, run:

```sh
npm install
npm run dev
```

Set `PORT=3001` when starting the API if another local service is already using
port 3000. The Vite development server proxies `/api` requests to
`http://localhost:3001`.
Set `DSN` in `back-end/.env` to your MongoDB connection string, for example
`mongodb://127.0.0.1:27017/nextstep`. The server connects to MongoDB before
accepting requests.
For production, set a private `JWT_SECRET` of at least 32 bytes; never commit
secrets.

### Admin request panel

Sign in to an existing account after promoting it to an admin in MongoDB:

```js
db.users.updateOne(
  { username: "your-username" },
  { $addToSet: { roles: "admin" } }
)
```

Sign out and back in after changing the role so the new token includes it.
Admins can open **Admin requests** from Settings, review submitted requests,
and publish a step-by-step guide in response. Publishing a guide marks that
request as completed and makes the guide available to all users.

### Run authentication tests

The authentication tests need a separate MongoDB database. Set `TEST_DSN` to
that test database's connection string, then run from `back-end/`:

```sh
TEST_DSN=mongodb://127.0.0.1:27017/nextstep_test npx --yes mocha@11 test/auth.test.js
```

### Requested guide privacy

Guides created to answer a request are private to the user who submitted it.
Admins can review all requests and access all guides. Existing general guides
remain visible to everyone. To grant an existing account admin access, update
its `roles` array in the app's MongoDB database:

```js
db.users.updateOne(
  { username: "your-username" },
  { $addToSet: { roles: "admin" } }
)
```

Sign out and back in after changing the role.

### Reference tutorial and documentation

- [Express routing](https://expressjs.com/en/guide/routing.html)
- [Express middleware guide](https://expressjs.com/en/guide/using-middleware.html)
- [bcryptjs usage](https://www.npmjs.com/package/bcryptjs)
- [JSON Web Token introduction](https://jwt.io/introduction)
