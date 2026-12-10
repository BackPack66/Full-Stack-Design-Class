// Load Express so we can create an HTTP API server.
const express = require('express');
// Load randomUUID to give each new to-do a unique identifier.
const { randomUUID } = require('node:crypto');

// Create the Express application that will handle incoming requests.
const app = express();
// Keep to-dos in memory, keyed by their unique IDs.
const todos = new Map();

// Parse incoming JSON request bodies and make the data available as req.body.
app.use(express.json());

// Check that a value is a non-empty string that JavaScript can parse as a date.
function isValidDate(value) {
	return typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Date.parse(value));
}

// GET /todos: return all to-dos as a JSON array.
app.get('/todos', (req, res) => {
	// Convert the Map's stored values into an array for the response.
	res.json([...todos.values()]);
});

// GET /todos/:id: return the to-do with the ID in the URL.
app.get('/todos/:id', (req, res) => {
	// Look up the requested to-do using the URL parameter.
	const todo = todos.get(req.params.id);
	// Return a not-found response if no to-do has that ID.
	if (!todo) return res.status(404).json({ error: 'To-do not found' });
	// Otherwise, send the matching to-do as JSON.
	res.json(todo);
});

// POST /todos: validate the submitted data and create a new to-do.
app.post('/todos', (req, res) => {
	// Read the fields from the request body; default completed to false.
	const { description, dueDate, completed = false } = req.body || {};
	// Require a description that is a string and contains non-whitespace text.
	if (typeof description !== 'string' || !description.trim()) {
		return res.status(400).json({ error: 'description must be a non-empty string' });
	}
	// Require a due date that can be parsed as a date.
	if (!isValidDate(dueDate)) {
		return res.status(400).json({ error: 'dueDate must be a valid date string' });
	}
	// The completed field must be either true or false.
	if (typeof completed !== 'boolean') {
		return res.status(400).json({ error: 'completed must be a boolean' });
	}

	// Build the new to-do, assigning it a unique ID and trimming its description.
	const todo = {
		id: randomUUID(),
		description: description.trim(),
		dueDate,
		completed,
	};
	// Store the new to-do under its ID so it can be retrieved later.
	todos.set(todo.id, todo);
	// Respond with status 201 (created) and the new to-do.
	res.status(201).json(todo);
});

// PATCH /todos/:id: validate and apply only the supplied changes to a to-do.
app.patch('/todos/:id', (req, res) => {
	// Find the to-do before attempting to update it.
	const todo = todos.get(req.params.id);
	// Return a not-found response if the requested to-do does not exist.
	if (!todo) return res.status(404).json({ error: 'To-do not found' });

	// Use an empty object when the request does not include a body.
	const updates = req.body || {};
	// Keep the ID fixed so updates cannot move or overwrite a to-do's identity.
	if ('id' in updates) return res.status(400).json({ error: 'id cannot be changed' });
	// If a description was provided, make sure it is a non-empty string.
	if ('description' in updates && (typeof updates.description !== 'string' || !updates.description.trim())) {
		return res.status(400).json({ error: 'description must be a non-empty string' });
	}
	// If a due date was provided, make sure it is valid.
	if ('dueDate' in updates && !isValidDate(updates.dueDate)) {
		return res.status(400).json({ error: 'dueDate must be a valid date string' });
	}
	// If a completion status was provided, make sure it is a boolean.
	if ('completed' in updates && typeof updates.completed !== 'boolean') {
		return res.status(400).json({ error: 'completed must be a boolean' });
	}

	// Copy the existing to-do, apply the requested fields, and trim a new description.
	const updatedTodo = {
		...todo,
		...updates,
		...(typeof updates.description === 'string' ? { description: updates.description.trim() } : {}),
	};
	// Replace the stored version with the updated to-do.
	todos.set(todo.id, updatedTodo);
	// Return the updated to-do as JSON.
	res.json(updatedTodo);
});

// DELETE /todos/:id: remove the to-do identified by the URL parameter.
app.delete('/todos/:id', (req, res) => {
	// Return a not-found response if there is nothing to delete.
	if (!todos.has(req.params.id)) return res.status(404).json({ error: 'To-do not found' });
	// Remove the to-do from the in-memory store.
	todos.delete(req.params.id);
	// Respond with status 204 (success with no response body).
	res.status(204).end();
});

// Start the server only when this file is run directly, not when it is imported.
if (require.main === module) {
	// Use the PORT environment variable when set, or default to port 3000.
	const port = process.env.PORT || 3000;
	// Listen for requests and print a message once the server is running.
	app.listen(port, () => console.log(`To-do API listening on port ${port}`));
}

// Export the app so other files and tests can import it without starting a server.
module.exports = app;
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
