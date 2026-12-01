CREATE DATABASE IF NOT EXISTS sports_tournament_manager;
USE sports_tournament_manager;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('USER', 'ORGANIZER') DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS teams (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  owner_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_teams_owner FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tournaments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  sport VARCHAR(100),
  format ENUM('SINGLE_ELIMINATION') NOT NULL,
  status ENUM('DRAFT','REGISTRATION_OPEN','REGISTRATION_CLOSED','BRACKET_GENERATED','IN_PROGRESS','COMPLETED','CANCELLED') DEFAULT 'DRAFT',
  max_teams INT NOT NULL,
  start_date DATE,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tournaments_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tournament_registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT NOT NULL,
  team_id INT NOT NULL,
  status ENUM('PENDING','CONFIRMED','REJECTED') DEFAULT 'CONFIRMED',
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_reg (tournament_id, team_id),
  CONSTRAINT fk_reg_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
  CONSTRAINT fk_reg_team FOREIGN KEY (team_id) REFERENCES teams(id)
);

CREATE TABLE IF NOT EXISTS matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tournament_id INT NOT NULL,
  round INT NOT NULL,
  match_number INT NOT NULL,
  team1_id INT,
  team2_id INT,
  winner_team_id INT,
  status ENUM('PENDING','IN_PROGRESS','COMPLETED','BYE') DEFAULT 'PENDING',
  next_match_id INT,
  next_match_slot TINYINT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_match_tournament FOREIGN KEY (tournament_id) REFERENCES tournaments(id),
  CONSTRAINT fk_match_team1 FOREIGN KEY (team1_id) REFERENCES teams(id),
  CONSTRAINT fk_match_team2 FOREIGN KEY (team2_id) REFERENCES teams(id),
  CONSTRAINT fk_match_winner FOREIGN KEY (winner_team_id) REFERENCES teams(id),
  CONSTRAINT fk_match_next FOREIGN KEY (next_match_id) REFERENCES matches(id)
);

CREATE TABLE IF NOT EXISTS match_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL UNIQUE,
  team1_score INT NOT NULL,
  team2_score INT NOT NULL,
  winner_team_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_result_match FOREIGN KEY (match_id) REFERENCES matches(id),
  CONSTRAINT fk_result_winner FOREIGN KEY (winner_team_id) REFERENCES teams(id)
);

CREATE TABLE IF NOT EXISTS check_ins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  match_id INT NOT NULL,
  team_id INT NOT NULL,
  checked_in_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_checkin (match_id, team_id),
  CONSTRAINT fk_checkin_match FOREIGN KEY (match_id) REFERENCES matches(id),
  CONSTRAINT fk_checkin_team FOREIGN KEY (team_id) REFERENCES teams(id)
);
