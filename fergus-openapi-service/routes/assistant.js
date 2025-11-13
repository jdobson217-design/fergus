const express = require('express');
const router = express.Router();
const { runVirtualAssistantChat } = require('../services/assistant');

router.post('/chat', async (req, res) => {
  try {
    const { messages, context } = req.body || {};
    const result = await runVirtualAssistantChat({ messages, context });
    res.json(result);
  } catch (err) {
    const status = err.status || (err.response && err.response.status) || 500;
    res.status(status).json({
      error: err.message || 'Unable to generate assistant response.'
    });
  }
});

module.exports = router;
