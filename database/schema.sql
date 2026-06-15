-- ============================================================
-- Smart Job Portal for Students — Database Schema
-- MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS smart_job_portal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_job_portal;

-- ------------------------------------------------------------
-- 1. Students
-- ------------------------------------------------------------
CREATE TABLE students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  full_name   VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  phone       VARCHAR(20)   DEFAULT NULL,
  branch      VARCHAR(100)  DEFAULT NULL,
  graduation_year INT       DEFAULT NULL,
  resume_url  VARCHAR(500)  DEFAULT NULL,
  avatar_url  VARCHAR(500)  DEFAULT NULL,
  bio         TEXT          DEFAULT NULL,
  created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_students_email (email),
  INDEX idx_students_grad_year (graduation_year)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. Companies
-- ------------------------------------------------------------
CREATE TABLE companies (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  company_name  VARCHAR(200)  NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password      VARCHAR(255)  NOT NULL,
  description   TEXT          DEFAULT NULL,
  website       VARCHAR(300)  DEFAULT NULL,
  logo_url      VARCHAR(500)  DEFAULT NULL,
  industry      VARCHAR(100)  DEFAULT NULL,
  location      VARCHAR(200)  DEFAULT NULL,
  size          VARCHAR(50)   DEFAULT NULL,
  created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_companies_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. Admins (Placement Officers)
-- ------------------------------------------------------------
CREATE TABLE admins (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. Skills (master list)
-- ------------------------------------------------------------
CREATE TABLE skills (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL UNIQUE,

  INDEX idx_skills_name (skill_name)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. Student ↔ Skill mapping
-- ------------------------------------------------------------
CREATE TABLE student_skills (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  skill_id   INT NOT NULL,

  UNIQUE KEY uq_student_skill (student_id, skill_id),

  CONSTRAINT fk_ss_student FOREIGN KEY (student_id)
    REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_ss_skill   FOREIGN KEY (skill_id)
    REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. Jobs
-- ------------------------------------------------------------
CREATE TABLE jobs (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  company_id      INT           NOT NULL,
  title           VARCHAR(200)  NOT NULL,
  description     TEXT          NOT NULL,
  location        VARCHAR(200)  DEFAULT NULL,
  job_type        ENUM('Full-Time','Part-Time','Internship','Contract') DEFAULT 'Full-Time',
  salary          VARCHAR(100)  DEFAULT NULL,
  required_skills JSON          DEFAULT NULL,
  deadline        DATE          DEFAULT NULL,
  is_active       TINYINT(1)    DEFAULT 1,
  created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id)
    REFERENCES companies(id) ON DELETE CASCADE,

  INDEX idx_jobs_company (company_id),
  INDEX idx_jobs_active  (is_active),
  INDEX idx_jobs_type    (job_type),
  INDEX idx_jobs_deadline (deadline)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 7. Applications
-- ------------------------------------------------------------
CREATE TABLE applications (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT NOT NULL,
  job_id      INT NOT NULL,
  status      ENUM('Applied','Shortlisted','Rejected','Selected') DEFAULT 'Applied',
  cover_letter TEXT DEFAULT NULL,
  applied_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE KEY uq_student_job (student_id, job_id),

  CONSTRAINT fk_app_student FOREIGN KEY (student_id)
    REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_job     FOREIGN KEY (job_id)
    REFERENCES jobs(id) ON DELETE CASCADE,

  INDEX idx_app_student (student_id),
  INDEX idx_app_job     (job_id),
  INDEX idx_app_status  (status)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 8. Interviews
-- ------------------------------------------------------------
CREATE TABLE interviews (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  application_id  INT          NOT NULL,
  interview_date  DATE         NOT NULL,
  interview_time  TIME         NOT NULL,
  meeting_link    VARCHAR(500) DEFAULT NULL,
  notes           TEXT         DEFAULT NULL,
  created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_interview_app FOREIGN KEY (application_id)
    REFERENCES applications(id) ON DELETE CASCADE,

  INDEX idx_interview_app  (application_id),
  INDEX idx_interview_date (interview_date)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 9. Saved Jobs (bookmarks)
-- ------------------------------------------------------------
CREATE TABLE saved_jobs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  INT NOT NULL,
  job_id      INT NOT NULL,
  saved_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE KEY uq_saved_job (student_id, job_id),

  CONSTRAINT fk_saved_student FOREIGN KEY (student_id)
    REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_job     FOREIGN KEY (job_id)
    REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 10. Placement Stats (key-value metrics)
-- ------------------------------------------------------------
CREATE TABLE placement_stats (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  metric_name  VARCHAR(100) NOT NULL UNIQUE,
  metric_value VARCHAR(255) NOT NULL,
  updated_at   TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
