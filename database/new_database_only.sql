-- !!! DO NOT RUN THIS ON YOUR EXISTING DATABASE !!!
-- Your existing database already has these tables. This file exists only so someone with a
-- brand-new EMPTY database can recreate the three tables AadhaarVoteGuard needs, plus sample data.
-- (Sample emails below are fake - replace them with an inbox you can read to receive real OTPs.)

CREATE TABLE IF NOT EXISTS voters (
  aadhaar_number VARCHAR(12)  NOT NULL PRIMARY KEY,
  email          VARCHAR(255) NOT NULL,
  has_voted      TINYINT(1)   NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS candidates (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  party      VARCHAR(100),
  vote_count INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS votes (
  aadhaar_number VARCHAR(12) NOT NULL,
  candidate_id   INT         NOT NULL,
  UNIQUE KEY uq_votes_aadhaar (aadhaar_number),
  FOREIGN KEY (aadhaar_number) REFERENCES voters(aadhaar_number),
  FOREIGN KEY (candidate_id)   REFERENCES candidates(id)
);

INSERT INTO candidates (name, party) VALUES
  ('Asha Rao', 'Unity Party'),
  ('Ravi Kumar', 'Progress Alliance'),
  ('Meera Shetty', 'Independent');

INSERT INTO voters (aadhaar_number, email) VALUES
  ('111122223333', 'voter1@example.com'),
  ('444455556666', 'voter2@example.com');
