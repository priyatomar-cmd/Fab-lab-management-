-- ==============================================================================
-- FabLab Hub: Secure Staff, Faculty & Admin Authorization System (Hardened)
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Extend public.profiles table with authorization and approval fields
ALTER TABLE IF EXISTS public.profiles 
  ADD COLUMN IF NOT EXISTS requested_role TEXT DEFAULT 'student',
  ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'approved',
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES auth.users(id);

-- Ensure safe role normalization and backfill while preserving existing Staff, Faculty & Admin accounts
UPDATE public.profiles
SET
  role = CASE
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(role, 'student'))) IN ('student', 'faculty', 'staff', 'admin')
    THEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(role, 'student')))
    ELSE 'student'
  END,
  requested_role = CASE
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(role, 'student'))) IN ('faculty', 'staff', 'admin')
      AND (requested_role IS NULL OR pg_catalog.lower(pg_catalog.trim(requested_role)) = 'student')
    THEN pg_catalog.lower(pg_catalog.trim(role))
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(requested_role, ''))) IN ('student', 'faculty', 'staff', 'admin')
    THEN pg_catalog.lower(pg_catalog.trim(requested_role))
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(role, 'student'))) IN ('student', 'faculty', 'staff', 'admin')
    THEN pg_catalog.lower(pg_catalog.trim(role))
    ELSE 'student'
  END,
  approval_status = CASE
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(role, 'student'))) IN ('faculty', 'staff', 'admin')
      AND pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(approval_status, ''))) NOT IN ('approved', 'pending', 'rejected')
    THEN 'approved'
    WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(approval_status, ''))) IN ('approved', 'pending', 'rejected')
    THEN pg_catalog.lower(pg_catalog.trim(approval_status))
    ELSE 'approved'
  END;

-- 2. Enforce valid roles and approval statuses with CHECK constraints
ALTER TABLE IF EXISTS public.profiles 
  DROP CONSTRAINT IF EXISTS profiles_role_check,
  DROP CONSTRAINT IF EXISTS profiles_approval_status_check,
  DROP CONSTRAINT IF EXISTS profiles_requested_role_check;

ALTER TABLE IF EXISTS public.profiles 
  ADD CONSTRAINT profiles_role_check 
    CHECK (role IN ('student', 'faculty', 'staff', 'admin')),
  ADD CONSTRAINT profiles_requested_role_check 
    CHECK (requested_role IN ('student', 'faculty', 'staff', 'admin')),
  ADD CONSTRAINT profiles_approval_status_check 
    CHECK (approval_status IN ('approved', 'pending', 'rejected'));

-- 3. Non-Recursive SECURITY DEFINER Helpers for RLS Policies
-- Hardened with SET search_path = '' and fully qualified names
CREATE OR REPLACE FUNCTION public.is_approved_staff_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('staff', 'admin')
      AND approval_status = 'approved'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_approved_staff_faculty_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
      AND role IN ('staff', 'admin', 'faculty')
      AND approval_status = 'approved'
  );
$$;

-- 4. Trigger: Automated Profile Provisioning on User Signup
-- Hardened with SET search_path = '' and fully qualified names.
-- Enforces that Staff and Faculty signups start as 'student' with 'pending' approval.
-- Prevents any user from requesting or receiving 'admin' role through signup or user_metadata.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_requested_role TEXT;
  v_assigned_role TEXT;
  v_approval_status TEXT;
  v_full_name TEXT;
BEGIN
  v_full_name := pg_catalog.coalesce(NEW.raw_user_meta_data->>'full_name', pg_catalog.split_part(NEW.email, '@', 1));
  v_requested_role := pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(NEW.raw_user_meta_data->>'requested_role', NEW.raw_user_meta_data->>'role', 'student')));

  -- Security Rule: Only 'student', 'faculty', and 'staff' may be requested.
  -- Even if 'admin' or anything else is supplied in user_metadata, force it to 'student'.
  IF v_requested_role NOT IN ('student', 'faculty', 'staff') THEN
    v_requested_role := 'student';
  END IF;

  -- Privilege Escalation Defense:
  -- Only 'student' is approved automatically.
  -- 'faculty' and 'staff' ALWAYS start with role = 'student' and approval_status = 'pending'.
  -- 'admin' can NEVER be requested via user self-signup or metadata.
  IF v_requested_role = 'student' THEN
    v_assigned_role := 'student';
    v_approval_status := 'approved';
  ELSE
    v_assigned_role := 'student';
    v_approval_status := 'pending';
  END IF;

  INSERT INTO public.profiles (
    id,
    full_name,
    role,
    requested_role,
    approval_status,
    department
  )
  VALUES (
    NEW.id,
    v_full_name,
    v_assigned_role,
    v_requested_role,
    v_approval_status,
    pg_catalog.coalesce(NEW.raw_user_meta_data->>'department', 'Engineering')
  )
  ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      requested_role = CASE 
        WHEN public.profiles.approval_status = 'pending' AND EXCLUDED.requested_role IN ('staff', 'faculty', 'student')
        THEN EXCLUDED.requested_role 
        ELSE public.profiles.requested_role 
      END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Row Level Security Protection: Prevent Client-Side Role & Privilege Escalation (INSERT & UPDATE)
-- Intercepts both INSERT and UPDATE on public.profiles.
-- Ensures that unprivileged client sessions cannot insert or update themselves as 'admin',
-- cannot set approval_status='approved' for elevated roles, and cannot manipulate requested_role.
CREATE OR REPLACE FUNCTION public.protect_profiles_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- If executed within an authenticated client session
  IF auth.uid() IS NOT NULL THEN
    IF TG_OP = 'INSERT' THEN
      -- Disallow inserting self with privileged role or approved status
      IF NOT EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE id = auth.uid() AND role = 'admin' AND approval_status = 'approved'
      ) THEN
        NEW.role := 'student';
        IF NEW.requested_role IS NULL OR NEW.requested_role NOT IN ('student', 'faculty', 'staff') THEN
          NEW.requested_role := 'student';
        END IF;
        IF NEW.requested_role = 'student' THEN
          NEW.approval_status := 'approved';
        ELSE
          NEW.approval_status := 'pending';
        END IF;
        NEW.approved_at := NULL;
        NEW.approved_by := NULL;
      END IF;

    ELSIF TG_OP = 'UPDATE' THEN
      -- Check if role, requested_role, approval_status, or approval tracking fields are being changed
      IF (NEW.role IS DISTINCT FROM OLD.role) 
         OR (NEW.requested_role IS DISTINCT FROM OLD.requested_role) 
         OR (NEW.approval_status IS DISTINCT FROM OLD.approval_status)
         OR (NEW.approved_at IS DISTINCT FROM OLD.approved_at)
         OR (NEW.approved_by IS DISTINCT FROM OLD.approved_by)
      THEN
        -- Only permit if caller is an already-approved administrator
        IF NOT EXISTS (
          SELECT 1 FROM public.profiles 
          WHERE id = auth.uid() AND role = 'admin' AND approval_status = 'approved'
        ) THEN
          -- Revert all protected security attributes to their previous values
          NEW.role := OLD.role;
          NEW.requested_role := OLD.requested_role;
          NEW.approval_status := OLD.approval_status;
          NEW.approved_at := OLD.approved_at;
          NEW.approved_by := OLD.approved_by;
        END IF;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profiles_privilege_escalation ON public.profiles;
CREATE TRIGGER trg_protect_profiles_privilege_escalation
BEFORE INSERT OR UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.protect_profiles_privilege_escalation();

-- 6. Booking Immutability Protection: Restrict Booking Updates (Trigger)
-- Prevents Staff and other users from changing student_id, machine_id, start_time,
-- end_time, project_purpose, created_at, or id.
-- Allows modifying 'status' only for approved Staff or Admins.
CREATE OR REPLACE FUNCTION public.protect_bookings_immutability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    -- Disallow changing immutable booking columns
    IF (NEW.id IS DISTINCT FROM OLD.id)
       OR (NEW.student_id IS DISTINCT FROM OLD.student_id)
       OR (NEW.machine_id IS DISTINCT FROM OLD.machine_id)
       OR (NEW.start_time IS DISTINCT FROM OLD.start_time)
       OR (NEW.end_time IS DISTINCT FROM OLD.end_time)
       OR (NEW.project_purpose IS DISTINCT FROM OLD.project_purpose)
       OR (NEW.created_at IS DISTINCT FROM OLD.created_at)
    THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin' AND approval_status = 'approved'
      ) THEN
        NEW.id := OLD.id;
        NEW.student_id := OLD.student_id;
        NEW.machine_id := OLD.machine_id;
        NEW.start_time := OLD.start_time;
        NEW.end_time := OLD.end_time;
        NEW.project_purpose := OLD.project_purpose;
        NEW.created_at := OLD.created_at;
      END IF;
    END IF;

    -- If status is changed, verify caller is approved staff or admin
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role IN ('staff', 'admin') AND approval_status = 'approved'
      ) THEN
        RAISE EXCEPTION 'Unauthorized: Only approved Staff or Admins can modify booking status';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_bookings_immutability ON public.bookings;
CREATE TRIGGER trg_protect_bookings_immutability
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.protect_bookings_immutability();

-- 7. Row Level Security Policies for public.profiles
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins and Staff can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- STRICT NON-RECURSIVE SELECT: Students and users only view their own profile.
-- Admin access to pending approvals and profiles happens via the secure admin RPC.
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Users can insert their own profile with safe defaults enforced by RLS and trigger
CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = id 
  AND role = 'student'
  AND (requested_role IS NULL OR requested_role IN ('student', 'faculty', 'staff'))
  AND (
    (pg_catalog.coalesce(requested_role, 'student') = 'student' AND (approval_status IS NULL OR approval_status = 'approved'))
    OR (requested_role IN ('faculty', 'staff') AND (approval_status IS NULL OR approval_status = 'pending'))
  )
);

-- Users can update non-privileged fields on their own profile (trigger guards security fields)
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- 8. Row Level Security Policies for public.bookings
ALTER TABLE IF EXISTS public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Staff and Admins can view all bookings" ON public.bookings;
DROP POLICY IF EXISTS "Staff and Admins can update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Bookings view policy" ON public.bookings;
DROP POLICY IF EXISTS "Students can insert own bookings" ON public.bookings;

-- Students view own bookings; Staff, Faculty and Admins view all bookings via non-recursive helper
CREATE POLICY "Bookings view policy"
ON public.bookings FOR SELECT
TO authenticated
USING (
  auth.uid() = student_id 
  OR public.is_approved_staff_faculty_admin()
);

-- Preserved: Students can insert their own bookings
CREATE POLICY "Students can insert own bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- Staff and Admins can update bookings (trigger restricts column modifications strictly to status)
CREATE POLICY "Staff and Admins can update bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (
  public.is_approved_staff_or_admin()
)
WITH CHECK (
  public.is_approved_staff_or_admin()
);

-- 9. Row Level Security Policies for public.material_orders
ALTER TABLE IF EXISTS public.material_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own material orders" ON public.material_orders;
DROP POLICY IF EXISTS "Staff and Admins can view all material orders" ON public.material_orders;
DROP POLICY IF EXISTS "Material orders view policy" ON public.material_orders;
DROP POLICY IF EXISTS "Students can insert own material orders" ON public.material_orders;

-- Students view own material orders; Staff and Admins view all material orders
CREATE POLICY "Material orders view policy"
ON public.material_orders FOR SELECT
TO authenticated
USING (
  auth.uid() = student_id 
  OR public.is_approved_staff_or_admin()
);

-- Preserved: Students can insert their own material orders
CREATE POLICY "Students can insert own material orders"
ON public.material_orders FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- 9b. Row Level Security Policies for public.material_order_items
ALTER TABLE IF EXISTS public.material_order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Students can view own order items" ON public.material_order_items;
DROP POLICY IF EXISTS "Material order items view policy" ON public.material_order_items;

-- Students view their own order items; Approved Staff and Admins view all order items
CREATE POLICY "Material order items view policy"
ON public.material_order_items FOR SELECT
TO authenticated
USING (
  public.is_approved_staff_or_admin()
  OR EXISTS (
    SELECT 1 FROM public.material_orders mo
    WHERE mo.id = material_order_items.order_id
      AND mo.student_id = auth.uid()
  )
);

-- 10. SECURE SERVER-SIDE RPCs (Hardened with SET search_path = '')

-- RPC A: Get caller's verified profile and active role
CREATE OR REPLACE FUNCTION public.get_my_verified_profile()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_result JSON;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Unauthenticated caller';
  END IF;

  -- Self-heal / provision profile if missing (e.g., legacy users created before trigger)
  INSERT INTO public.profiles (id, full_name, role, requested_role, approval_status)
  SELECT 
    u.id, 
    pg_catalog.coalesce(u.raw_user_meta_data->>'full_name', pg_catalog.split_part(u.email, '@', 1)),
    'student', -- ALWAYS 'student'
    CASE 
      WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(u.raw_user_meta_data->>'requested_role', u.raw_user_meta_data->>'role', 'student'))) IN ('staff', 'faculty')
      THEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(u.raw_user_meta_data->>'requested_role', u.raw_user_meta_data->>'role')))
      ELSE 'student'
    END,
    CASE 
      WHEN pg_catalog.lower(pg_catalog.trim(pg_catalog.coalesce(u.raw_user_meta_data->>'requested_role', u.raw_user_meta_data->>'role', 'student'))) IN ('staff', 'faculty') 
      THEN 'pending'
      ELSE 'approved' 
    END
  FROM auth.users u
  WHERE u.id = auth.uid()
  ON CONFLICT (id) DO NOTHING;

  SELECT pg_catalog.json_build_object(
    'id', p.id,
    'full_name', p.full_name,
    'role', p.role,
    'requested_role', p.requested_role,
    'approval_status', p.approval_status,
    'department', p.department,
    'college_id', p.college_id,
    'created_at', p.created_at
  )
  INTO v_result
  FROM public.profiles p
  WHERE p.id = auth.uid();

  RETURN v_result;
END;
$$;

-- RPC B: Admin view pending account approvals queue
CREATE OR REPLACE FUNCTION public.admin_get_pending_approvals()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_role TEXT;
  v_result JSON;
BEGIN
  -- Strict Admin Authorization Check
  SELECT role INTO v_caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND approval_status = 'approved';

  IF v_caller_role IS NULL OR v_caller_role != 'admin' THEN
    RAISE EXCEPTION 'Unauthorized: Administrator privileges required';
  END IF;

  SELECT pg_catalog.json_agg(
    pg_catalog.json_build_object(
      'id', p.id,
      'full_name', p.full_name,
      'email', u.email,
      'role', p.role,
      'requested_role', p.requested_role,
      'department', p.department,
      'college_id', p.college_id,
      'approval_status', p.approval_status,
      'created_at', p.created_at
    ) ORDER BY p.created_at DESC
  )
  INTO v_result
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  WHERE p.approval_status = 'pending' AND p.requested_role IN ('staff', 'faculty');

  RETURN pg_catalog.coalesce(v_result, '[]'::json);
END;
$$;

-- RPC C: Admin approve or reject a role request
-- Strictly allows approving ONLY 'staff' or 'faculty', NEVER 'admin'
-- Requires target user's current approval_status to be 'pending'
CREATE OR REPLACE FUNCTION public.admin_review_role_request(
  p_target_user_id UUID,
  p_action TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_role TEXT;
  v_target_requested_role TEXT;
  v_target_current_status TEXT;
  v_new_role TEXT;
  v_new_status TEXT;
  v_clean_action TEXT;
BEGIN
  -- Strict Admin Authorization Check
  SELECT role INTO v_caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND approval_status = 'approved';

  IF v_caller_role IS NULL OR v_caller_role != 'admin' THEN
    RAISE EXCEPTION 'Unauthorized: Administrator privileges required';
  END IF;

  -- Verify target user exists and fetch current status
  SELECT requested_role, approval_status 
  INTO v_target_requested_role, v_target_current_status
  FROM public.profiles
  WHERE id = p_target_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User profile not found for ID %', p_target_user_id;
  END IF;

  -- Verify that the target user's current approval_status is strictly 'pending'
  IF v_target_current_status IS DISTINCT FROM 'pending' THEN
    RAISE EXCEPTION 'Invalid review: Target user account approval_status is %, not pending', v_target_current_status;
  END IF;

  v_clean_action := pg_catalog.lower(pg_catalog.trim(p_action));

  IF v_clean_action = 'approve' THEN
    -- Security Requirement: Explicitly allow approval ONLY for 'staff' or 'faculty', NEVER 'admin'
    IF v_target_requested_role NOT IN ('staff', 'faculty') THEN
      RAISE EXCEPTION 'Privilege Violation: Only staff or faculty roles can be approved through this workflow. Requested: %', v_target_requested_role;
    END IF;

    v_new_role := v_target_requested_role;
    v_new_status := 'approved';

    UPDATE public.profiles
    SET role = v_new_role,
        approval_status = v_new_status,
        approved_at = pg_catalog.now(),
        approved_by = auth.uid()
    WHERE id = p_target_user_id;

  ELSIF v_clean_action = 'reject' THEN
    v_new_role := 'student';
    v_new_status := 'rejected';

    UPDATE public.profiles
    SET role = 'student',
        approval_status = v_new_status,
        approved_at = pg_catalog.now(),
        approved_by = auth.uid()
    WHERE id = p_target_user_id;
  ELSE
    RAISE EXCEPTION 'Invalid review action: must be approve or reject';
  END IF;

  RETURN pg_catalog.json_build_object(
    'user_id', p_target_user_id,
    'action', p_action,
    'assigned_role', v_new_role,
    'approval_status', v_new_status
  );
END;
$$;

-- RPC D: Staff/Admin approve or cancel a machine booking in Supabase
CREATE OR REPLACE FUNCTION public.staff_update_booking_status(
  p_booking_id BIGINT,
  p_new_status TEXT
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_role TEXT;
  v_valid_status TEXT;
BEGIN
  -- Verify caller is approved staff or admin
  SELECT role INTO v_caller_role
  FROM public.profiles
  WHERE id = auth.uid() AND approval_status = 'approved';

  IF v_caller_role IS NULL OR v_caller_role NOT IN ('staff', 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Only approved Staff or Admins can review bookings';
  END IF;

  v_valid_status := pg_catalog.lower(pg_catalog.trim(p_new_status));
  IF v_valid_status NOT IN ('pending', 'approved', 'cancelled', 'completed', 'rejected') THEN
    RAISE EXCEPTION 'Invalid booking status: %', p_new_status;
  END IF;

  UPDATE public.bookings
  SET status = v_valid_status
  WHERE id = p_booking_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking ID % not found', p_booking_id;
  END IF;

  RETURN pg_catalog.json_build_object(
    'booking_id', p_booking_id,
    'status', v_valid_status
  );
END;
$$;

-- 11. Execution Permissions
REVOKE EXECUTE ON FUNCTION public.is_approved_staff_or_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_staff_or_admin() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.is_approved_staff_faculty_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_approved_staff_faculty_admin() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.get_my_verified_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_verified_profile() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.admin_get_pending_approvals() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_pending_approvals() TO authenticated;

REVOKE EXECUTE ON FUNCTION public.admin_review_role_request(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_role_request(UUID, TEXT) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.staff_update_booking_status(BIGINT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.staff_update_booking_status(BIGINT, TEXT) TO authenticated;

-- ==============================================================================
-- SAFE FIRST ADMINISTRATOR BOOTSTRAP (Run separately in Supabase SQL Editor):
-- Replace 'YOUR_ADMIN_EMAIL@example.com' with an existing auth.users email.
-- Explicitly verifies the Auth user exists before promoting via UPSERT.
--
-- DO $$
-- DECLARE
--   v_admin_email TEXT := 'YOUR_ADMIN_EMAIL@example.com';
--   v_admin_id UUID;
--   v_full_name TEXT;
-- BEGIN
--   SELECT id, COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1))
--   INTO v_admin_id, v_full_name
--   FROM auth.users
--   WHERE lower(email) = lower(trim(v_admin_email))
--   LIMIT 1;
--
--   IF v_admin_id IS NULL THEN
--     RAISE EXCEPTION 'Auth user not found for email: %. Create or sign up the account first.', v_admin_email;
--   END IF;
--
--   INSERT INTO public.profiles (
--     id,
--     full_name,
--     role,
--     requested_role,
--     approval_status,
--     approved_at,
--     approved_by
--   )
--   VALUES (
--     v_admin_id,
--     v_full_name,
--     'admin',
--     'admin',
--     'approved',
--     NOW(),
--     v_admin_id
--   )
--   ON CONFLICT (id) DO UPDATE
--   SET role = 'admin',
--       requested_role = 'admin',
--       approval_status = 'approved',
--       approved_at = NOW(),
--       approved_by = v_admin_id;
-- END $$;
-- ==============================================================================
