-- Phase 1: Seed Data
-- ForgeTrack Attendance & Material Tracker

-- 1. Seed Students
INSERT INTO public.students (name, usn, branch_code, email) VALUES
('Abhishek Sharma', '4SH24CS001', 'CS', 'abhishek@forge.local'),
('Divya Kulkarni', '4SH24CS002', 'AI', 'divya@forge.local'),
('Ravi Kumar', '4SH24CS003', 'CS', 'ravi@forge.local'),
('Sneha Patil', '4SH24CS004', 'IS', 'sneha@forge.local'),
('Arjun Das', '4SH24CS005', 'CS', 'arjun@forge.local'),
('Priya Singh', '4SH24CS006', 'AI', 'priya@forge.local'),
('Rahul Nair', '4SH24CS007', 'CS', 'rahul@forge.local'),
('Ananya Rao', '4SH24CS008', 'IS', 'ananya@forge.local'),
('Vikram Mehta', '4SH24CS009', 'AI', 'vikram@forge.local'),
('Kavita Joshi', '4SH24CS010', 'CS', 'kavita@forge.local'),
('Manish Gupta', '4SH24CS011', 'IS', 'manish@forge.local'),
('Siddharth V', '4SH24CS012', 'AI', 'sid@forge.local'),
('Neha Reddy', '4SH24CS013', 'CS', 'neha@forge.local'),
('Aditya Prabhu', '4SH24CS014', 'AI', 'aditya@forge.local'),
('Megha Bhat', '4SH24CS015', 'CS', 'megha@forge.local'),
('Varun Teja', '4SH24CS016', 'IS', 'varun@forge.local'),
('Shweta Hegde', '4SH24CS017', 'AI', 'shweta@forge.local'),
('Karthik S', '4SH24CS018', 'CS', 'karthik@forge.local'),
('Deepa M', '4SH24CS019', 'IS', 'deepa@forge.local'),
('Sanjay K', '4SH24CS020', 'AI', 'sanjay@forge.local'),
('Ritu Sharma', '4SH24CS021', 'CS', 'ritu@forge.local'),
('Omkar N', '4SH24CS022', 'IS', 'omkar@forge.local'),
('Ishani G', '4SH24CS023', 'AI', 'ishani@forge.local'),
('Tanmay B', '4SH24CS024', 'CS', 'tanmay@forge.local'),
('Zoya H', '4SH24CS025', 'AI', 'zoya@forge.local');

-- 2. Seed Sessions
INSERT INTO public.sessions (date, topic, month_number, duration_hours, session_type) VALUES
('2026-04-01', '8-Layer AI Application Stack', 4, 2.5, 'offline'),
('2026-04-03', 'Prompt Engineering Fundamentals', 4, 2.0, 'offline'),
('2026-04-08', 'ReAct Agent Pattern', 4, 2.0, 'online'),
('2026-04-10', 'Working with LLM APIs', 4, 2.5, 'offline'),
('2026-04-15', 'Vector Databases & Embeddings', 4, 3.0, 'offline'),
('2026-04-17', 'pgvector RAG Implementation', 4, 2.0, 'offline'),
('2026-04-22', 'Introduction to LangChain', 5, 2.0, 'online'),
('2026-04-24', 'Chain of Thought Reasoning', 5, 2.5, 'offline'),
('2026-04-29', 'Multi-Agent Orchestration', 5, 2.0, 'offline'),
('2026-05-01', 'Tiered Autonomy Patterns', 5, 2.5, 'offline'),
('2026-05-06', 'Autonomous Coding Agents', 5, 3.0, 'offline'),
('2026-05-08', 'Model Distillation Basics', 6, 2.0, 'online'),
('2026-05-13', 'Fine-tuning LLMs', 6, 2.5, 'offline'),
('2026-05-15', 'Deployment & MLOps', 6, 2.0, 'offline'),
('2026-05-20', 'Final Capstone Kickoff', 6, 1.0, 'online');

-- 3. Seed Materials
INSERT INTO public.materials (session_id, title, type, url) VALUES
(1, '8-Layer Stack Slides', 'slides', 'https://drive.google.com/file/d/1'),
(1, 'Session Recording', 'recording', 'https://youtube.com/watch?v=1'),
(3, 'ReAct Pattern Guide', 'document', 'https://docs.google.com/doc/1'),
(5, 'Vector DB Slides', 'slides', 'https://drive.google.com/file/d/2');

-- 4. Seed Attendance (Realistic 80% attendance)
-- We'll use a simple loop logic in SQL to populate some data
DO $$
DECLARE
    student_rec RECORD;
    session_rec RECORD;
BEGIN
    FOR student_rec IN SELECT id FROM public.students LOOP
        FOR session_rec IN SELECT id FROM public.sessions LOOP
            -- Randomly assign 85% attendance
            IF random() < 0.85 THEN
                INSERT INTO public.attendance (student_id, session_id, present, marked_by)
                VALUES (student_rec.id, session_rec.id, true, 'seed_script');
            ELSE
                INSERT INTO public.attendance (student_id, session_id, present, marked_by)
                VALUES (student_rec.id, session_rec.id, false, 'seed_script');
            END IF;
        END LOOP;
    END LOOP;
END $$;

-- 5. Seed Mentor/Facilitator Users (for testing)
-- Note: These need to be linked to auth.users IDs manually or via signup.
-- We can add them to public.users as placeholders.
-- ID values are just examples; in reality, these should match auth.uid()
-- INSERT INTO public.users (id, email, role, display_name) VALUES
-- ('00000000-0000-0000-0000-000000000001', 'nischay@theboringpeople.in', 'mentor', 'Nischay B K'),
-- ('00000000-0000-0000-0000-000000000002', 'varun@theboringpeople.in', 'mentor', 'Varun');
