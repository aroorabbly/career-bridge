-- ============================================================
-- Smart Job Portal — Seed Data
-- Run AFTER schema.sql
-- ============================================================

USE smart_job_portal;

-- ------------------------------------------------------------
-- Admin (password: admin123)
-- bcrypt hash of "admin123" with 12 rounds
-- ------------------------------------------------------------
INSERT INTO admins (full_name, email, password) VALUES
('Placement Officer', 'admin@smartjobportal.com', '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S');

-- ------------------------------------------------------------
-- Skills (master list)
-- ------------------------------------------------------------
INSERT INTO skills (skill_name) VALUES
('JavaScript'), ('TypeScript'), ('Python'), ('Java'), ('C++'),
('React'), ('Angular'), ('Vue.js'), ('Node.js'), ('Express.js'),
('HTML'), ('CSS'), ('SQL'), ('MongoDB'), ('Git'),
('Docker'), ('AWS'), ('Spring Boot'), ('Django'), ('Flask'),
('Machine Learning'), ('Data Science'), ('REST API'), ('GraphQL'), ('Tailwind CSS'),
('PostgreSQL'), ('MySQL'), ('Redis'), ('Kubernetes'), ('CI/CD');

-- ------------------------------------------------------------
-- Students (password: student123 for all)
-- ------------------------------------------------------------
INSERT INTO students (full_name, email, password, phone, branch, graduation_year, bio) VALUES
('Aarav Sharma',   'aarav@student.com',   '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S', '9876543210', 'Computer Science',    2026, 'Passionate full-stack developer with experience in React and Node.js.'),
('Priya Patel',    'priya@student.com',   '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S', '9876543211', 'Information Technology', 2025, 'Data science enthusiast skilled in Python and machine learning.'),
('Rahul Kumar',    'rahul@student.com',   '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S', '9876543212', 'Computer Science',    2026, 'Backend developer with strong Java and Spring Boot skills.'),
('Sneha Gupta',    'sneha@student.com',   '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S', '9876543213', 'Electronics',         2027, 'Aspiring IoT developer with embedded systems experience.'),
('Vikram Singh',   'vikram@student.com',  '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S', '9876543214', 'Computer Science',    2025, 'DevOps engineer passionate about cloud infrastructure and automation.');

-- ------------------------------------------------------------
-- Student Skills
-- ------------------------------------------------------------
INSERT INTO student_skills (student_id, skill_id) VALUES
-- Aarav: JS, React, Node.js, HTML, CSS, Git
(1, 1), (1, 6), (1, 9), (1, 11), (1, 12), (1, 15),
-- Priya: Python, SQL, Machine Learning, Data Science
(2, 3), (2, 13), (2, 21), (2, 22),
-- Rahul: Java, Spring Boot, SQL, Git, REST API
(3, 4), (3, 18), (3, 13), (3, 15), (3, 23),
-- Sneha: C++, Python, HTML, CSS
(4, 5), (4, 3), (4, 11), (4, 12),
-- Vikram: Docker, AWS, Kubernetes, CI/CD, Git, Python
(5, 16), (5, 17), (5, 29), (5, 30), (5, 15), (5, 3);

-- ------------------------------------------------------------
-- Companies (password: company123 for all)
-- ------------------------------------------------------------
INSERT INTO companies (company_name, email, password, description, website, industry, location, size) VALUES
('TechCorp Solutions', 'hr@techcorp.com', '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S',
 'Leading technology company specializing in enterprise software solutions and cloud services.',
 'https://techcorp.com', 'Technology', 'Bangalore, India', '1000-5000'),

('DataMinds Analytics', 'careers@dataminds.com', '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S',
 'AI and data analytics startup transforming businesses with intelligent insights.',
 'https://dataminds.com', 'Data Analytics', 'Hyderabad, India', '50-200'),

('CloudNine Systems', 'jobs@cloudnine.com', '$2b$12$LJ3m4ys3GZvXgES9TFMzruSxxCvsYRem2PGFxBF0tlNKYmw5HCz0S',
 'Cloud infrastructure and DevOps consultancy helping companies scale globally.',
 'https://cloudnine.com', 'Cloud Computing', 'Mumbai, India', '200-500');

-- ------------------------------------------------------------
-- Jobs
-- ------------------------------------------------------------
INSERT INTO jobs (company_id, title, description, location, job_type, salary, required_skills, deadline) VALUES
(1, 'Full Stack Developer',
 'Build and maintain web applications using React and Node.js. Work with cross-functional teams to deliver high-quality software products.',
 'Bangalore, India', 'Full-Time', '₹8,00,000 - ₹12,00,000',
 '["JavaScript","React","Node.js","SQL","Git"]', '2026-08-31'),

(1, 'Frontend Developer Intern',
 'Learn and contribute to our frontend codebase. Great opportunity for students to gain real-world experience with modern web technologies.',
 'Bangalore, India', 'Internship', '₹25,000/month',
 '["JavaScript","React","HTML","CSS","Git"]', '2026-07-31'),

(2, 'Data Science Intern',
 'Work on real-world data projects using Python and machine learning. Analyze datasets and build predictive models.',
 'Hyderabad, India', 'Internship', '₹30,000/month',
 '["Python","SQL","Machine Learning","Data Science"]', '2026-07-15'),

(2, 'ML Engineer',
 'Design and deploy machine learning models at scale. Experience with deep learning frameworks and cloud platforms required.',
 'Hyderabad, India', 'Full-Time', '₹15,00,000 - ₹22,00,000',
 '["Python","Machine Learning","Docker","AWS","SQL"]', '2026-09-30'),

(3, 'DevOps Engineer',
 'Manage cloud infrastructure, CI/CD pipelines, and container orchestration. Strong Linux and networking skills required.',
 'Mumbai, India', 'Full-Time', '₹10,00,000 - ₹18,00,000',
 '["Docker","AWS","Kubernetes","CI/CD","Git","Python"]', '2026-08-15'),

(3, 'Cloud Engineer Intern',
 'Assist in managing AWS infrastructure and learn about cloud architecture. Perfect for students interested in DevOps.',
 'Remote', 'Internship', '₹20,000/month',
 '["AWS","Docker","Git","Python"]', '2026-07-30'),

(1, 'Backend Developer',
 'Design and implement RESTful APIs using Java and Spring Boot. Optimize database performance and ensure system reliability.',
 'Bangalore, India', 'Full-Time', '₹10,00,000 - ₹16,00,000',
 '["Java","Spring Boot","SQL","REST API","Git"]', '2026-09-15'),

(2, 'Python Developer',
 'Develop backend services and APIs using Python and Django/Flask. Work on data pipelines and automation tools.',
 'Hyderabad, India', 'Full-Time', '₹7,00,000 - ₹11,00,000',
 '["Python","Django","Flask","SQL","REST API","Git"]', '2026-08-30');

-- ------------------------------------------------------------
-- Applications
-- ------------------------------------------------------------
INSERT INTO applications (student_id, job_id, status) VALUES
(1, 1, 'Shortlisted'),   -- Aarav → Full Stack Developer
(1, 2, 'Selected'),       -- Aarav → Frontend Intern
(2, 3, 'Applied'),        -- Priya → Data Science Intern
(2, 4, 'Shortlisted'),   -- Priya → ML Engineer
(3, 7, 'Applied'),        -- Rahul → Backend Developer
(3, 1, 'Rejected'),       -- Rahul → Full Stack Developer
(4, 2, 'Applied'),        -- Sneha → Frontend Intern
(5, 5, 'Shortlisted'),   -- Vikram → DevOps Engineer
(5, 6, 'Selected'),       -- Vikram → Cloud Intern
(1, 8, 'Applied');        -- Aarav → Python Developer

-- ------------------------------------------------------------
-- Interviews
-- ------------------------------------------------------------
INSERT INTO interviews (application_id, interview_date, interview_time, meeting_link, notes) VALUES
(1, '2026-06-20', '10:00:00', 'https://meet.google.com/abc-defg-hij', 'Technical round - Full Stack'),
(4, '2026-06-22', '14:30:00', 'https://meet.google.com/klm-nopq-rst', 'ML concepts discussion'),
(8, '2026-06-25', '11:00:00', 'https://zoom.us/j/123456789', 'DevOps practical assessment');

-- ------------------------------------------------------------
-- Placement Stats
-- ------------------------------------------------------------
INSERT INTO placement_stats (metric_name, metric_value) VALUES
('total_placements', '45'),
('average_package', '₹8,50,000'),
('highest_package', '₹24,00,000'),
('placement_rate', '78'),
('companies_visited', '22'),
('offers_made', '58');
