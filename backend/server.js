const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const getData = () => {
    const dataPath = path.join(__dirname, 'data.json');
    const rawData = fs.readFileSync(dataPath);
    return JSON.parse(rawData);
};

app.get('/api/analytics', (req, res) => {
    const data = getData();
    res.json(data);
});

app.post('/api/coaching', (req, res) => {
    const { agentId } = req.body;
    console.log(`Coaching assigned to agent ID: ${agentId}`);
    res.json({ message: 'Coaching assigned successfully' });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
