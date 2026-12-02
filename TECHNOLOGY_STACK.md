# 🚀 FabLab Hub – Technology Stack & System Architecture Specification
**Smart Fab Lab Management System**

This technical documentation provides a complete, structured overview of all the **technologies**, **frameworks**, **libraries**, **database engines**, **security protocols**, and **networking tools** implemented in the **FabLab Hub** project, detailing their architectural role and operational purpose.

---

## 📌 Technology vs. Purpose Matrix

| Architectural Layer | Technology / Tool | Version / Standard | Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Structure** | **HTML5** | Semantic Standard | Defines the application layout, dialog modals, accessible form controls, and the 5-step booking wizard stepper. |
| **Frontend Styling** | **CSS3 (Custom Vanilla CSS)** | Pure CSS3 (No Frameworks) | Provides a lightweight, responsive UI with CSS Grid, Flexbox, custom design tokens, glassmorphism overlays, and status badges without heavy third-party CSS dependencies. |
| **Frontend Logic & Engine** | **JavaScript (ES6+)** | Modern Vanilla JS | Drives the Single Page Application (SPA), manages reactive in-memory state (`state` store), handles dynamic DOM manipulation, implements role-based portal rendering, and coordinates asynchronous API operations (`async/await`). |
| **Vector Icons Library** | **Lucide Icons** | SVG CDN (v0.x) | Supplies crisp, lightweight SVG icons for navigation menus, action controls, machine categories, and live status badges. |
| **Backend & BaaS** | **Supabase** | Cloud BaaS | Serves as the cloud backend layer, hosting the managed PostgreSQL database, handling authentication, and exposing auto-generated APIs and RPC endpoints. |
| **Database Engine** | **PostgreSQL** | Relational Database | Manages structured relational data including profiles, machines, materials inventory, bookings, and material purchase orders. |
| **Client Database SDK** | **Supabase JS Client SDK** | v2 (CDN) | Facilitates client-to-database communication from the browser, manages JWT authentication sessions, and triggers PostgreSQL RPCs. |
| **Database Security (RLS)** | **PostgreSQL Row Level Security** | Policy Engine | Enforces zero-trust database security. Students can strictly access only their own records, preventing cross-tenant data leakage. |
| **Transactional Logic** | **PL/pgSQL Functions (RPCs)** | `SECURITY DEFINER` | Executes atomic operations: stock deduction with row-level concurrency locking (`SELECT ... FOR UPDATE`), server-side price validation, and administrative approvals. |
| **Privilege Defense** | **PostgreSQL Triggers** | `BEFORE INSERT / UPDATE` | Blocks client-side privilege escalation (preventing self-promotion to `admin` or unapproved `staff`) and enforces booking immutability at the database level. |
| **Authentication Engine** | **Supabase Auth (GoTrue)** | JWT-Based Auth | Provides user registration, password hashing (bcrypt), token-based session management, and password recovery workflows. |
| **Local Web Server** | **Python 3 (`http.server`)** | Standard Library | Serves static web assets (HTML, CSS, JS, images) locally over HTTP on port `8080`. |
| **Public Networking** | **Cloudflare Tunnel (`cloudflared`)** | Zero-Trust Reverse Proxy | Securely exposes the local HTTP server to a public HTTPS URL (`*.trycloudflare.com`) without opening ports on routers or firewalls, enabling access from any mobile phone, tablet, or laptop. |

---

## 🏗️ System Architecture & Data Flow

```
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                           CLIENT DEVICES                                │
 │               (Smartphones, Tablets, Laptops, Desktops)                 │
 └───────────────────────────────────┬─────────────────────────────────────┘
                                     │ HTTPS
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                     CLOUDFLARE TUNNEL (cloudflared)                     │
 │              https://expo-jackie-compiled-reads.trycloudflare.com       │
 └───────────────────────────────────┬─────────────────────────────────────┘
                                     │ Localhost Proxy
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                      LOCAL STATIC SERVER (Python 3)                     │
 │                           http://localhost:8080                         │
 └───────────────────────────────────┬─────────────────────────────────────┘
                                     │ Serves HTML / CSS / JS
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                     FRONTEND SPA RUNTIME (Browser)                      │
 │   • index.html (Semantic Structure & Stepper Wizard)                    │
 │   • styles.css (Responsive Custom Tokens, Badges & Animations)          │
 │   • app.js (Single Page Engine, Reactive State Store, Stepper Logic)    │
 │   • Lucide Icons (Vector UI Icons)                                      │
 └───────────────────────────────────┬─────────────────────────────────────┘
                                     │ Supabase Client SDK v2 (JWT Auth)
                                     ▼
 ┌─────────────────────────────────────────────────────────────────────────┐
 │                 SUPABASE BACKEND & POSTGRESQL ENGINE                    │
 │                                                                         │
 │  [ Auth / GoTrue ]  -->  Password Hashing (bcrypt), JWT Sessions        │
 │                                                                         │
 │  [ PostgreSQL Relational Tables ]                                       │
 │   • public.profiles (Users, College IDs, Roles, Approval Statuses)      │
 │   • public.machines (Lab Equipment, Live Status, Specs, Pricing)        │
 │   • public.materials (Raw Material Stock, Units, Database Price)        │
 │   • public.bookings (Time Slots, Machine ID, Student ID, Status)        │
 │   • public.material_orders (Linked Material Purchase Records)           │
 │   • public.material_order_items (Order Line Items & Quantities)         │
 │                                                                         │
 │  [ Database Security & Guard Triggers ]                                │
 │   • RLS (Row Level Security): Strict Isolated Multi-Tenant Access       │
 │   • trg_protect_profiles_privilege_escalation (INSERT & UPDATE Guard)   │
 │   • trg_protect_bookings_immutability (Locks Student & Machine Info)    │
 │   • on_auth_user_created (Auto-provisions accounts on Signup)          │
 │                                                                         │
 │  [ Atomic Server-Side RPC Functions ]                                   │
 │   • create_booking_with_material_order() (Locks stock & prices)         │
 │   • get_my_verified_profile() (Server-verified identity)                │
 │   • admin_get_pending_approvals() (Queue for Staff/Faculty)             │
 │   • admin_review_role_request() (Whitelist-checked role approval)       │
 │   • staff_update_booking_status() (Review & Token generation)           │
 └─────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Frontend Technologies & Architecture

### 1.1. HTML5 (Semantic Structure)
- **Primary File:** `index.html`
- **Purpose:**
  - Establishes the structural skeleton of the user interface using accessible, semantic HTML5 tags (`<aside>`, `<header>`, `<main>`, `<nav>`, `<section>`).
  - Houses the modular overlay dialogs:
    - **Authentication Overlay:** Role-selection cards (Student, Faculty, Staff, Admin), login, registration, and password recovery.
    - **5-Step Machine Booking Wizard:** Stepper interface guiding students through machine selection, material selection, student details, time slot configuration, and checkout summary.
    - **Booking Token Pass Modal:** Renders printable verification tokens for approved lab bookings.
    - **User Profile Modal:** Dedicated interface for profile inspection and password updates.

### 1.2. CSS3 (Custom Vanilla CSS & Responsive Design)
- **Primary File:** `styles.css`
- **Purpose:**
  - **Zero Dependency Overhead:** Built without third-party frameworks (such as Bootstrap or Tailwind), ensuring minimal bundle size, fast loading speeds, and complete design control.
  - **Design Tokens (CSS Custom Properties):** Maintains unified branding and themes through reusable variables (e.g., `--primary: #2563EB`, `--secondary: #D97706`, `--bg-main: #F8FAFC`, `--border-color: #E2E8F0`).
  - **Responsive Layout Engines (Grid & Flexbox):** Powers responsive components including the 4-column role selector, statistics summary grids, and data tables across desktop, tablet, and mobile displays.
  - **Visual Status Badges:** Implements color-coded visual feedback for machine statuses (🟢 Available, 🟡 Booked, 🔵 Maintenance, 🔴 Not Working) and booking approval tags.
  - **Glassmorphism & Modals:** Uses backdrop blurs, subtle drop shadows, and CSS transitions for interactive dialogs.

### 1.3. JavaScript (Modern ES6+ SPA Architecture)
- **Primary File:** `app.js`
- **Purpose:**
  - **Single Page Application (SPA):** Enables instantaneous view transitions and state updates without requiring browser page reloads.
  - **Centralized In-Memory State (`state` store):** Maintains active user credentials, assigned roles, live bookings, notification logs, inventory records, and draft wizard inputs.
  - **Role-Based Dynamic Portal Rendering (`renderView`):**
    - `renderStudentPortal()`: Overview metrics, equipment status, active booking tracker, and booking history.
    - `renderFacultyPortal()`: Attendance tracking and clearance requests for missed bookings.
    - `renderStaffPortal()`: Master booking review, live machine availability toggles, and raw material stock inventory.
    - `renderAdminPortal()`: System statistics and approval queue for verifying incoming Staff and Faculty accounts.
  - **Booking Wizard Controller:** Enforces client-side validation, prevents scheduling conflicts, computes material costs, and dispatches server-side booking transactions.

### 1.4. Lucide Icons (SVG Vector Library)
- **Source:** Loaded via official CDN (`https://unpkg.com/lucide@latest`)
- **Purpose:** Delivers lightweight, scalable SVG icons across navigation links, action buttons, stat cards, and status tags without the overhead of heavy icon web-fonts.

---

## 2. Backend, Database & Cloud Security Infrastructure

### 2.1. Supabase (Cloud Backend-as-a-Service)
- **Purpose:**
  - Provides a scalable, managed cloud backend without the operational burden of building and maintaining custom server middleware.
  - Hosts the managed PostgreSQL database, auto-generates RESTful endpoints, and supports secure Remote Procedure Call (RPC) execution.

### 2.2. Supabase JavaScript Client SDK v2
- **Primary File:** `supabase-client.js`
- **Purpose:**
  - Establishes a secure communication bridge between the browser and Supabase using client-side initialization keys.
  - Manages session persistence, JWT validation, and password recovery token parsing.
  - Dispatches calls to backend PostgreSQL functions via `supabaseClient.rpc(...)`.

### 2.3. PostgreSQL Relational Database Engine
- **Purpose:**
  - Houses the structured relational data models supporting FabLab operations.
  - **Key Tables:**
    - `public.profiles`: Stores user UUIDs, verified roles, requested roles, departments, and approval statuses.
    - `public.machines`: Stores machine specifications, operational limits, live statuses, and pricing rates.
    - `public.materials`: Stores consumable inventory stock quantities, measurement units, active status, and database prices.
    - `public.bookings`: Stores reservation records, machine references, student UUIDs, timestamps, and booking statuses.
    - `public.material_orders`: Stores material purchase headers tied to specific bookings.
    - `public.material_order_items`: Stores granular line items, quantities, and database-locked unit prices.

### 2.4. PostgreSQL Row Level Security (RLS)
- **Primary Files:** `supabase-authorization.sql`, `supabase-material-orders.sql`
- **Purpose:**
  - **Multi-Tenant Data Isolation:** Ensures students can only view and create their own records (`USING (auth.uid() = id)` and `USING (auth.uid() = student_id)`).
  - **Zero-Trust Access Control:** Enforces permissions at the database engine level, ensuring that even direct API requests from intercepted sessions cannot bypass privacy boundaries.

### 2.5. PL/pgSQL Atomic Functions (`SECURITY DEFINER` RPCs)
- **Purpose:**
  - `public.create_booking_with_material_order`:
    - **Stock Concurrency Locking:** Executes `SELECT ... FOR UPDATE` on `public.materials` to lock inventory rows during stock checks and deductions, preventing race conditions and inventory overselling.
    - **Price Integrity Enforcement:** Completely ignores client-supplied unit prices, fetching the authoritative price directly from `public.materials` to prevent client-side price tampering.
    - **All-or-Nothing Transactionality:** Combines booking creation, material ordering, order item insertion, and stock deduction into a single atomic transaction.
  - `public.get_my_verified_profile`: Securely retrieves the caller's verified database role and approval status, bypassing client metadata.
  - `public.admin_get_pending_approvals`: Provides verified Administrators with an isolated queue of pending Staff and Faculty registration requests.
  - `public.admin_review_role_request`: Allows Administrators to approve or reject pending role requests with an explicit role whitelist (`staff` and `faculty` only; never `admin`).
  - `public.staff_update_booking_status`: Allows approved Staff and Admins to transition booking states (e.g., from `pending` to `approved` or `cancelled`).

### 2.6. PostgreSQL Database Triggers & Defense-in-Depth
- **Purpose:**
  - `trg_protect_profiles_privilege_escalation`:
    - Runs `BEFORE INSERT OR UPDATE ON public.profiles`.
    - Automatically blocks any client session attempt to insert or update `role = 'admin'` or approve elevated roles, forcing unprivileged users to default student roles.
  - `trg_protect_bookings_immutability`:
    - Runs `BEFORE UPDATE ON public.bookings`.
    - Restricts Staff updates strictly to the `status` column, ensuring `student_id`, `machine_id`, `start_time`, `end_time`, and `project_purpose` cannot be modified.
  - `on_auth_user_created`:
    - Runs `AFTER INSERT ON auth.users`.
    - Automatically provisions a corresponding record in `public.profiles` upon user registration.

---

## 3. Authentication & Role-Based Access Control (RBAC)

### 3.1. Supabase GoTrue Authentication
- **Purpose:**
  - Manages secure user registration and sign-in using industry-standard bcrypt password hashing.
  - Issues signed JSON Web Tokens (JWT) for session authentication.
  - Provides password reset and token recovery flows.

### 3.2. 4-Tier Role Architecture
1. 🎓 **Student:**
   - Permitted to browse machine specifications, reserve equipment slots, purchase materials, and view their personal booking history.
2. 🏆 **Faculty:**
   - Permitted to review attendance rosters and approve rebooking clearance requests for students who missed previous time slots.
3. 🔧 **Staff (Lab Managers & Technicians):**
   - Permitted to review master bookings, issue entry tokens, toggle live machine availability, and inspect raw material inventory.
4. 🛡️ **Administrator:**
   - Oversees overall laboratory operations, reviews pending Staff/Faculty registration requests, and manages platform authorization.

### 3.3. Two-Stage Approval Workflow
- Selecting **Staff** or **Faculty** during registration does **not** grant elevated privileges.
- New Staff/Faculty accounts are automatically provisioned with `approval_status = 'pending'` and restricted to standard Student permissions.
- Elevated dashboard access is unlocked only after an authorized Administrator approves the request via the secure approval interface.

---

## 4. Local Hosting, Development & Public Tunneling

### 4.1. Python 3 (`http.server`)
- **Purpose:**
  - Runs a lightweight, zero-configuration local HTTP web server on port `8080`.
  - Serves static assets (HTML, CSS, JavaScript, and machine photographs) directly to client connections.

### 4.2. Cloudflare Tunnel (`cloudflared`)
- **Purpose:**
  - **Zero-Trust Public Access:** Establishes a secure, outbound-only encrypted tunnel between the local Python server and the Cloudflare edge network (`*.trycloudflare.com`).
  - **Eliminates Port Forwarding:** Exposes the application to the public internet without configuring port forwarding, exposing local IP addresses, or altering router firewalls.
  - **Cross-Device Testing:** Enables seamless real-time testing across any mobile device, tablet, or external laptop worldwide.

---

## 5. File & Directory Structure

```
C:\Users\hp\.gemini\antigravity\scratch\fablab-hub\
│
├── index.html                   # Core semantic layout, form views, and modal dialogs (HTML5)
├── styles.css                   # Custom responsive styling, CSS Grid, design tokens, and badges (CSS3)
├── app.js                       # SPA runtime, reactive state store, and portal controllers (Vanilla JS)
├── supabase-client.js           # Supabase client SDK initialization and connection verification
├── supabase-material-orders.sql # Transactional material-order booking RPC & RLS policies (PL/pgSQL)
├── supabase-authorization.sql  # Staff/Faculty approval workflow, immutability triggers, and RLS (PL/pgSQL)
├── TECHNOLOGY_STACK.md          # Technical documentation & architecture specification (This File)
│
└── images\                      # High-definition lab equipment imagery
    ├── 3d_printer_machine_*.jpg
    ├── cnc_router_machine_*.jpg
    ├── laser_cutter_machine_*.jpg
    └── pcb_mill_machine_*.jpg
```

---

## 6. Execution & Deployment Reference

1. **Start Local HTTP Server:**
   ```powershell
   python -m http.server 8080
   ```
   *Local URL:* `http://localhost:8080`

2. **Start Cloudflare Public Tunnel:**
   ```powershell
   cloudflared tunnel --url http://localhost:8080
   ```
   *Live Public Tunnel URL:* `https://expo-jackie-compiled-reads.trycloudflare.com`

---

*Authored for the FabLab Hub Technical Documentation and Engineering Review.*
