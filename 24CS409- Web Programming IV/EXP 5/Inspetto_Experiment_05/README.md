# Experiment 05 – Form Validation & Error Handling in React

## Aim
To validate user input and display meaningful errors in the React application.

## Theory
Client-side validation gives immediate feedback, while backend validation remains necessary because client-side checks can be bypassed. The application validates required fields, email format, password length and inspection findings. API errors are displayed to the user.

## Examples
- Registration requires a name, valid email and password of at least eight characters.
- Task creation requires a title and inspection location.
- Report findings must contain at least ten characters.
- Duplicate email and invalid login attempts return readable error messages.

## Important implementation files
- `../../frontend/src/App.jsx`
- `../../frontend/src/api.js`
- `../../backend/src/routes/auth.js`
- `../../backend/src/routes/reports.js`

## Procedure
1. Submit the registration form with empty fields.
2. Enter an invalid email and observe browser validation.
3. Enter a short password.
4. Submit a report with insufficient findings.
5. Observe the error message returned by the API.

## Result
Form validation and centralized API error handling were implemented.

