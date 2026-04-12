CREATE TABLE IF NOT EXISTS sessions (
  id                CHAR(36) PRIMARY KEY,
  class_id          CHAR(36) NOT NULL,
  instructor_id     CHAR(36) NOT NULL,
  start_time        DATETIME NOT NULL,
  end_time          DATETIME NOT NULL,
  status            ENUM('SCHEDULED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'SCHEDULED',
  current_capacity  INT NOT NULL DEFAULT 0,
  created_at        DATETIME NOT NULL DEFAULT NOW(),
  updated_at        DATETIME NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_sessions_class FOREIGN KEY (class_id) REFERENCES classes(id),
  CONSTRAINT fk_sessions_instructor FOREIGN KEY (instructor_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS enrollments (
  id            CHAR(36) PRIMARY KEY,
  user_id       CHAR(36) NOT NULL,
  session_id    CHAR(36) NOT NULL,
  status        ENUM('ENROLLED', 'CANCELLED', 'ATTENDED') NOT NULL DEFAULT 'ENROLLED',
  enrolled_at   DATETIME NOT NULL DEFAULT NOW(),
  updated_at    DATETIME NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_enrollments_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_enrollments_session FOREIGN KEY (session_id) REFERENCES sessions(id),
  UNIQUE KEY unique_user_session (user_id, session_id)
);
