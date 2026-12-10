const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const ducks = [
    { id: 1, size: 'Small', color: 'Yellow' },
    { id: 2, size: 'Medium', color: 'Blue' },
    { id: 3, size: 'Large', color: 'Pink' }
];

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/api/ducks', (req, res) => {
    res.json(ducks);
});

app.get('/api/ducks/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).send('ID must be a positive integer.');
    }

    const duck = ducks.find(item => item.id === id);
    if (!duck) return res.status(404).send('Rubber duck not found.');
    res.json(duck);
});

app.post('/api/ducks', (req, res) => {
    const error = validateDuck(req.body, true);
    if (error) return res.status(400).send(error);

    const duck = {
        id: ducks.length ? Math.max(...ducks.map(item => item.id)) + 1 : 1,
        size: req.body.size.trim(),
        color: req.body.color.trim()
    };
    ducks.push(duck);
    res.status(201).json(duck);
});

app.put('/api/ducks/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).send('ID must be a positive integer.');
    }

    const duck = ducks.find(item => item.id === id);
    if (!duck) return res.status(404).send('Rubber duck not found.');

    const error = validateDuck(req.body, false);
    if (error) return res.status(400).send(error);

    if (req.body.size !== undefined) duck.size = req.body.size.trim();
    if (req.body.color !== undefined) duck.color = req.body.color.trim();
    res.json(duck);
});

app.delete('/api/ducks/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).send('ID must be a positive integer.');
    }

    const index = ducks.findIndex(item => item.id === id);
    if (index === -1) return res.status(404).send('Rubber duck not found.');
    res.json(ducks.splice(index, 1)[0]);
});

function validateDuck(duck, requireAllFields) {
    if (!duck || typeof duck !== 'object' || Array.isArray(duck)) {
        return 'Request body must be a JSON object.';
    }
    if (requireAllFields && (duck.size === undefined || duck.color === undefined)) {
        return 'Size and color are required.';
    }
    if (!requireAllFields && Object.keys(duck).length === 0) {
        return 'Provide size or color to update.';
    }
    for (const field of ['size', 'color']) {
        if (duck[field] !== undefined &&
            (typeof duck[field] !== 'string' || duck[field].trim().length === 0)) {
            return `${field} must be a non-empty string.`;
        }
    }
    return null;
}

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
