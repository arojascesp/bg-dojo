CREATE TABLE IF NOT EXISTS membership_tiers (
  id          CHAR(36) PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  level       INT NOT NULL,
  description TEXT,
  created_at  DATETIME NOT NULL DEFAULT NOW(),
  updated_at  DATETIME NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS users (
  id                 CHAR(36) PRIMARY KEY,
  email              VARCHAR(255) UNIQUE NOT NULL,
  name               VARCHAR(255) NOT NULL,
  password_hash      VARCHAR(255) NOT NULL,
  role               ENUM('ADMIN','INSTRUCTOR','MEMBER') NOT NULL DEFAULT 'MEMBER',
  membership_tier_id CHAR(36),
  is_abstract        TINYINT(1) NOT NULL DEFAULT 0,
  status             ENUM('ACTIVE','INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  created_at         DATETIME NOT NULL DEFAULT NOW(),
  updated_at         DATETIME NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_users_membership_tier FOREIGN KEY (membership_tier_id) REFERENCES membership_tiers(id)
);
