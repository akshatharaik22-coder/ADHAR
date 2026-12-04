const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { listCandidates, castVote, results } = require('../controllers/voteController');

const router = express.Router();

router.get('/candidates', requireAuth, listCandidates);
router.post('/cast', requireAuth, castVote);
router.get('/results', results);

module.exports = router;
