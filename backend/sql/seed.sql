USE sports_tournament_manager;

-- Password for all users is: password123
-- Hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LN1uGj9oMGi

INSERT INTO users (name, email, password_hash, role) VALUES
  ('Alice', 'alice@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LN1uGj9oMGi', 'USER'),
  ('Bob', 'bob@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LN1uGj9oMGi', 'USER'),
  ('Organizer', 'organizer@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LN1uGj9oMGi', 'ORGANIZER');

-- Teams: 2 per user
INSERT INTO teams (name, owner_id) VALUES
  ('Alice Team A', 1),
  ('Alice Team B', 1),
  ('Bob Team A', 2),
  ('Bob Team B', 2);

-- Tournaments
INSERT INTO tournaments (name, description, sport, format, status, max_teams, start_date, created_by) VALUES
  ('Spring Open', 'Open registration tournament', 'Soccer', 'SINGLE_ELIMINATION', 'REGISTRATION_OPEN', 8, '2026-10-01', 3),
  ('Summer Championship', 'Bracket already generated', 'Basketball', 'SINGLE_ELIMINATION', 'BRACKET_GENERATED', 4, '2026-10-15', 3);

-- Registrations for Summer Championship (tournament id=2)
INSERT INTO tournament_registrations (tournament_id, team_id, status) VALUES
  (2, 1, 'CONFIRMED'),
  (2, 2, 'CONFIRMED'),
  (2, 3, 'CONFIRMED'),
  (2, 4, 'CONFIRMED');

-- Bracket for Summer Championship (4 teams, no byes)
-- Round 1: match 1 (team1 vs team2), match 2 (team3 vs team4)
-- Round 2: final
INSERT INTO matches (tournament_id, round, match_number, team1_id, team2_id, status, next_match_id, next_match_slot) VALUES
  (2, 1, 1, 1, 2, 'PENDING', NULL, NULL),
  (2, 1, 2, 3, 4, 'PENDING', NULL, NULL),
  (2, 2, 1, NULL, NULL, 'PENDING', NULL, NULL);

-- Update next_match_id for round 1 matches to point to final (id=3)
UPDATE matches SET next_match_id = 3, next_match_slot = 1 WHERE tournament_id = 2 AND round = 1 AND match_number = 1;
UPDATE matches SET next_match_id = 3, next_match_slot = 2 WHERE tournament_id = 2 AND round = 1 AND match_number = 2;
