-- ==============================================================================
-- FabLab Hub: PROPOSED Additive Migration for booking_details (JSONB)
-- ==============================================================================
-- STATUS: PROPOSAL ONLY — NOT EXECUTED & NOT YET APPROVED FOR EXECUTION.
--
-- PRE-EXECUTION REVIEW STEP:
-- Before running this script in Supabase SQL Editor, inspect your live function
-- definition in case any live-only rules were added outside the repo SQL files:
--   SELECT pg_get_functiondef('public.create_booking_with_material_order'::regproc);
--   SELECT pg_get_functiondef('public.protect_bookings_immutability'::regproc);
--
-- COMPARISON vs. EXISTING REPO FUNCTION (supabase-material-orders.sql):
--   Preserved from repo:
--     1. auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_student_id guard
--     2. Auto-provisioning of public.profiles row for student FK safety
--     3. Status normalization ('Waiting for staff approval' -> 'pending')
--     4. Material quantity > 0 check, FOR UPDATE row lock, active check, stock check
--     5. Server-side unit_price & total_amount calculation from public.materials
--     6. Single-transaction inserts (bookings, material_orders, material_order_items)
--        and atomic stock deduction
--     7. SECURITY DEFINER + SET search_path = public + REVOKE PUBLIC/anon
--   Added / Preserved Hardening:
--     8. Time window validation (p_end_time > p_start_time)
--     9. Machine existence & status = 'available' check (FOR UPDATE lock on machine row
--        to serialize concurrent bookings for the same machine)
--    10. Overlapping booking check on public.bookings (pending/approved slots)
--    11. Machine-material compatibility check against public.machine_materials
--    12. Optional p_booking_details JSONB DEFAULT '{}'::jsonb stored on public.bookings
--    13. Immutability trigger updated to also lock booking_details post-submission
-- ==============================================================================

-- 1. Additive Column on public.bookings (backward compatible with existing rows)
ALTER TABLE IF EXISTS public.bookings
  ADD COLUMN IF NOT EXISTS booking_details JSONB NOT NULL DEFAULT '{}'::jsonb;

-- 2. Update Immutability Trigger to protect booking_details alongside existing fields
CREATE OR REPLACE FUNCTION public.protect_bookings_immutability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    IF (NEW.id IS DISTINCT FROM OLD.id)
       OR (NEW.student_id IS DISTINCT FROM OLD.student_id)
       OR (NEW.machine_id IS DISTINCT FROM OLD.machine_id)
       OR (NEW.start_time IS DISTINCT FROM OLD.start_time)
       OR (NEW.end_time IS DISTINCT FROM OLD.end_time)
       OR (NEW.project_purpose IS DISTINCT FROM OLD.project_purpose)
       OR (NEW.booking_details IS DISTINCT FROM OLD.booking_details)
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
        NEW.booking_details := OLD.booking_details;
        NEW.created_at := OLD.created_at;
      END IF;
    END IF;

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

-- 3. Proposed Replacement RPC (only execute after reviewing live pg_get_functiondef output)
DROP FUNCTION IF EXISTS public.create_booking_with_material_order(
  UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC
);

CREATE OR REPLACE FUNCTION public.create_booking_with_material_order(
  p_student_id UUID,
  p_machine_id BIGINT,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ,
  p_project_purpose TEXT,
  p_booking_status TEXT,
  p_material_id BIGINT,
  p_quantity NUMERIC,
  p_booking_details JSONB DEFAULT '{}'::jsonb
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_booking_id BIGINT;
  v_order_id BIGINT;
  v_unit_price NUMERIC;
  v_stock NUMERIC;
  v_active BOOLEAN;
  v_total_amount NUMERIC;
  v_actual_booking_status TEXT;
  v_student_name TEXT;
  v_machine_status TEXT;
  v_safe_details JSONB;
BEGIN
  -- 1. Authorization Check
  IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_student_id THEN
    RAISE EXCEPTION 'Unauthorized: authenticated user does not match student_id';
  END IF;

  -- 2. Time Range Validation
  IF p_start_time IS NULL OR p_end_time IS NULL OR p_end_time <= p_start_time THEN
    RAISE EXCEPTION 'Invalid booking time window: end_time must be after start_time';
  END IF;

  -- 3. Machine Availability & Concurrency Lock (prevents race conditions on overlapping slots)
  SELECT status
  INTO v_machine_status
  FROM public.machines
  WHERE id = p_machine_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Machine ID % not found', p_machine_id;
  END IF;

  IF LOWER(TRIM(COALESCE(v_machine_status, ''))) <> 'available' THEN
    RAISE EXCEPTION 'Machine ID % is currently % and cannot be booked', p_machine_id, v_machine_status;
  END IF;

  -- 4. Overlapping Booking Check (across all students for this machine)
  IF EXISTS (
    SELECT 1
    FROM public.bookings b
    WHERE b.machine_id = p_machine_id
      AND LOWER(TRIM(COALESCE(b.status, ''))) IN ('pending', 'approved')
      AND b.start_time < p_end_time
      AND b.end_time > p_start_time
  ) THEN
    RAISE EXCEPTION 'Time slot conflict: machine ID % already has an overlapping booking', p_machine_id;
  END IF;

  -- 5. Profile Provisioning (FK safety: bookings.student_id -> profiles.id)
  SELECT COALESCE(raw_user_meta_data->>'full_name', email, 'Student')
  INTO v_student_name
  FROM auth.users
  WHERE id = p_student_id;

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (p_student_id, COALESCE(v_student_name, 'Student'), 'student')
  ON CONFLICT (id) DO NOTHING;

  -- 6. Status Normalization (restrict client-submitted status to pending)
  IF p_booking_status IS NULL OR p_booking_status = '' OR LOWER(TRIM(p_booking_status)) = 'waiting for staff approval' THEN
    v_actual_booking_status := 'pending';
  ELSE
    v_actual_booking_status := LOWER(TRIM(p_booking_status));
  END IF;

  IF v_actual_booking_status <> 'pending' THEN
    RAISE EXCEPTION 'Invalid initial booking status: %', v_actual_booking_status;
  END IF;

  -- 7. Machine-Material Compatibility, Stock Lock & Server-Side Pricing
  IF p_material_id IS NOT NULL AND p_material_id > 0 THEN
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid material quantity: quantity must be greater than 0';
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM public.machine_materials mm
      WHERE mm.machine_id = p_machine_id
        AND mm.material_id = p_material_id
    ) THEN
      RAISE EXCEPTION 'Material ID % is not compatible with machine ID %', p_material_id, p_machine_id;
    END IF;

    SELECT price, stock_quantity, active
    INTO v_unit_price, v_stock, v_active
    FROM public.materials
    WHERE id = p_material_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Material ID % not found', p_material_id;
    END IF;

    IF v_active IS NOT TRUE THEN
      RAISE EXCEPTION 'Material ID % is currently inactive and cannot be ordered', p_material_id;
    END IF;

    IF v_stock < p_quantity THEN
      RAISE EXCEPTION 'Insufficient stock for material ID %: % available, % requested', p_material_id, v_stock, p_quantity;
    END IF;
  END IF;

  -- 8. Insert Booking with structured booking_details
  v_safe_details := COALESCE(p_booking_details, '{}'::jsonb);

  INSERT INTO public.bookings (
    student_id, machine_id, start_time, end_time, project_purpose, status, booking_details
  ) VALUES (
    p_student_id, p_machine_id, p_start_time, p_end_time, p_project_purpose, v_actual_booking_status, v_safe_details
  ) RETURNING id INTO v_booking_id;

  -- 9. Insert Material Order & Line Item + Deduct Stock
  IF p_material_id IS NOT NULL AND p_material_id > 0 THEN
    v_total_amount := ROUND((p_quantity * v_unit_price)::numeric, 2);

    INSERT INTO public.material_orders (
      student_id, booking_id, total_amount, status
    ) VALUES (
      p_student_id, v_booking_id, v_total_amount, 'pending'
    ) RETURNING id INTO v_order_id;

    INSERT INTO public.material_order_items (
      order_id, material_id, quantity, unit_price
    ) VALUES (
      v_order_id, p_material_id, p_quantity, v_unit_price
    );

    UPDATE public.materials
    SET stock_quantity = stock_quantity - p_quantity
    WHERE id = p_material_id;
  END IF;

  RETURN json_build_object(
    'booking_id', v_booking_id,
    'order_id', v_order_id,
    'unit_price', v_unit_price,
    'total_amount', v_total_amount,
    'status', v_actual_booking_status,
    'booking_details', v_safe_details
  );
END;
$$;

-- 10. Execution Permissions
REVOKE EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC, JSONB) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC, JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC, JSONB) TO authenticated;
