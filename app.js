const express = require('express');
const path = require('path');
const specRouter = require('./routes/spec');

const app = express();
const PORT = process.env.PORT || 3333;

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', specRouter);

app.listen(PORT, () => {
  console.log(`PC Spec Rater が起動しました → http://localhost:${PORT}`);
});
