# Experiment 07 – Real-Time Web Application using WebSockets

## Aim
To add real-time notifications to the Inspetto application using Socket.IO (WebSocket-based communication).

## Theory
HTTP requests are initiated by clients. A WebSocket connection allows persistent, bidirectional communication. Socket.IO provides event-based communication and reconnect support. In this project, the server broadcasts task and report events.

## Events
- `task:created` – emitted when an HOD creates a task.
- `task:updated` – emitted when an officer changes task status.
- `report:submitted` – emitted when an officer submits a report.
- `report:reviewed` – emitted when an HOD approves or rejects a report.

## Important implementation files
- `../../backend/src/server.js` – Socket.IO server.
- `../../backend/src/routes/tasks.js` – task event emission.
- `../../backend/src/routes/reports.js` – report event emission.
- `../../frontend/src/App.jsx` – Socket.IO client listeners.

## Procedure
1. Start backend and frontend in separate terminals.
2. Open the application in two browser windows with suitable test users.
3. Create or update an inspection task.
4. Submit or review an inspection report.
5. Observe the real-time update notification and refreshed data in connected clients.

## Result
Socket.IO events were integrated to notify connected clients when inspection tasks or reports change.

