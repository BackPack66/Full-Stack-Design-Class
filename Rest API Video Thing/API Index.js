const Joi = require('joi');
const express = require('express');
const app = express();

app.use(express.json());

const courses = [
    { id: 1, name: 'course1', studentCount: 24, teacher: 'Alex Morgan' },
    { id: 2, name: 'course2', studentCount: 18, teacher: 'Jordan Lee' },
    { id: 3, name: 'course3', studentCount: 30, teacher: 'Taylor Smith' },
    { id: 4, name: 'course4', studentCount: 22, teacher: 'Casey Brown' },
    { id: 5, name: 'course5', studentCount: 16, teacher: 'Riley Davis' }
];

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.get('/api/courses', (req, res) => {
    res.send([courses]);
});

app.post('/api/courses', (req, res) => {
 
    const { error } = validateCourse(req.body);
    if (error) {
        return res.status(400).send(error.details[0].message);
    }

    const course = {
        id: courses.length + 1,
        name: req.body.name,
        studentCount: req.body.studentCount,
        teacher: req.body.teacher
    };
    courses.push(course);
    res.send(course);
});

app.put('/api/courses/:id', (req, res) => {
    
    const course = courses.find(c => c.id === parseInt(req.params.id));
    if (!course) {
        return res.status(404).send('The course with the given ID was not found.');
    }
    const { error } = validateCourse(req.body);
    if (error) {
       return res.status(400).send(error.details[0].message);
    }

    course.name = req.body.name;
    if (req.body.studentCount) course.studentCount = req.body.studentCount;
    if (req.body.teacher) course.teacher = req.body.teacher;
    res.send(course);
});


app.delete('/api/courses/:id', (req, res) => {
    const course = courses.find(c => c.id === parseInt(req.params.id));
    if (!course) {
       return res.status(404).send('The course with the given ID was not found.');
    }
    const index = courses.indexOf(course);
    courses.splice(index, 1);

    res.send(course);
});



function validateCourse(course) {
    const schema = {
        name: Joi.string().min(3).required(),
        studentCount: Joi.number().integer().min(0).optional(),
        teacher: Joi.string().optional()
    };

    return Joi.validate(course, schema);
}

app.get('/api/courses/:id', (req, res) => {
    const course = courses.find(c => c.id === parseInt(req.params.id));
    if (!course) return res.status(404).send('The course with the given ID was not found.');
    res.send(course);
});

app.get('/api/posts/:year/:month', (req, res) => {
    res.send(req.params);
});


// PORT
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on port ${port}...`));
