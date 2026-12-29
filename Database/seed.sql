USE course_management_db;

-- =====================================================
-- 1. USERS
-- =====================================================

INSERT INTO users
    (name, email, password, phone, designation, role, status)
VALUES
    ('Rahul Sharma', 'rahul@gmail.com', '$2b$12$exampleHash1',
     '9876543210', 'Administrator', 'Admin', 'ACTIVE'),

    ('Priya Patil', 'priya@gmail.com', '$2b$12$exampleHash2',
     '9876543211', 'Administrator', 'Admin', 'ACTIVE'),

    ('Aditya Kumar', 'aditya@gmail.com', '$2b$12$exampleHash3',
     '9876543212', 'Java Trainer', 'Staff', 'ACTIVE'),

    ('Amit Verma', 'amit@gmail.com', '$2b$12$exampleHash4',
     '9876543213', 'React Developer', 'Staff', 'ACTIVE'),

    ('Rohit Singh', 'rohit@gmail.com', '$2b$12$exampleHash5',
     '9876543214', 'Python Trainer', 'Staff', 'ACTIVE'),

    ('Sneha Joshi', 'sneha@gmail.com', '$2b$12$exampleHash6',
     '9876543215', 'Database Trainer', 'Staff', 'ACTIVE'),

    ('Karan Shah', 'karan@gmail.com', '$2b$12$exampleHash7',
     '9876543216', 'Android Developer', 'Staff', 'ACTIVE'),

    ('Neha Kulkarni', 'neha@gmail.com', '$2b$12$exampleHash8',
     '9876543217', 'Cloud Trainer', 'Staff', 'ACTIVE'),

    ('Vikas Gupta', 'vikas@gmail.com', '$2b$12$exampleHash9',
     '9876543218', 'DSA Trainer', 'Staff', 'INACTIVE'),

    ('Pooja Desai', 'pooja@gmail.com', '$2b$12$exampleHash10',
     '9876543219', 'Security Trainer', 'Staff', 'ACTIVE');


-- Update passwords for testing

UPDATE users
SET password = CASE user_id
    WHEN 1  THEN 'Rahul@123'
    WHEN 2  THEN 'Priya@123'
    WHEN 3  THEN 'Aditya@123'
    WHEN 4  THEN 'Amit@123'
    WHEN 5  THEN 'Rohit@123'
    WHEN 6  THEN 'Sneha@123'
    WHEN 7  THEN 'Karan@123'
    WHEN 8  THEN 'Neha@123'
    WHEN 9  THEN 'Vikas@123'
    WHEN 10 THEN 'Pooja@123'
END
WHERE user_id BETWEEN 1 AND 10;

SELECT * FROM users;


-- =====================================================
-- 2. COURSES
-- =====================================================

INSERT INTO courses
    (course_name, description, start_date, end_date,
     total_planned_hours, status)
VALUES
    ('MERN Stack Development',
     'Full stack development using MERN',
     '2026-01-01', '2026-04-30', 180, 'Ongoing'),

    ('Java Programming',
     'Core and Advanced Java concepts',
     '2026-01-05', '2026-03-30', 120, 'Ongoing'),

    ('Python Programming',
     'Python fundamentals and advanced concepts',
     '2026-02-01', '2026-05-30', 150, 'Upcoming'),

    ('Data Structures',
     'Learning DSA using Java',
     '2026-01-10', '2026-04-10', 100, 'Ongoing'),

    ('Android Development',
     'Mobile application development using Kotlin',
     '2026-03-01', '2026-06-30', 160, 'Upcoming'),

    ('Database Management',
     'SQL and database concepts',
     '2026-01-15', '2026-03-15', 80, 'Ongoing'),

    ('Cloud Computing',
     'AWS and cloud fundamentals',
     '2026-04-01', '2026-07-30', 120, 'Upcoming'),

    ('Web Development',
     'HTML CSS and JavaScript',
     '2025-09-01', '2025-12-30', 100, 'Completed'),

    ('Machine Learning',
     'Introduction to Machine Learning',
     '2026-02-15', '2026-06-15', 140, 'Upcoming'),

    ('Cyber Security',
     'Network and application security',
     '2026-05-01', '2026-08-30', 130, 'Upcoming');

SELECT * FROM courses;


-- =====================================================
-- 3. MODULES
-- =====================================================

INSERT INTO modules
    (course_id, module_name, description, planned_hours, status)
VALUES
    (1, 'HTML and CSS',
     'Frontend fundamentals', 20, 'completed'),

    (1, 'JavaScript',
     'JavaScript fundamentals and ES6', 30, 'completed'),

    (1, 'React JS',
     'Frontend development using React', 40, 'ongoing'),

    (1, 'Node JS',
     'Backend development using Node', 30, 'upcoming'),

    (1, 'Express JS',
     'Backend framework using Express', 30, 'upcoming'),

    (2, 'Core Java',
     'OOP and Java fundamentals', 30, 'ongoing'),

    (2, 'Advanced Java',
     'JDBC and Servlets', 35, 'upcoming'),

    (3, 'Python Basics',
     'Python programming fundamentals', 25, 'upcoming'),

    (4, 'Arrays and Strings',
     'Basic DSA concepts', 20, 'ongoing'),

    (6, 'MySQL',
     'Relational database and SQL queries', 25, 'completed');

SELECT * FROM modules;


-- =====================================================
-- 4. WEEKLY SCHEDULES
-- =====================================================

INSERT INTO weekly_schedules
    (course_id, module_id, start_date, end_date,
     working_days, sessions, created_by)
VALUES
    (
        1, 1, '2026-01-05', '2026-01-11',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "HTML Basics"
            },
            {
                "day": "Wednesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "CSS Basics"
            }
        ]',
        1
    ),

    (
        1, 2, '2026-01-12', '2026-01-18',
        '["Monday", "Tuesday", "Thursday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "JavaScript Variables"
            },
            {
                "day": "Tuesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Functions"
            }
        ]',
        1
    ),

    (
        1, 3, '2026-01-19', '2026-01-25',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "10:00",
                "end_time": "12:00",
                "topic": "React Components"
            },
            {
                "day": "Wednesday",
                "start_time": "10:00",
                "end_time": "12:00",
                "topic": "JSX"
            }
        ]',
        2
    ),

    (
        1, 4, '2026-01-26', '2026-02-01',
        '["Monday", "Tuesday", "Thursday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Node Basics"
            },
            {
                "day": "Tuesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Node Modules"
            }
        ]',
        1
    ),

    (
        1, 5, '2026-02-02', '2026-02-08',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "11:00",
                "end_time": "13:00",
                "topic": "Express Introduction"
            },
            {
                "day": "Wednesday",
                "start_time": "11:00",
                "end_time": "13:00",
                "topic": "Express Routing"
            }
        ]',
        2
    ),

    (
        2, 6, '2026-01-12', '2026-01-18',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Java Classes"
            },
            {
                "day": "Wednesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "OOP Concepts"
            }
        ]',
        1
    ),

    (
        2, 7, '2026-01-19', '2026-01-25',
        '["Monday", "Tuesday", "Thursday"]',
        '[
            {
                "day": "Monday",
                "start_time": "10:00",
                "end_time": "12:00",
                "topic": "JDBC"
            },
            {
                "day": "Tuesday",
                "start_time": "10:00",
                "end_time": "12:00",
                "topic": "Servlets"
            }
        ]',
        2
    ),

    (
        3, 8, '2026-02-02', '2026-02-08',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Python Variables"
            },
            {
                "day": "Wednesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "Python Loops"
            }
        ]',
        1
    ),

    (
        4, 9, '2026-01-12', '2026-01-18',
        '["Monday", "Tuesday", "Thursday"]',
        '[
            {
                "day": "Monday",
                "start_time": "11:00",
                "end_time": "13:00",
                "topic": "Arrays"
            },
            {
                "day": "Tuesday",
                "start_time": "11:00",
                "end_time": "13:00",
                "topic": "Strings"
            }
        ]',
        2
    ),

    (
        6, 10, '2026-01-19', '2026-01-25',
        '["Monday", "Wednesday", "Friday"]',
        '[
            {
                "day": "Monday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "MySQL Introduction"
            },
            {
                "day": "Wednesday",
                "start_time": "09:00",
                "end_time": "11:00",
                "topic": "SQL Queries"
            }
        ]',
        1
    );

SELECT * FROM weekly_schedules;


-- =====================================================
-- 5. DAILY SCHEDULES
-- =====================================================

INSERT INTO daily_schedules
    (weekly_schedule_id, course_id, module_id,
     schedule_date, start_time, end_time,
     session_type, topic, status, created_by)
VALUES
    (1, 1, 1,
     '2026-01-05', '09:00:00', '11:00:00',
     'theory', 'Introduction to HTML', 'completed', 1),

    (2, 1, 2,
     '2026-01-12', '09:00:00', '11:00:00',
     'theory', 'JavaScript Variables', 'completed', 1),

    (3, 1, 3,
     '2026-01-19', '10:00:00', '12:00:00',
     'theory', 'React Components', 'completed', 2),

    (4, 1, 4,
     '2026-01-26', '09:00:00', '11:00:00',
     'theory', 'Node JS Introduction', 'completed', 1),

    (5, 1, 5,
     '2026-02-02', '11:00:00', '13:00:00',
     'lab', 'Express JS Routing', 'completed', 2),

    (6, 2, 6,
     '2026-01-12', '09:00:00', '11:00:00',
     'theory', 'Core Java OOP Concepts', 'completed', 1),

    (7, 2, 7,
     '2026-01-19', '10:00:00', '12:00:00',
     'lab', 'JDBC Practical', 'completed', 2),

    (8, 3, 8,
     '2026-02-02', '09:00:00', '11:00:00',
     'theory', 'Python Fundamentals', 'completed', 1),

    (9, 4, 9,
     '2026-01-12', '11:00:00', '13:00:00',
     'lab', 'Array Operations', 'completed', 2),

    (10, 6, 10,
     '2026-01-19', '09:00:00', '11:00:00',
     'practical', 'MySQL Queries', 'completed', 1);

SELECT * FROM daily_schedules;


-- =====================================================
-- 6. SCHEDULE STAFF
-- =====================================================

INSERT INTO schedule_staff
    (schedule_id, staff_id)
VALUES
    (1, 4),
    (2, 3),
    (3, 4),
    (4, 4),
    (5, 4),
    (6, 3),
    (7, 3),
    (8, 5),
    (9, 9),
    (10, 6);

SELECT * FROM schedule_staff;


-- =====================================================
-- 7. TEACHING LOGS
-- =====================================================

INSERT INTO teaching_logs
    (schedule_id, staff_id, topics_covered,
     actual_start_time, actual_end_time, hours_completed,
     remarks, status, reviewed_by, rejected_reason, reviewed_at)
VALUES
    (
        1, 4,
        'HTML elements, tags and document structure',
        '09:00:00', '11:00:00', 2.00,
        'Session completed successfully',
        'approved', 1, NULL, CURRENT_TIMESTAMP
    ),

    (
        2, 3,
        'JavaScript variables and data types',
        '09:00:00', '11:00:00', 2.00,
        'Students completed exercises',
        'approved', 1, NULL, CURRENT_TIMESTAMP
    ),

    (
        3, 4,
        'React components and JSX',
        '10:00:00', '12:00:00', 2.00,
        'Practical examples demonstrated',
        'pending', NULL, NULL, NULL
    ),

    (
        4, 4,
        'Node JS modules and event loop',
        '09:00:00', '11:00:00', 2.00,
        'Session completed',
        'rejected', 2,
        'Insufficient details in teaching topics',
        CURRENT_TIMESTAMP
    ),

    (
        5, 4,
        'Express routing and middleware',
        '11:00:00', '13:00:00', 2.00,
        'Routing practical completed',
        'approved', 1, NULL, CURRENT_TIMESTAMP
    ),

    (
        6, 3,
        'Java classes and objects',
        '09:00:00', '11:00:00', 2.00,
        'OOP concepts explained',
        'approved', 2, NULL, CURRENT_TIMESTAMP
    ),

    (
        7, 3,
        'JDBC connection and database operations',
        '10:00:00', '12:00:00', 2.00,
        'Practical session conducted',
        'pending', NULL, NULL, NULL
    ),

    (
        8, 5,
        'Python variables, loops and conditions',
        '09:00:00', '11:00:00', 2.00,
        'Python fundamentals completed',
        'approved', 1, NULL, CURRENT_TIMESTAMP
    ),

    (
        9, 9,
        'Arrays and basic string operations',
        '11:00:00', '13:00:00', 2.00,
        'Coding exercises conducted',
        'rejected', 2,
        'Please provide more details about topics covered',
        CURRENT_TIMESTAMP
    ),

    (
        10, 6,
        'MySQL tables and SQL queries',
        '09:00:00', '11:00:00', 2.00,
        'SQL practical completed',
        'approved', 1, NULL, CURRENT_TIMESTAMP
    );

SELECT * FROM teaching_logs;


-- =====================================================
-- 8. JOIN QUERY - TEACHING LOG DETAILS
-- =====================================================

SELECT
    tl.log_id,
    c.course_name,
    m.module_name,
    ds.schedule_date,
    ds.topic,
    u.name AS staff_name,
    tl.hours_completed,
    tl.status AS log_status
FROM teaching_logs tl
JOIN daily_schedules ds
    ON tl.schedule_id = ds.schedule_id
JOIN courses c
    ON ds.course_id = c.course_id
JOIN modules m
    ON ds.module_id = m.module_id
JOIN users u
    ON tl.staff_id = u.user_id;