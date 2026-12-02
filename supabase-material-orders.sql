-- ==============================================================================
-- FabLab Hub: Material Orders & Profiles RLS Policies & Hardened Booking RPC
-- Run this script in the Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Enable Row Level Security on relevant tables
ALTER TABLE IF EXISTS public.material_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.material_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.bookings ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing policies if re-running
DROP POLICY IF EXISTS "Students can insert own material orders" ON public.material_orders;
DROP POLICY IF EXISTS "Students can view own material orders" ON public.material_orders;
DROP POLICY IF EXISTS "Students can delete own material orders" ON public.material_orders;

DROP POLICY IF EXISTS "Students can insert own order items" ON public.material_order_items;
DROP POLICY IF EXISTS "Students can view own order items" ON public.material_order_items;
DROP POLICY IF EXISTS "Students can delete own order items" ON public.material_order_items;

DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

DROP POLICY IF EXISTS "Students can view own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Students can insert own bookings" ON public.bookings;

-- 3. Row Level Security Policies for public.profiles (Strict Privacy: Students can only access their own profile)
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- 4. Row Level Security Policies for public.bookings
CREATE POLICY "Students can view own bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can insert own bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

-- 5. Row Level Security Policies for public.material_orders
CREATE POLICY "Students can insert own material orders"
ON public.material_orders FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can view own material orders"
ON public.material_orders FOR SELECT
TO authenticated
USING (auth.uid() = student_id);

CREATE POLICY "Students can delete own material orders"
ON public.material_orders FOR DELETE
TO authenticated
USING (auth.uid() = student_id);

-- 6. Row Level Security Policies for public.material_order_items
CREATE POLICY "Students can insert own order items"
ON public.material_order_items FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.material_orders
    WHERE material_orders.id = material_order_items.order_id
    AND material_orders.student_id = auth.uid()
  )
);

CREATE POLICY "Students can view own order items"
ON public.material_order_items FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.material_orders
    WHERE material_orders.id = material_order_items.order_id
    AND material_orders.student_id = auth.uid()
  )
);

CREATE POLICY "Students can delete own order items"
ON public.material_order_items FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.material_orders
    WHERE material_orders.id = material_order_items.order_id
    AND material_orders.student_id = auth.uid()
  )
);

-- 7. Atomic Hardened RPC: Create Booking and Material Order in a Single Transaction
-- Drop previous versions to prevent signature mismatch or lingering insecure overloads
DROP FUNCTION IF EXISTS public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC, NUMERIC);
DROP FUNCTION IF EXISTS public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC);

CREATE OR REPLACE FUNCTION public.create_booking_with_material_order(
  p_student_id UUID,
  p_machine_id BIGINT,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ,
  p_project_purpose TEXT,
  p_booking_status TEXT,
  p_material_id BIGINT,
  p_quantity NUMERIC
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
BEGIN
  -- 1. Security Check: Reject unauthenticated users and mismatched student IDs
  IF auth.uid() IS NULL OR auth.uid() IS DISTINCT FROM p_student_id THEN
    RAISE EXCEPTION 'Unauthorized: authenticated user does not match student_id';
  END IF;

  -- 2. Profile Provisioning: Ensure student profile exists in public.profiles
  -- Satisfies foreign key constraint: bookings_student_id_fkey -> profiles(id)
  SELECT COALESCE(raw_user_meta_data->>'full_name', email, 'Student')
  INTO v_student_name
  FROM auth.users
  WHERE id = p_student_id;

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (p_student_id, COALESCE(v_student_name, 'Student'), 'student')
  ON CONFLICT (id) DO NOTHING;

  -- 3. Status Normalization: Satisfies check constraint bookings_status_check ('pending')
  IF p_booking_status IS NULL OR p_booking_status = '' OR LOWER(TRIM(p_booking_status)) = 'waiting for staff approval' THEN
    v_actual_booking_status := 'pending';
  ELSE
    v_actual_booking_status := LOWER(TRIM(p_booking_status));
  END IF;

  -- 4. Concurrency Control & Server-side Validation:
  -- Never trust browser-supplied prices. Fetch price, stock_quantity, and active status directly from public.materials.
  IF p_material_id IS NOT NULL AND p_material_id > 0 THEN
    -- Reject non-positive quantities
    IF p_quantity IS NULL OR p_quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid material quantity: quantity must be greater than 0';
    END IF;

    -- Lock the material row with FOR UPDATE before checking and deducting stock
    SELECT price, stock_quantity, active
    INTO v_unit_price, v_stock, v_active
    FROM public.materials
    WHERE id = p_material_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Material ID % not found', p_material_id;
    END IF;

    -- Reject inactive materials
    IF v_active IS NOT TRUE THEN
      RAISE EXCEPTION 'Material ID % is currently inactive and cannot be ordered', p_material_id;
    END IF;

    -- Reject insufficient stock
    IF v_stock < p_quantity THEN
      RAISE EXCEPTION 'Insufficient stock for material ID %: % available, % requested', p_material_id, v_stock, p_quantity;
    END IF;
  END IF;

  -- 5. Insert Booking into public.bookings
  INSERT INTO public.bookings (
    student_id, machine_id, start_time, end_time, project_purpose, status
  ) VALUES (
    p_student_id, p_machine_id, p_start_time, p_end_time, p_project_purpose, v_actual_booking_status
  ) RETURNING id INTO v_booking_id;

  -- 6. Insert Material Order and Order Items if material was requested
  IF p_material_id IS NOT NULL AND p_material_id > 0 THEN
    -- Calculate total_amount and unit_price using the database price ONLY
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

    -- 7. Deduct reserved stock in materials inventory
    UPDATE public.materials
    SET stock_quantity = stock_quantity - p_quantity
    WHERE id = p_material_id;
  END IF;

  RETURN json_build_object(
    'booking_id', v_booking_id,
    'order_id', v_order_id,
    'unit_price', v_unit_price,
    'total_amount', v_total_amount,
    'status', v_actual_booking_status
  );
END;
$$;

-- 8. Execution Permissions: Revoke from PUBLIC and anon, grant ONLY to authenticated
REVOKE EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_booking_with_material_order(UUID, BIGINT, TIMESTAMPTZ, TIMESTAMPTZ, TEXT, TEXT, BIGINT, NUMERIC) TO authenticated;
