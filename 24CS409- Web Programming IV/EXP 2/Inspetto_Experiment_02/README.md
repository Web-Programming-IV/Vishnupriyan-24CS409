# Experiment 02 – Building REST APIs with Express.js & MongoDB

## Aim
To create REST APIs using Express.js and connect them to MongoDB for storing inspection information.

## Theory
REST APIs expose resources through HTTP methods. Inspetto uses Mongoose models for Users, Tasks and Reports. Express routes implement create, read and update operations.

## Important implementation files
- `../../backend/src/server.js` – Express server and MongoDB connection.
- `../../backend/src/models/Task.js` – inspection task schema.
- `../../backend/src/models/Report.js` – inspection report schema.
- `../../backend/src/routes/tasks.js` – task endpoints.
- `../../backend/src/routes/reports.js` – report endpoints.

## API examples
- `GET /api/tasks` – retrieve tasks visible to the logged-in user.
- `POST /api/tasks` – create a task (HOD).
- `GET /api/reports` – retrieve reports.
- `POST /api/reports` – submit an inspection report (Field Officer).

## Procedure
1. Start MongoDB.
2. Configure `MONGO_URI` in the backend `.env` file.
3. Run `npm install` and `npm run dev` in `backend`.
4. Test `GET http://localhost:5000/api/health`.
5. Use an API client to test protected routes with a bearer token.

## Result
REST API routes and MongoDB schemas were implemented for inspection tasks and reports.

