-- Phase 1: Auth Triggers & Sync
-- ForgeTrack Attendance & Material Tracker

-- 1. Sync auth.users to public.users on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, role, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email)
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    role = COALESCE(public.users.role, EXCLUDED.role),
    display_name = COALESCE(public.users.display_name, EXCLUDED.display_name);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 2. Auto-create auth accounts for students (Optional/Conceptual)
-- Note: Creating auth.users directly from SQL is complex due to password hashing.
-- In a real scenario, this would be handled by a service-role client on the server.
-- However, we can provide a helper function to facilitate linking.

CREATE OR REPLACE FUNCTION public.link_student_to_user()
RETURNS TRIGGER AS $$
BEGIN
  -- If a student is created, we expect a corresponding user to be created later
  -- or we update an existing user if their email matches.
  UPDATE public.users 
  SET student_id = NEW.id, role = 'student'
  WHERE email = NEW.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for public.students
DROP TRIGGER IF EXISTS on_student_created ON public.students;
CREATE TRIGGER on_student_created
  AFTER INSERT ON public.students
  FOR EACH ROW EXECUTE FUNCTION public.link_student_to_user();
