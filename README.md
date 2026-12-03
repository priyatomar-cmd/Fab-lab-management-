# Fab-lab-management-

## FabLab Hub – Smart Fab Lab Management System

FabLab Hub is a zero-build Single Page Application (SPA) for university Fabrication Laboratory operations, powered by **HTML5 / CSS3 / Vanilla JavaScript** and **Supabase** (Authentication, PostgreSQL with Row Level Security, and PL/pgSQL `SECURITY DEFINER` RPCs).

### Key Features
- **Multi-Role Portals:** Student, Faculty, Staff, and Admin dashboards with database-verified role enforcement.
- **Approval Workflow:** Faculty and Staff signups remain `pending` until explicitly approved by an authorized Admin (`admin_review_role_request`).
- **5-Step Machine & Material Booking Wizard:** Machine selection, material selection with live INR pricing, student/project details, time slot scheduling, and atomic server-side reservation + stock deduction (`create_booking_with_material_order`).
- **Live Equipment & Inventory Controls:** Staff/Admin booking management (`staff_update_booking_status`), machine status tracking, and inventory updates.

### Project Structure
- `index.html` — Application shell, auth overlay, modals, and CDN imports (`@supabase/supabase-js@2`, `lucide@latest`).
- `styles.css` — Custom CSS design system and responsive layout.
- `app.js` — Client-side application engine, role portals, booking wizard, and Supabase integration.
- `supabase-client.js` — Supabase client initialization using the public publishable (`anon`) key.
- `supabase-material-orders.sql` — RLS policies and atomic `create_booking_with_material_order` RPC.
- `supabase-authorization.sql` — Hardened RBAC schema, anti-escalation triggers, RLS policies, and Admin/Staff RPCs.
- `TECHNOLOGY_STACK.md` — Detailed technical stack documentation.
- `images/` — Machine images used in the equipment catalog.

### Running Locally
Serve the repository folder over HTTP (do not open `index.html` directly via `file://`):

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Supabase Setup Notes
- Existing Supabase cloud database tables, auth users, and applied SQL migrations are used automatically via `supabase-client.js`.
- Never place a `service_role` key, database password, or `.env` secret inside frontend code or Git commits.
- If running on a new URL or port for password recovery emails, add it under **Supabase Dashboard -> Authentication -> URL Configuration -> Redirect URLs**.
