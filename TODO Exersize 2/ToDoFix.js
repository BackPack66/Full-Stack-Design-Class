// const Joi = require('joi');
const express = require('express');
const app = express();

app.use(express.json());

const todos = [
    { id: 1, description: 'Finish homework', dueDate: '2026-10-20', completed: false },
    { id: 2, description: 'Review class notes', dueDate: '2026-10-22', completed: false },
    { id: 3, description: 'Submit project', dueDate: '2026-10-25', completed: true }
];

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.get('/api/todos', (req, res) => {
    res.send(todos);
});

app.post('/api/todos', (req, res) => {
    // const { error } = validateTodo(req.body);
    // if (error) {
    //    return res.status(400).send(error.details[0].message);
    //}

    const todo = {
        id: todos.length ? Math.max(...todos.map(todo => todo.id)) + 1 : 1,
        description: req.body.description,
        dueDate: req.body.dueDate,
        completed: req.body.completed === undefined ? false : req.body.completed
    };
    todos.push(todo);
    res.status(201).send(todo);
});

app.put('/api/todos/:id', (req, res) => {
    const todo = todos.find(t => t.id === parseInt(req.params.id));
    if (!todo) {
        return res.status(404).send('The to-do with the given ID was not found.');
    }
    //const { error } = validateTodo(req.body);
     //if (error) {
    //     return res.status(400).send(error.details[0].message);
    // }

    todo.description = req.body.description;
    if (req.body.dueDate) todo.dueDate = req.body.dueDate;
    if (req.body.completed !== undefined) todo.completed = req.body.completed;
    res.send(todo);
});

app.delete('/api/todos/:id', (req, res) => {
    const todo = todos.find(t => t.id === parseInt(req.params.id));
    if (!todo) {
        return res.status(404).send('The to-do with the given ID was not found.');
    }
    const index = todos.indexOf(todo);
    todos.splice(index, 1);

    res.send(todo);
});

// function validateTodo(todo) {
    //const schema = Joi.object({
    //    description: Joi.string().min(3).required(),
    //    dueDate: Joi.date().iso().optional(),
      //  completed: Joi.boolean().optional()
  //  });
  //  return schema.validate(todo);
// }

app.get('/api/todos/:id', (req, res) => {
    const todo = todos.find(t => t.id === parseInt(req.params.id));
    if (!todo) return res.status(404).send('The to-do with the given ID was not found.');
    res.send(todo);
});


// PORT
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
