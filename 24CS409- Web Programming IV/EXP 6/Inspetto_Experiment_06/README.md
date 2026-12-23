# Experiment 06 – Connecting Frontend with Backend (Full-Stack Application)

## Aim
To connect the React frontend with the Express backend and MongoDB database.

## Theory
The frontend sends HTTP requests to backend REST endpoints. Express validates requests, performs database operations through Mongoose and returns JSON responses. Vite proxies `/api` requests to the backend during development.

## Integration flow
1. User signs in through the React form.
2. React sends credentials to `POST /api/auth/login`.
3. Backend verifies credentials and returns a JWT.
4. React includes the JWT in subsequent API requests.
5. The backend reads or updates MongoDB records.
6. React displays tasks and reports returned by the API.

## Procedure
1. Start MongoDB and configure backend `.env`.
2. Start the backend on port 5000.
3. Start the frontend on port 5173.
4. Register or sign in.
5. Verify that the dashboard loads task and report data from the backend.

## Result
The React frontend was connected to the Express/MongoDB backend to form a full-stack inspection management application.

