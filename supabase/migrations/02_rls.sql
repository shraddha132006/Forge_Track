-- Phase 1: Row Level Security Policies
-- ForgeTrack Attendance & Material Tracker

-- Enable RLS on all tables
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.import_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- 1. Users Table Policies
CREATE POLICY "Users are viewable by everyone" ON public.users FOR SELECT USING (true);
CREATE POLICY "Users can update their own data" ON public.users FOR UPDATE USING (auth.uid() = id);

-- 2. Students Table Policies
CREATE POLICY "Mentors can manage all students" 
ON public.students FOR ALL 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'));

CREATE POLICY "Students can view their own record" 
ON public.students FOR SELECT 
USING (id = (SELECT student_id FROM public.users WHERE id = auth.uid()));

-- 3. Sessions Table Policies
CREATE POLICY "Mentors can manage all sessions" 
ON public.sessions FOR ALL 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'));

CREATE POLICY "Students can view all sessions" 
ON public.sessions FOR SELECT 
USING (true);

-- 4. Attendance Table Policies
CREATE POLICY "Mentors can manage all attendance" 
ON public.attendance FOR ALL 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'));

CREATE POLICY "Students can view their own attendance" 
ON public.attendance FOR SELECT 
USING (student_id = (SELECT student_id FROM public.users WHERE id = auth.uid()));

-- 5. Materials Table Policies
CREATE POLICY "Mentors can manage all materials" 
ON public.materials FOR ALL 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'));

CREATE POLICY "Students can view all materials" 
ON public.materials FOR SELECT 
USING (true);

-- 6. ImportLog Table Policies
CREATE POLICY "Mentors can manage all import logs" 
ON public.import_log FOR ALL 
USING (EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'mentor'));
-- Students have no access to import_log by default (no policy = no access)
