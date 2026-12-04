const db = require('../config/db');

// GET /api/vote/candidates   (login required)
exports.listCandidates = async (req, res) => {
  try {
    const [candidates] = await db.query('SELECT id, name, party FROM candidates ORDER BY id');
    res.json({ candidates });
  } catch (err) {
    console.error('candidates error:', err.message);
    res.status(500).json({ message: 'Could not load candidates.' });
  }
};

// POST /api/vote/cast   { candidateId }   (login required)
exports.castVote = async (req, res) => {
  const candidateId = Number(req.body.candidateId);
  const aadhaar = req.voter.aadhaar; // always taken from the verified token, never from the request body

  if (!Number.isInteger(candidateId) || candidateId <= 0) {
    return res.status(400).json({ message: 'Please select a valid candidate.' });
  }

  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();

    // FOR UPDATE locks this voter's row so two simultaneous requests cannot both vote
    const [voter] = await conn.query(
      'SELECT has_voted FROM voters WHERE aadhaar_number = ? FOR UPDATE',
      [aadhaar]
    );
    if (voter.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Voter not found.' });
    }
    if (voter[0].has_voted) {
      await conn.rollback();
      return res.status(403).json({ message: 'You have already cast your vote.' });
    }

    const [candidate] = await conn.query('SELECT id, name, party FROM candidates WHERE id = ?', [candidateId]);
    if (candidate.length === 0) {
      await conn.rollback();
      return res.status(400).json({ message: 'Selected candidate does not exist.' });
    }

    // If votes has a UNIQUE key on aadhaar_number (database/add_unique_vote_rule.sql),
    // MySQL itself refuses a second vote here (ER_DUP_ENTRY).
    await conn.query('INSERT INTO votes (aadhaar_number, candidate_id) VALUES (?, ?)', [aadhaar, candidateId]);
    await conn.query('UPDATE candidates SET vote_count = vote_count + 1 WHERE id = ?', [candidateId]);

    const [updated] = await conn.query(
      'UPDATE voters SET has_voted = 1 WHERE aadhaar_number = ? AND has_voted = 0',
      [aadhaar]
    );
    if (updated.affectedRows !== 1) throw new Error('Voter status was not updated');

    await conn.commit();
    res.json({
      message: 'Your vote has been recorded successfully.',
      candidate: { name: candidate[0].name, party: candidate[0].party },
      castAt: new Date().toISOString(),
    });
  } catch (err) {
    if (conn) {
      try { await conn.rollback(); } catch (e) { /* connection already closed */ }
    }
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(403).json({ message: 'You have already cast your vote.' });
    }
    console.error('cast error:', err.message);
    res.status(500).json({ message: 'Your vote could not be recorded. Please try again.' });
  } finally {
    if (conn) conn.release();
  }
};

// GET /api/vote/results   (public)
exports.results = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, party, vote_count FROM candidates ORDER BY vote_count DESC, id'
    );
    const totalVotes = rows.reduce((sum, r) => sum + Number(r.vote_count || 0), 0);

    const candidates = rows.map((r) => ({
      id: r.id,
      name: r.name,
      party: r.party,
      votes: Number(r.vote_count || 0),
      percentage: totalVotes ? Math.round((Number(r.vote_count || 0) / totalVotes) * 1000) / 10 : 0,
    }));

    res.json({ totalVotes, candidates, updatedAt: new Date().toISOString() });
  } catch (err) {
    console.error('results error:', err.message);
    res.status(500).json({ message: 'Could not load results.' });
  }
};
