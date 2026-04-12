CREATE TABLE IF NOT EXISTS classes (
  id                    CHAR(36) PRIMARY KEY,
  title                 VARCHAR(255) NOT NULL,
  discipline_id         CHAR(36) NOT NULL,
  instructor_id         CHAR(36) NOT NULL,
  capacity              INT NOT NULL,
  min_membership_tier_id CHAR(36),
  class_type            ENUM('REGULAR','SPECIAL_EVENT','SEMINAR','WORKSHOP') NOT NULL DEFAULT 'REGULAR',
  is_active             TINYINT(1) NOT NULL DEFAULT 1,
  location              VARCHAR(255),
  notes                 TEXT,
  created_by            CHAR(36) NOT NULL,
  created_at            DATETIME NOT NULL DEFAULT NOW(),
  updated_at            DATETIME NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_classes_discipline FOREIGN KEY (discipline_id) REFERENCES disciplines(id),
  CONSTRAINT fk_classes_instructor FOREIGN KEY (instructor_id) REFERENCES users(id),
  CONSTRAINT fk_classes_membership_tier FOREIGN KEY (min_membership_tier_id) REFERENCES membership_tiers(id),
  CONSTRAINT fk_classes_creator FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS recurrence_rules (
  id            CHAR(36) PRIMARY KEY,
  class_id      CHAR(36) NOT NULL UNIQUE,
  frequency     ENUM('DAILY','WEEKLY','BIWEEKLY','MONTHLY') NOT NULL,
  days_of_week  JSON NOT NULL,
  start_time    TIME NOT NULL,
  duration_minutes INT NOT NULL,
  start_date    DATE NOT NULL,
  end_date      DATE,
  created_at    DATETIME NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_recurrence_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE
);
