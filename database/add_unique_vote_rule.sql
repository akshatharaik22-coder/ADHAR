-- OPTIONAL - run once in MySQL Workbench on your EXISTING database (select it first).
-- It creates no tables or columns. It only adds a rule to your existing `votes` table so that
-- MySQL itself refuses two vote rows for the same Aadhaar number (second layer of protection).

-- Step 1: this must return NO rows (otherwise some voter already has 2 votes):
SELECT aadhaar_number, COUNT(*) AS total
FROM votes
GROUP BY aadhaar_number
HAVING total > 1;

-- Step 2: only if Step 1 returned nothing:
ALTER TABLE votes ADD UNIQUE KEY uq_votes_aadhaar (aadhaar_number);
-- "Duplicate key name" means you already have this rule - nothing more to do.
