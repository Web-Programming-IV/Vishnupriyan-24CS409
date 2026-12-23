# Experiment 04 – User Authentication with JWT

## Aim
To implement user registration, login and protected API access using JSON Web Tokens.

## Theory
Passwords are hashed with bcrypt before storage. After successful login, the backend signs a JWT. The frontend sends the token in the `Authorization: Bearer <token>` header. Authentication middleware verifies the token and role middleware restricts privileged operations.

## Important implementation files
- `../../backend/src/routes/auth.js`
- `../../backend/src/middleware/auth.js`
- `../../backend/src/models/User.js`
- `../../frontend/src/api.js`

## Procedure
1. Register a Field Officer account in the web interface.
2. Sign in with the registered email and password.
3. Inspect the token stored in browser local storage for this lab demonstration.
4. Call `/api/auth/me` with the bearer token.
5. Try HOD-only task creation as an officer and observe the forbidden response.

## Result
JWT-based login and protected role-based API access were implemented.

