/**
 * FabLab Hub – Smart Fab Lab Management System Application Engine
 * Updated with Simple English, Live Machine Status, Per-Gram INR Pricing,
 * Emergency Routing, Missed Slot Lockouts, and Booking Tracker Timelines.
 */

// Application State Store
const state = {
  isLoggedIn: false,
  currentRole: 'student', // 'student', 'faculty', 'staff'
  currentView: 'dashboard', // 'dashboard', 'machines', 'history', 'materials', 'repairs'
  selectedLoginRole: 'student',
  searchQuery: '',
  studentCategoryFilter: 'all',
  historyStatusFilter: 'all',
  materialsById: {},
  studentSettings: {
    requestUpdates: true,
    approvalUpdates: true,
    upcomingReminders: true
  },

  // Profile Modal State
  activeProfileTab: 'view', // 'view', 'edit', 'password'

  // User Accounts Database per Role
  user: {
    name: 'Alex Rivera',
    id: 'STU-2026-8842',
    dept: 'Mechanical Eng.',
    semester: '6th Semester',
    email: 'alex.rivera@univ.edu',
    phone: '+91 98765 43210',
    avatar: 'AR',
    isBlockedForMissed: false, // Locks student if previous booking was missed
    missedReason: ''
  },

  users: {
    student: {
      name: 'Alex Rivera',
      id: 'STU-2026-8842',
      dept: 'Mechanical & Mechatronics Eng.',
      semester: '6th Semester',
      email: 'alex.rivera@univ.edu',
      phone: '+91 98765 43210',
      avatar: 'AR',
      isBlockedForMissed: false,
      missedReason: ''
    },
    faculty: {
      name: 'Dr. Sarah Jenkins',
      id: 'FAC-2026-102',
      dept: 'Robotics & Automation Dept.',
      semester: 'Faculty Guide / HOD',
      email: 'sarah.jenkins@univ.edu',
      phone: '+91 98765 11223',
      avatar: 'SJ'
    },
    staff: {
      name: 'Marcus Vance',
      id: 'STF-2026-005',
      dept: 'Senior FabLab Manager',
      semester: 'Lab Administration',
      email: 'marcus.vance@univ.edu',
      phone: '+91 98765 99887',
      avatar: 'MV'
    }
  },

  // Live Machine Status Fleet Database
  // Statuses: 'Available' (🟢), 'Booked' (🟡), 'Next Available' (🔵), 'Waiting for Maintenance' (🟠), 'Under Repair' (🔧), 'Not Working' (🔴)
  machines: [
    {
      id: 'm1',
      name: '3D Printer Fleet (Metal X & Carbon)',
      category: 'Additive Manufacturing',
      image: 'images/3d_printer_machine_1784654982801.jpg',
      liveStatus: 'Available', // 'Available', 'Booked', 'Under Repair', 'Not Working', 'Waiting for Maintenance'
      bookedTime: null,
      bookedBy: null,
      nextAvailableTime: 'Immediate',
      expectedReadyDate: 'Ready Now',
      personResponsible: 'Rajesh Kumar',
      lastMaintenanceDate: '10 July 2026',
      totalCount: 7,
      workingCount: 5,
      notWorkingCount: 2,
      description: 'Industrial dual-extrusion continuous carbon fiber 3D printer for creating high-strength engineering parts.',
      uses: ['Functional Engineering Parts', 'Custom Tooling & Jigs', 'Lightweight Structures'],
      allowedMaterials: ['Onyx Carbon Fiber', 'Engineering PLA Ultra', 'High-Temp Tough PETG', 'ABS Filament'],
      restrictedMaterials: ['Flexible TPU (Requires special extruder)', 'Unapproved Third-party Filaments'],
      safetyInstructions: 'Keep build chamber glass closed during printing. Wear heat-resistant gloves when removing build plate.',
      materials: [
        { name: 'PLA Filament', size: '1 Gram', unit: 'Per Gram', price: 2.50 },
        { name: 'ABS Filament', size: '1 Gram', unit: 'Per Gram', price: 3.20 },
        { name: 'PETG Filament', size: '1 Gram', unit: 'Per Gram', price: 2.80 },
        { name: 'Onyx Carbon Fiber Spool', size: '1 Gram', unit: 'Per Gram', price: 7.50 }
      ]
    },
    {
      id: 'm2',
      name: 'Laser Cutter Pro X500',
      category: 'Laser Cutting',
      image: 'images/laser_cutter_machine_1784654965198.jpg',
      liveStatus: 'Booked',
      bookedTime: '2:00 PM – 4:00 PM',
      bookedBy: 'Maya Lin (Robotics)',
      nextAvailableTime: '4:30 PM Today',
      expectedReadyDate: 'Available Today',
      personResponsible: 'Vikram Singh',
      lastMaintenanceDate: '25 June 2026',
      totalCount: 4,
      workingCount: 3,
      notWorkingCount: 1,
      description: 'High-precision 150W CO2 laser cutter and engraver suitable for acrylic, wood, leather, and fabric.',
      uses: ['Precision Vector Cutting', 'Surface Engraving', 'Prototyping Enclosures', 'Architectural Models'],
      allowedMaterials: ['Acrylic Sheet (up to 10mm)', 'MDF / Plywood (up to 8mm)', 'Leather', 'Cardboard'],
      restrictedMaterials: ['PVC / Vinyl (Toxic chlorine gas risk)', 'Polycarbonate', 'Glass', 'Thick Metals'],
      safetyInstructions: 'Mandatory safety goggles required. Ensure fume exhaust is running before starting beam.',
      materials: [
        { name: 'Acrylic Sheet (3mm Clear)', size: '600x400mm Sheet', unit: 'Sheet', price: 650 },
        { name: 'MDF Board (4mm Standard)', size: '600x400mm Sheet', unit: 'Sheet', price: 350 },
        { name: 'Birch Plywood (3mm Grade A)', size: '600x400mm Sheet', unit: 'Sheet', price: 480 }
      ]
    },
    {
      id: 'm3',
      name: 'CNC Router Heavy Mill 5000',
      category: 'Subtractive Milling',
      image: 'images/cnc_router_machine_1784654995725.jpg',
      liveStatus: 'Available',
      bookedTime: null,
      bookedBy: null,
      nextAvailableTime: 'Immediate',
      expectedReadyDate: 'Ready Now',
      personResponsible: 'Suresh Nair',
      lastMaintenanceDate: '02 July 2026',
      totalCount: 3,
      workingCount: 3,
      notWorkingCount: 0,
      description: 'Heavy-duty 5-axis CNC Router machine for high-speed precision milling of aluminum alloys and hardwoods.',
      uses: ['3D Surface Contouring', 'Aluminum Prototypes', 'Hardwood Carving', 'Chassis Fabrication'],
      allowedMaterials: ['Aluminum 6061-T6', 'Brass', 'Hardwood (Oak/Walnut)', 'Machinable Wax'],
      restrictedMaterials: ['Steel (Requires coolant mist)', 'Carbon Fiber Sheets (Dry dust hazard)'],
      safetyInstructions: 'Eye protection and ear plugs mandatory. Keep hands clear of spindle during rotation.',
      materials: [
        { name: 'Aluminum 6061 Block', size: '200x150x25mm Block', unit: 'Block', price: 1850 },
        { name: 'Hardwood Block (Oak)', size: '300x200x50mm Block', unit: 'Block', price: 950 }
      ]
    },
    {
      id: 'm4',
      name: 'Vinyl Cutter CraftPro 24',
      category: 'Cutters & Plotters',
      image: 'images/laser_cutter_machine_1784654965198.jpg',
      liveStatus: 'Under Repair',
      bookedTime: null,
      bookedBy: null,
      nextAvailableTime: '26 July 2026',
      expectedReadyDate: 'Expected Ready: 26 July',
      personResponsible: 'Amit Patel',
      lastMaintenanceDate: '15 July 2026',
      totalCount: 2,
      workingCount: 1,
      notWorkingCount: 1,
      description: 'Precision contour vinyl roll cutter for sticker decals, PCB masking templates, and flexible stencils.',
      uses: ['Decal Cutting', 'Solder Mask Stencils', 'Flexible Circuit Cutouts'],
      allowedMaterials: ['Adhesive Vinyl Roll', 'Heat Transfer Vinyl', 'Paper Masking Tape'],
      restrictedMaterials: ['Rigid Plastics', 'Metals', 'Thick Cardboard'],
      safetyInstructions: 'Keep loose clothing away from feed rollers during operation.',
      materials: [
        { name: 'Adhesive Vinyl Roll (Glossy)', size: '1 Meter', unit: 'Meter', price: 280 }
      ]
    },
    {
      id: 'm5',
      name: 'PCB Precision Milling Station',
      category: 'Electronics Prototyping',
      image: 'images/pcb_mill_machine_1784655011692.jpg',
      liveStatus: 'Not Working',
      bookedTime: null,
      bookedBy: null,
      nextAvailableTime: 'Unavailable',
      expectedReadyDate: 'Pending Spindle Part',
      personResponsible: 'Priya Sharma',
      lastMaintenanceDate: '18 June 2026',
      totalCount: 2,
      workingCount: 0,
      notWorkingCount: 2,
      description: 'Subtractive high-RPM PCB milling station for chemical-free double-sided printed circuit board fabrication.',
      uses: ['Double-Sided PCB Isolation Routing', 'Solder Mask Milling', 'Through-hole Drilling'],
      allowedMaterials: ['FR-4 Copper Clad Laminate', 'FR-1 Paper Phenolic'],
      restrictedMaterials: ['Aluminum', 'Glass Substrates'],
      safetyInstructions: 'Use vacuum hood to collect fiberglass dust. Wear protective safety glasses.',
      materials: [
        { name: 'FR-4 Double Sided Copper Board', size: '160x100mm Board', unit: 'Board', price: 220 }
      ]
    }
  ],

  // Materials Available Stock Database
  inventory: [
    { id: 'inv1', name: 'PLA Filament', category: '3D Printing', available: 12000, unit: 'Grams', minQty: 5000, maxQty: 20000, status: 'In Stock', badge: '🟢 In Stock', costPerUnit: 2.50 },
    { id: 'inv2', name: 'ABS Filament', category: '3D Printing', available: 8000, unit: 'Grams', minQty: 5000, maxQty: 25000, status: 'In Stock', badge: '🟢 In Stock', costPerUnit: 3.20 },
    { id: 'inv3', name: 'PETG Filament', category: '3D Printing', available: 6500, unit: 'Grams', minQty: 3000, maxQty: 15000, status: 'In Stock', badge: '🟢 In Stock', costPerUnit: 2.80 },
    { id: 'inv4', name: 'Acrylic Sheet (3mm Clear)', category: 'Laser Cutting', available: 18, unit: 'Sheets', minQty: 10, maxQty: 40, status: 'Low Stock', badge: '🟡 Low Stock', costPerUnit: 650 },
    { id: 'inv5', name: 'MDF Board (4mm Standard)', category: 'Woodworking', available: 45, unit: 'Sheets', minQty: 20, maxQty: 60, status: 'In Stock', badge: '🟢 In Stock', costPerUnit: 350 },
    { id: 'inv6', name: 'Adhesive Vinyl Roll', category: 'Plotting', available: 2, unit: 'Meters', minQty: 5, maxQty: 15, status: 'Reorder Required', badge: '🔴 Reorder Required', costPerUnit: 280 },
    { id: 'inv7', name: 'Aluminum 6061 Block', category: 'CNC Milling', available: 15, unit: 'Blocks', minQty: 8, maxQty: 30, status: 'In Stock', badge: '🟢 In Stock', costPerUnit: 1850 }
  ],

  // Master Bookings Database
  // Tracker step indices:
  // 1: Booking Submitted
  // 2: Waiting for Staff Approval
  // 3: Approved by Staff
  // 4: Create Token / Token Created
  // 5: Entered Fab Lab
  // 6: Completed
  // Or special states: 'Cancelled', 'Missed Time Slot', 'Waiting for Faculty Approval', 'Faculty Approved', 'Faculty Rejected'
  bookings: [],

  // Faculty Attendance & Staff Attendance Log
  attendance: {
    faculty: [
      { name: 'Dr. Sarah Jenkins', dept: 'Robotics & Automation', status: 'Present', checkInTime: '08:45 AM' },
      { name: 'Prof. Robert Vance', dept: 'Mechanical Eng.', status: 'Present', checkInTime: '09:10 AM' },
      { name: 'Dr. Elena Rostova', dept: 'Electrical Eng.', status: 'On Leave', checkInTime: '-' }
    ],
    staff: [
      { name: 'Marcus Vance', role: 'Senior Lab Manager', status: 'Present', checkInTime: '08:30 AM' },
      { name: 'Rajesh Kumar', role: '3D Printing Tech', status: 'Present', checkInTime: '08:40 AM' },
      { name: 'Vikram Singh', role: 'Laser Lab Tech', status: 'Present', checkInTime: '08:50 AM' },
      { name: 'Amit Patel', role: 'CNC / Plotter Tech', status: 'Present', checkInTime: '09:00 AM' }
    ]
  },

  notifications: [],

  // Booking Wizard Temporary Draft State
  wizard: {
    currentStep: 1,
    machineId: null,
    materialId: null,
    material: null,
    materialPrice: 0,
    materialUnit: 'gram',
    materialStock: 0,
    quantity: 100, // Default quantity
    studentName: 'Alex Rivera',
    enrollmentNo: 'STU-2026-8842',
    dept: 'Mechanical Eng.',
    semester: '6th Semester',
    email: 'alex.rivera@univ.edu',
    phone: '+91 98765 43210',
    facultyGuide: 'Dr. Sarah Jenkins',
    projectTitle: '',
    date: '2026-07-24',
    timeSlot: null,
    isEmergency: false // Checkbox option
  }
};

// Helper: Format INR Currency (₹)
function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount);
}

// Helper: Escape HTML to safely render user-supplied text
function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Helper: Format Date in local YYYY-MM-DD
function formatLocalDateYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Helper: Resolve ordered material name from materialsById or machine catalog
function resolveOrderedMaterialName(machine, orderItem) {
  if (orderItem && orderItem.material_id !== undefined && orderItem.material_id !== null) {
    const byId = state.materialsById && state.materialsById[String(orderItem.material_id)];
    if (byId && byId.name) return byId.name;
    if (machine && Array.isArray(machine.materials)) {
      const mMat = machine.materials.find(x => String(x.id) === String(orderItem.material_id));
      if (mMat && mMat.name) return mMat.name;
    }
  }
  return (machine && machine.materials && machine.materials[0]) ? machine.materials[0].name : 'Standard Material';
}

// Mobile Sidebar Drawer Toggle
function toggleMobileSidebar(forceOpen) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (!sidebar) return;
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !sidebar.classList.contains('open');
  sidebar.classList.toggle('open', shouldOpen);
  if (backdrop) backdrop.classList.toggle('active', shouldOpen);
}

function handleSidebarUserClick() {
  if (state.currentRole === 'student') {
    setView('profile');
  } else {
    openProfileModal();
  }
}

function loadStudentSettings() {
  document.body.classList.remove('student-compact');
  if (!state.user?.uuid) return;
  try {
    const raw = localStorage.getItem(`fablab_student_settings_${state.user.uuid}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      const legacyDefault = parsed.bookingAlerts !== undefined ? Boolean(parsed.bookingAlerts) : true;
      state.studentSettings = {
        requestUpdates: parsed.requestUpdates !== undefined ? Boolean(parsed.requestUpdates) : legacyDefault,
        approvalUpdates: parsed.approvalUpdates !== undefined ? Boolean(parsed.approvalUpdates) : legacyDefault,
        upcomingReminders: parsed.upcomingReminders !== undefined ? Boolean(parsed.upcomingReminders) : legacyDefault
      };
    } else {
      state.studentSettings = {
        requestUpdates: true,
        approvalUpdates: true,
        upcomingReminders: true
      };
    }
  } catch (e) {
    state.studentSettings = {
      requestUpdates: true,
      approvalUpdates: true,
      upcomingReminders: true
    };
  }
}


// ==============================================================================
// Supabase Integration: Fetch Machines & Materials from Database
// ==============================================================================
async function fetchSupabaseMachinesAndMaterials() {
  if (typeof window.supabaseClient === 'undefined' || !window.supabaseClient) {
    console.info('ℹ️ [FabLab Hub] Supabase client not initialized yet. Using local state.');
    return;
  }

  try {
    console.log('🔄 [FabLab Hub] Querying Supabase machines, materials & relations...');
    const [machinesRes, materialsRes, mmRes] = await Promise.all([
      window.supabaseClient.from('machines').select('*'),
      window.supabaseClient.from('materials').select('*'),
      window.supabaseClient.from('machine_materials').select('*')
    ]);

    if (machinesRes.error) {
      console.warn('⚠️ [FabLab Hub] Could not read machines from Supabase:', machinesRes.error.message);
      return;
    }

    if (!machinesRes.data || machinesRes.data.length === 0) {
      console.info(
        'ℹ️ [FabLab Hub] Supabase returned 0 machine rows.\n' +
        'This indicates Row Level Security (RLS) is active without an anon SELECT policy.\n' +
        'Preserving local machine data until read access policy is applied.'
      );
      return;
    }

    // Index materials by ID
    const materialsById = {};
    if (materialsRes.data && materialsRes.data.length > 0) {
      materialsRes.data.forEach(mat => {
        materialsById[String(mat.id)] = mat;
      });
    }
    state.materialsById = materialsById;

    // Index machine_materials relations
    const materialsByMachineId = {};
    if (mmRes.data && mmRes.data.length > 0) {
      mmRes.data.forEach(rel => {
        const mId = String(rel.machine_id);
        if (!materialsByMachineId[mId]) {
          materialsByMachineId[mId] = [];
        }
        const mat = materialsById[String(rel.material_id)];
        if (mat) {
          materialsByMachineId[mId].push({
            id: mat.id,
            name: mat.name,
            unit: mat.unit || 'Unit',
            size: mat.unit || 'Standard',
            price: Number(mat.price) || 0,
            stock_quantity: mat.stock_quantity !== undefined ? Number(mat.stock_quantity) : 0,
            active: mat.active !== undefined ? Boolean(mat.active) : true
          });
        }
      });
    }

    // Merge Supabase database rows with presentation metadata fallbacks
    const fallbackFleet = state.machines || [];
    const merged = machinesRes.data.map((dbM, index) => {
      const fallback = fallbackFleet.find(f => 
        String(f.id) === String(dbM.id) || 
        f.name.toLowerCase().trim() === (dbM.name || '').toLowerCase().trim()
      ) || fallbackFleet[index] || {};

      const relatedMaterials = materialsByMachineId[String(dbM.id)] || fallback.materials || [];

      // Map database allowed statuses: 'available', 'maintenance', 'inactive'
      const rawStatus = (dbM.status || fallback.liveStatus || 'available').trim();
      let liveStatus = 'Available';
      const s = rawStatus.toLowerCase();
      if (s === 'available') {
        liveStatus = 'Available';
      } else if (s === 'maintenance' || s === 'under repair' || s === 'waiting for maintenance') {
        liveStatus = 'Under Repair';
      } else if (s === 'inactive' || s === 'not working') {
        liveStatus = 'Not Working';
      } else if (s === 'booked') {
        liveStatus = 'Booked';
      }

      return {
        id: dbM.id,
        name: dbM.name || fallback.name,
        category: fallback.category || 'Equipment',
        image: fallback.image || 'images/laser_cutter_machine_1784654965198.jpg',
        status: rawStatus,
        liveStatus: liveStatus,
        bookedTime: fallback.bookedTime || null,
        bookedBy: fallback.bookedBy || null,
        nextAvailableTime: fallback.nextAvailableTime || (liveStatus === 'Available' ? 'Immediate' : 'Unavailable'),
        expectedReadyDate: fallback.expectedReadyDate || 'Ready Now',
        personResponsible: fallback.personResponsible || 'Lab Tech',
        lastMaintenanceDate: fallback.lastMaintenanceDate || 'Recently calibrated',
        totalCount: fallback.totalCount || 1,
        workingCount: liveStatus === 'Available' ? (fallback.workingCount || 1) : 0,
        notWorkingCount: liveStatus !== 'Available' ? 1 : 0,
        description: dbM.description || fallback.description || '',
        uses: fallback.uses || ['Prototyping & Fabrication'],
        allowedMaterials: fallback.allowedMaterials || (relatedMaterials.map(m => m.name)),
        restrictedMaterials: fallback.restrictedMaterials || ['Unapproved Third-party Materials'],
        safetyInstructions: fallback.safetyInstructions || 'Follow all Fab Lab safety protocols.',
        materials: relatedMaterials.length > 0 ? relatedMaterials : fallback.materials
      };
    });

    state.machines = merged;
    console.log(`✅ [FabLab Hub] Successfully loaded ${merged.length} machines from Supabase.`);

    // If active view is machines or student dashboard, re-render view
    if (state.isLoggedIn) {
      renderView();
    }
  } catch (err) {
    console.error('❌ [FabLab Hub] Error fetching Supabase data:', err.message);
  }
}

// ==============================================================================
// Authentication State & UI Mode
// Supported modes: 'login', 'signup', 'forgot', 'reset'
// ==============================================================================
let authMode = 'login';

function setAuthMode(mode) {
  authMode = mode;
  hideAuthAlert();

  const title = document.getElementById('auth-title');
  const subtitle = document.getElementById('auth-subtitle');
  const nameGroup = document.getElementById('signup-name-group');
  const nameInput = document.getElementById('signup-name');
  const emailGroup = document.getElementById('login-email-group');
  const emailInput = document.getElementById('login-email');
  const emailLabel = document.getElementById('login-email-label');
  const passwordGroup = document.getElementById('login-password-group');
  const passwordInput = document.getElementById('login-password');
  const forgotContainer = document.getElementById('forgot-password-link-container');
  const resetPasswordGroup = document.getElementById('reset-password-group');
  const newPasswordInput = document.getElementById('reset-new-password');
  const confirmPasswordInput = document.getElementById('reset-confirm-password');
  const roleGroup = document.getElementById('role-selection-group');
  const submitText = document.getElementById('auth-submit-text');
  const submitIcon = document.getElementById('auth-submit-icon');
  const toggleContainer = document.getElementById('auth-toggle-container');
  const togglePrompt = document.getElementById('auth-toggle-prompt');
  const toggleLink = document.getElementById('auth-toggle-link');

  if (mode === 'signup') {
    if (title) title.innerText = 'Create FabLab Account';
    if (subtitle) subtitle.innerText = 'Register for FabLab Hub Access';
    if (nameGroup) nameGroup.style.display = 'block';
    if (nameInput) nameInput.required = true;
    if (emailGroup) emailGroup.style.display = 'block';
    if (emailInput) {
      emailInput.required = true;
      emailInput.placeholder = 'you@univ.edu';
    }
    if (emailLabel) emailLabel.innerText = 'Email Address';
    if (passwordGroup) passwordGroup.style.display = 'block';
    if (passwordInput) passwordInput.required = true;
    if (forgotContainer) forgotContainer.style.display = 'none';
    if (resetPasswordGroup) resetPasswordGroup.style.display = 'none';
    if (newPasswordInput) newPasswordInput.required = false;
    if (confirmPasswordInput) confirmPasswordInput.required = false;
    if (roleGroup) roleGroup.style.display = 'block';
    updateRoleApprovalHint();
    if (submitText) submitText.innerText = 'Sign Up';
    if (submitIcon) submitIcon.setAttribute('data-lucide', 'user-plus');
    if (toggleContainer) toggleContainer.style.display = 'block';
    if (togglePrompt) togglePrompt.innerText = 'Already have an account?';
    if (toggleLink) {
      toggleLink.innerText = 'Log In';
      toggleLink.onclick = () => setAuthMode('login');
    }
  } else if (mode === 'forgot') {
    if (title) title.innerText = 'Reset Password';
    if (subtitle) subtitle.innerText = 'Enter your registered email to receive a password reset link';
    if (nameGroup) nameGroup.style.display = 'none';
    if (nameInput) nameInput.required = false;
    if (emailGroup) emailGroup.style.display = 'block';
    if (emailInput) {
      emailInput.required = true;
      emailInput.placeholder = 'Enter registered email address';
    }
    if (emailLabel) emailLabel.innerText = 'Registered Email Address';
    if (passwordGroup) passwordGroup.style.display = 'none';
    if (passwordInput) passwordInput.required = false;
    if (forgotContainer) forgotContainer.style.display = 'none';
    if (resetPasswordGroup) resetPasswordGroup.style.display = 'none';
    if (newPasswordInput) newPasswordInput.required = false;
    if (confirmPasswordInput) confirmPasswordInput.required = false;
    if (roleGroup) roleGroup.style.display = 'none';
    updateRoleApprovalHint();
    if (submitText) submitText.innerText = 'Send Reset Link';
    if (submitIcon) submitIcon.setAttribute('data-lucide', 'mail');
    if (toggleContainer) toggleContainer.style.display = 'block';
    if (togglePrompt) togglePrompt.innerText = 'Remember your password?';
    if (toggleLink) {
      toggleLink.innerText = 'Log In';
      toggleLink.onclick = () => setAuthMode('login');
    }
  } else if (mode === 'reset') {
    if (title) title.innerText = 'Set New Password';
    if (subtitle) subtitle.innerText = 'Enter and confirm your new password below';
    if (nameGroup) nameGroup.style.display = 'none';
    if (nameInput) nameInput.required = false;
    if (emailGroup) emailGroup.style.display = 'none';
    if (emailInput) emailInput.required = false;
    if (passwordGroup) passwordGroup.style.display = 'none';
    if (passwordInput) passwordInput.required = false;
    if (forgotContainer) forgotContainer.style.display = 'none';
    if (resetPasswordGroup) resetPasswordGroup.style.display = 'block';
    if (newPasswordInput) {
      newPasswordInput.required = true;
      newPasswordInput.value = '';
    }
    if (confirmPasswordInput) {
      confirmPasswordInput.required = true;
      confirmPasswordInput.value = '';
    }
    if (roleGroup) roleGroup.style.display = 'none';
    updateRoleApprovalHint();
    if (submitText) submitText.innerText = 'Update Password';
    if (submitIcon) submitIcon.setAttribute('data-lucide', 'key');
    if (toggleContainer) toggleContainer.style.display = 'block';
    if (togglePrompt) togglePrompt.innerText = 'Back to';
    if (toggleLink) {
      toggleLink.innerText = 'Log In';
      toggleLink.onclick = () => setAuthMode('login');
    }
  } else {
    // Default 'login'
    authMode = 'login';
    if (title) title.innerText = 'FabLab Hub';
    if (subtitle) subtitle.innerText = 'Smart Fab Lab Management System';
    if (nameGroup) nameGroup.style.display = 'none';
    if (nameInput) nameInput.required = false;
    if (emailGroup) emailGroup.style.display = 'block';
    if (emailInput) {
      emailInput.required = true;
      emailInput.placeholder = 'you@univ.edu';
    }
    if (emailLabel) emailLabel.innerText = 'Email Address';
    if (passwordGroup) passwordGroup.style.display = 'block';
    if (passwordInput) passwordInput.required = true;
    if (forgotContainer) forgotContainer.style.display = 'block';
    if (resetPasswordGroup) resetPasswordGroup.style.display = 'none';
    if (newPasswordInput) newPasswordInput.required = false;
    if (confirmPasswordInput) confirmPasswordInput.required = false;
    if (roleGroup) roleGroup.style.display = 'block';
    updateRoleApprovalHint();
    if (submitText) submitText.innerText = 'Login';
    if (submitIcon) submitIcon.setAttribute('data-lucide', 'log-in');
    if (toggleContainer) toggleContainer.style.display = 'block';
    if (togglePrompt) togglePrompt.innerText = "Don't have an account?";
    if (toggleLink) {
      toggleLink.innerText = 'Sign Up';
      toggleLink.onclick = () => setAuthMode('signup');
    }
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

function toggleAuthMode() {
  if (authMode === 'login') {
    setAuthMode('signup');
  } else {
    setAuthMode('login');
  }
}

function openForgotPasswordMode() {
  setAuthMode('forgot');
}

function openPasswordResetMode() {
  state.isLoggedIn = false;
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.style.display = 'flex';
  setAuthMode('reset');
}

// Expose navigation helpers on window
window.setAuthMode = setAuthMode;
window.toggleAuthMode = toggleAuthMode;
window.openForgotPasswordMode = openForgotPasswordMode;
window.openPasswordResetMode = openPasswordResetMode;

function showAuthAlert(message, type = 'error') {
  const alertBox = document.getElementById('auth-alert');
  if (!alertBox) return;

  alertBox.style.display = 'block';
  if (type === 'error') {
    alertBox.style.background = '#FEE2E2';
    alertBox.style.color = '#991B1B';
    alertBox.style.border = '1px solid #EF4444';
  } else if (type === 'success') {
    alertBox.style.background = '#D1FAE5';
    alertBox.style.color = '#065F46';
    alertBox.style.border = '1px solid #10B981';
  } else {
    alertBox.style.background = '#EFF6FF';
    alertBox.style.color = '#1E40AF';
    alertBox.style.border = '1px solid #3B82F6';
  }
  alertBox.innerText = message;
}
window.showAuthAlert = showAuthAlert;

function hideAuthAlert() {
  const alertBox = document.getElementById('auth-alert');
  if (alertBox) {
    alertBox.style.display = 'none';
    alertBox.innerText = '';
  }
}

function updateRoleApprovalHint() {
  const hint = document.getElementById('role-approval-hint');
  const hintText = document.getElementById('role-approval-hint-text');
  if (!hint) return;

  if (authMode === 'signup') {
    const role = state.selectedLoginRole;
    if (role === 'staff' || role === 'faculty') {
      hint.style.display = 'block';
      if (hintText) {
        hintText.innerText = `${role.toUpperCase()} signups require Administrator approval before elevated access is granted. Your account will start with Student privileges until approved.`;
      }
    } else if (role === 'admin') {
      hint.style.display = 'block';
      if (hintText) {
        hintText.innerText = 'Administrator accounts cannot be self-registered. Please sign up as Staff or Faculty for administrative review.';
      }
    } else {
      hint.style.display = 'none';
    }
  } else {
    hint.style.display = 'none';
  }
}

// Single Role selector on Login/Signup Form
function selectLoginRole(role) {
  state.selectedLoginRole = role;
  document.querySelectorAll('.role-radio-card').forEach(card => card.classList.remove('selected'));
  const card = document.getElementById(`role-card-${role}`);
  if (card) card.classList.add('selected');
  updateRoleApprovalHint();
  hideAuthAlert();
}

// Apply authenticated user with server-verified role and approval status
async function applyAuthenticatedUser(authUser) {
  state.isLoggedIn = true;

  // 1. Fetch verified profile from Supabase using server-side RPC get_my_verified_profile
  let profile = null;
  if (window.supabaseClient && authUser?.id) {
    try {
      const { data, error } = await window.supabaseClient.rpc('get_my_verified_profile');
      if (!error && data) {
        profile = data;
        console.log('🛡️ [FabLab Hub] Verified server-side profile loaded:', profile);
      } else {
        console.warn('⚠️ [FabLab Hub] get_my_verified_profile error or empty:', error?.message);
        // Fallback: direct select from public.profiles
        const { data: directProfile } = await window.supabaseClient
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single();
        if (directProfile) profile = directProfile;
      }
    } catch (e) {
      console.warn('⚠️ [FabLab Hub] Exception checking verified profile:', e);
    }
  }

  // Determine active role strictly from database profile (never from client metadata alone!)
  const dbRole = profile?.role || 'student';
  const requestedRole = profile?.requested_role || authUser.user_metadata?.requested_role || 'student';
  const approvalStatus = profile?.approval_status || 'approved';

  // Security enforcement:
  // Non-student roles ('staff', 'faculty', 'admin') MUST have approval_status === 'approved' in database
  let activeRole = 'student';
  if (approvalStatus === 'approved') {
    if (dbRole === 'admin' || dbRole === 'staff' || dbRole === 'faculty') {
      activeRole = dbRole;
    } else {
      activeRole = 'student';
    }
  } else {
    // If pending or rejected, active role stays student!
    activeRole = 'student';
  }

  state.currentRole = activeRole;
  state.currentView = 'dashboard';
  state.searchQuery = '';
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) searchInput.value = '';

  document.body.setAttribute('data-role', activeRole);

  const userMeta = authUser.user_metadata || {};
  const studentName = profile?.full_name || userMeta.full_name || authUser.email.split('@')[0];
  const initials = studentName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

  state.user = {
    uuid: authUser.id,
    id: profile?.college_id || authUser.id,
    collegeId: profile?.college_id || userMeta.college_id || '',
    email: authUser.email,
    name: studentName,
    role: activeRole,
    requestedRole: requestedRole,
    approvalStatus: approvalStatus,
    dept: profile?.department || userMeta.department || (activeRole === 'faculty' ? 'Robotics & Automation Dept.' : (activeRole === 'staff' ? 'Lab Technical Staff' : (activeRole === 'admin' ? 'System Administration' : 'Engineering'))),
    course: userMeta.course || '',
    semester: userMeta.semester || (activeRole === 'student' ? 'Active Member' : 'Lab Staff'),
    phone: userMeta.phone || '',
    avatarUrl: userMeta.avatar_url || '',
    avatar: initials,
    isBlockedForMissed: false,
    missedReason: ''
  };

  if (activeRole === 'student') {
    loadStudentSettings();
  } else {
    document.body.classList.remove('student-compact');
  }

  // Sync wizard state so all subsequent booking draft steps use actual UUID
  state.wizard.studentName = state.user.name;
  state.wizard.enrollmentNo = state.user.collegeId || state.user.uuid;
  state.wizard.studentId = state.user.uuid;
  state.wizard.email = state.user.email;
  state.wizard.dept = state.user.dept;

  // Reset bookings and notifications for this authenticated session
  state.bookings = [];
  state.notifications = [];
  updateNotificationBadge();

  // Hide login screen overlay
  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.style.display = 'none';

  // Update Navbar & Sidebar UI Elements
  const navName = document.getElementById('nav-user-name');
  const displayName = document.getElementById('user-display-name');
  const displayRole = document.getElementById('user-display-role');
  const avatarInitials = document.getElementById('user-avatar-initials');
  const sidebarSubtitle = document.getElementById('sidebar-subtitle');

  if (navName) navName.innerText = state.user.name;
  if (displayName) displayName.innerText = state.user.name;
  if (sidebarSubtitle) {
    if (activeRole === 'student') {
      sidebarSubtitle.innerText = '';
      sidebarSubtitle.style.display = 'none';
    } else {
      sidebarSubtitle.style.display = '';
      sidebarSubtitle.innerText = activeRole === 'staff'
        ? 'Industrial Control Panel'
        : (activeRole === 'faculty' ? 'Academic Oversight' : 'Smart Management Portal');
    }
  }
  
  let roleBadgeLabel = activeRole.charAt(0).toUpperCase() + activeRole.slice(1);
  if (approvalStatus === 'pending') {
    roleBadgeLabel += ` (Pending ${requestedRole.charAt(0).toUpperCase() + requestedRole.slice(1)})`;
  } else if (approvalStatus === 'rejected') {
    roleBadgeLabel += ' (Declined)';
  }
  if (displayRole) displayRole.innerText = roleBadgeLabel;
  if (avatarInitials) avatarInitials.innerText = state.user.avatar;

  // Notify user if role is pending
  if (approvalStatus === 'pending') {
    showToast(`Notice: Your ${requestedRole.toUpperCase()} account request is pending Admin approval. Signed in with Student access.`, 'info');
  }

  renderSidebar();
  renderView();

  // Fetch role-specific data (ensure machines & materials resolve first)
  await fetchSupabaseMachinesAndMaterials();
  if (activeRole === 'student') {
    fetchSupabaseStudentBookings();
  } else if (activeRole === 'staff') {
    fetchSupabaseMasterBookings();
  } else if (activeRole === 'faculty') {
    fetchSupabaseMasterBookings();
  } else if (activeRole === 'admin') {
    fetchSupabaseMasterBookings();
    fetchAdminPendingApprovals();
  }
}

// Backwards-compatible alias
const applyAuthenticatedStudent = applyAuthenticatedUser;

// Decode JWT payload safely to inspect Supabase amr claims (e.g., recovery vs password)
function decodeJwtPayload(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch (_) {
    return null;
  }
}

// Detect password recovery across early URL capture, active URL hash/query, listener flag, and JWT amr claim
function isRecoverySession(session) {
  if (window.__fablabRecoveryDetected === true) {
    return true;
  }

  const hash = window.location.hash || '';
  const search = window.location.search || '';
  if (hash.includes('type=recovery') || search.includes('type=recovery')) {
    return true;
  }

  const payload = decodeJwtPayload(session?.access_token);
  if (payload && Array.isArray(payload.amr)) {
    return payload.amr.some(entry => entry && entry.method === 'recovery');
  }

  return false;
}

// Setup Supabase Auth State Change Listener (Detect PASSWORD_RECOVERY event)
function setupSupabaseAuthListeners() {
  if (!window.supabaseClient) return;

  try {
    window.supabaseClient.auth.onAuthStateChange(async (event) => {
      console.log('🔄 [FabLab Hub] Auth state changed:', event);

      if (event === 'PASSWORD_RECOVERY') {
        console.log('🔑 [FabLab Hub] PASSWORD_RECOVERY event received.');
        window.__fablabRecoveryDetected = true;
        openPasswordResetMode();
        showAuthAlert('Password recovery session verified. Please enter and confirm your new password below.', 'info');
      } else if (event === 'SIGNED_OUT') {
        window.__fablabRecoveryDetected = false;
      }
    });
  } catch (err) {
    console.warn('[FabLab Hub] Could not bind onAuthStateChange listener:', err);
  }
}

// Check and restore existing session on page load using getSession()
async function checkExistingAuthSession() {
  if (!window.supabaseClient) {
    document.getElementById('login-overlay').style.display = 'flex';
    return;
  }

  // If recovery was already captured before createClient() or in current URL, open reset mode immediately
  if (isRecoverySession(null)) {
    console.log('🔑 [FabLab Hub] Recovery URL/event detected on page load.');
    window.__fablabRecoveryDetected = true;
    openPasswordResetMode();
    showAuthAlert('Please enter and confirm your new password below.', 'info');
    // Allow Supabase client to finish exchanging/restoring the recovery session in background
    try {
      await window.supabaseClient.auth.getSession();
    } catch (_) {}
    return;
  }

  try {
    const { data, error } = await window.supabaseClient.auth.getSession();
    if (error) {
      console.warn('[FabLab Hub] Session lookup error:', error.message);
      document.getElementById('login-overlay').style.display = 'flex';
      return;
    }

    // Check session/JWT claims (handles PKCE ?code=... recovery and stripped hashes) BEFORE routing to dashboard
    if (data?.session && isRecoverySession(data.session)) {
      console.log('🔑 [FabLab Hub] Recovery session verified from session/JWT.');
      window.__fablabRecoveryDetected = true;
      openPasswordResetMode();
      showAuthAlert('Password recovery session verified. Please enter and confirm your new password below.', 'info');
      return;
    }

    if (data?.session?.user) {
      console.log('🔑 [FabLab Hub] Active Supabase session verified for:', data.session.user.email);
      await applyAuthenticatedUser(data.session.user);
    } else {
      console.log('[FabLab Hub] No active session found. Showing login overlay.');
      document.getElementById('login-overlay').style.display = 'flex';
    }
  } catch (err) {
    console.warn('[FabLab Hub] Error checking auth session:', err);
    document.getElementById('login-overlay').style.display = 'flex';
  }
}

// Initial setup on window load
window.addEventListener('DOMContentLoaded', async () => {
  if (window.lucide) {
    lucide.createIcons();
  }
  // Setup listener for PASSWORD_RECOVERY and auth transitions
  setupSupabaseAuthListeners();
  // Check active session or recovery URL
  await checkExistingAuthSession();
  // Fetch equipment catalog
  fetchSupabaseMachinesAndMaterials();
});

// Handle Login / Sign Up / Forgot Password / Reset Password Submission
async function handleLoginSubmit(e) {
  e.preventDefault();
  hideAuthAlert();

  if (!window.supabaseClient) {
    showAuthAlert('Supabase client is not initialized. Please check connection.', 'error');
    return;
  }

  // 1. FORGOT PASSWORD MODE (Requirements 2, 3, 4)
  if (authMode === 'forgot') {
    const emailInput = document.getElementById('login-email');
    const email = emailInput ? emailInput.value.trim() : '';

    if (!email) {
      showAuthAlert('Please enter your registered email address.', 'error');
      return;
    }

    // Configure redirect URL explicitly for http://localhost:8080 (Requirement 4)
    showAuthAlert('Sending password reset email...', 'info');

    try {
      const { data, error } = await window.supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
      });

      if (error) {
        console.warn('[FabLab Hub] resetPasswordForEmail error:', error.message);
        showAuthAlert(error.message, 'error');
        return;
      }

      showAuthAlert('Password reset email sent! Please check your inbox for the link.', 'success');
      showToast('Reset email sent to ' + email, 'info');
    } catch (err) {
      console.error('[FabLab Hub] resetPasswordForEmail exception:', err);
      showAuthAlert(err.message || 'An unexpected error occurred while sending reset email.', 'error');
    }
    return;
  }

  // 2. RESET PASSWORD MODE (Requirements 5, 6, 7)
  if (authMode === 'reset') {
    const newPasswordInput = document.getElementById('reset-new-password');
    const confirmPasswordInput = document.getElementById('reset-confirm-password');
    const newPassword = newPasswordInput ? newPasswordInput.value : '';
    const confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : '';

    if (!newPassword || newPassword.length < 6) {
      showAuthAlert('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      showAuthAlert('Passwords do not match. Please re-enter.', 'error');
      return;
    }

    showAuthAlert('Updating your password...', 'info');

    try {
      const { data, error } = await window.supabaseClient.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.warn('[FabLab Hub] updateUser password error:', error.message);
        showAuthAlert(error.message, 'error');
        return;
      }

      if (newPasswordInput) newPasswordInput.value = '';
      if (confirmPasswordInput) confirmPasswordInput.value = '';

      // Clear recovery flag and clean recovery token/code from URL
      window.__fablabRecoveryDetected = false;
      state.isLoggedIn = false;
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      // Sign out the temporary recovery session ONLY after password update succeeded
      try {
        await window.supabaseClient.auth.signOut();
      } catch (signOutErr) {
        console.warn('[FabLab Hub] Post-reset signOut warning:', signOutErr);
      }

      // Return to normal login screen and display clear confirmation
      setAuthMode('login');
      showAuthAlert('Password updated successfully! Please log in with your new password.', 'success');
      showToast('Password updated successfully! You can now log in.');
    } catch (err) {
      console.error('[FabLab Hub] updateUser password exception:', err);
      showAuthAlert(err.message || 'An unexpected error occurred while updating password.', 'error');
    }
    return;
  }

  // 3. SIGN-UP MODE
  if (authMode === 'signup') {
    const nameInput = document.getElementById('signup-name');
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const fullName = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const password = passwordInput ? passwordInput.value : '';
    const requestedRole = state.selectedLoginRole || 'student';

    if (!fullName) {
      showAuthAlert('Please enter your full name.', 'error');
      return;
    }
    if (!email) {
      showAuthAlert('Please enter a valid email address.', 'error');
      return;
    }
    if (!password || password.length < 6) {
      showAuthAlert('Password must be at least 6 characters long.', 'error');
      return;
    }

    if (requestedRole === 'admin') {
      showAuthAlert('Administrator accounts cannot be self-registered. Please sign up as Staff or Faculty for administrative review.', 'error');
      return;
    }

    const isElevatedRequest = requestedRole === 'staff' || requestedRole === 'faculty';
    const progressMsg = isElevatedRequest 
      ? `Submitting ${requestedRole.toUpperCase()} account application...`
      : 'Creating your student account...';
    showAuthAlert(progressMsg, 'info');

    try {
      const { data, error } = await window.supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            full_name: fullName,
            requested_role: requestedRole,
            role: 'student' // Privilege escalation protection: client role is always student
          }
        }
      });

      if (error) {
        showAuthAlert(error.message, 'error');
        return;
      }

      if (data?.session?.user) {
        if (isElevatedRequest) {
          showToast(`Account created! Your request for ${requestedRole.toUpperCase()} privileges has been submitted to Administrators for review. Signed in with Student access.`);
        } else {
          showToast('Account created successfully! Welcome to FabLab Hub.');
        }
        await applyAuthenticatedUser(data.session.user);
      } else if (data?.user) {
        const confirmMsg = isElevatedRequest
          ? `Registration received! Please check your email to confirm your account. Your ${requestedRole.toUpperCase()} request is pending Administrator approval.`
          : 'Registration successful! Please check your email to confirm your account before logging in.';
        showAuthAlert(confirmMsg, 'success');
        setAuthMode('login');
      }
    } catch (err) {
      showAuthAlert(err.message || 'An unexpected error occurred during sign up.', 'error');
    }
    return;
  }

  // 4. LOGIN MODE
  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const email = emailInput ? emailInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value : '';

  if (!email || !password) {
    showAuthAlert('Please enter both your email address and password.', 'error');
    return;
  }

  showAuthAlert('Signing in...', 'info');

  try {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      console.warn('[FabLab Hub] Login error:', error.message);
      showAuthAlert(error.message, 'error');
      return;
    }

    if (!data?.user) {
      showAuthAlert('Sign in failed: No user record returned.', 'error');
      return;
    }

    showToast(`Welcome back, ${data.user.user_metadata?.full_name || data.user.email}!`);
    await applyAuthenticatedUser(data.user);
  } catch (err) {
    console.error('[FabLab Hub] Sign in exception:', err);
    showAuthAlert(err.message || 'Network error during sign in.', 'error');
  }
}

// Handle Logout with Supabase Auth Sign Out
async function handleLogout() {
  if (window.supabaseClient) {
    try {
      await window.supabaseClient.auth.signOut();
      console.log('🔒 [FabLab Hub] Signed out from Supabase Auth.');
    } catch (err) {
      console.warn('[FabLab Hub] Sign out error:', err);
    }
  }

  state.isLoggedIn = false;
  state.currentRole = 'student';
  state.user = null;
  state.bookings = [];
  state.notifications = [];
  state.searchQuery = '';
  document.body.removeAttribute('data-role');
  document.body.classList.remove('student-compact');
  const facNav = document.getElementById('faculty-subnav');
  if (facNav) {
    facNav.style.display = 'none';
    facNav.innerHTML = '';
  }
  toggleMobileSidebar(false);
  updateNotificationBadge();

  const overlay = document.getElementById('login-overlay');
  if (overlay) overlay.style.display = 'flex';

  hideAuthAlert();
  closeProfileModal();
  showToast('Logged out successfully.');
}

// User Permission Guard
function checkPermission(viewName) {
  if (!state.isLoggedIn) return false;

  // Strict approval status check for elevated roles
  if (state.currentRole !== 'student' && state.user?.approvalStatus !== 'approved') {
    return false;
  }

  if (state.currentRole === 'student') {
    const allowed = ['dashboard', 'book', 'category', 'machine-detail', 'machines', 'history', 'profile', 'settings'];
    return allowed.includes(viewName);
  } else if (state.currentRole === 'faculty') {
    const allowed = ['dashboard', 'monitor', 'clearance', 'attendance'];
    return allowed.includes(viewName);
  } else if (state.currentRole === 'staff') {
    const allowed = ['dashboard', 'machines', 'materials', 'repairs'];
    return allowed.includes(viewName);
  } else if (state.currentRole === 'admin') {
    const allowed = ['dashboard', 'approvals', 'bookings', 'machines', 'materials'];
    return allowed.includes(viewName);
  }
  return false;
}

// Render Sidebar Items strictly per Role
function renderSidebar() {
  const menuContainer = document.getElementById('sidebar-menu');
  let html = '';

  if (state.currentRole === 'student') {
    const activeBookingView = ['book', 'category', 'machine-detail', 'machines'].includes(state.currentView);
    html = `
      <a class="menu-item ${state.currentView === 'dashboard' ? 'active' : ''}" onclick="setView('dashboard')">
        <i data-lucide="layout-dashboard"></i> Overview
      </a>
      <a class="menu-item ${activeBookingView ? 'active' : ''} ${state.user.isBlockedForMissed ? 'disabled' : ''}" onclick="${state.user.isBlockedForMissed ? "showToast('Booking locked due to missed slot. Waiting for Faculty approval.', 'error')" : "setView('book')"}">
        <i data-lucide="cpu"></i> Book a Machine
      </a>
      <a class="menu-item ${state.currentView === 'history' ? 'active' : ''}" onclick="setView('history')">
        <i data-lucide="clock"></i> My Bookings
      </a>
      <a class="menu-item ${state.currentView === 'profile' ? 'active' : ''}" onclick="setView('profile')">
        <i data-lucide="user"></i> Student Profile
      </a>
      <a class="menu-item ${state.currentView === 'settings' ? 'active' : ''}" onclick="setView('settings')">
        <i data-lucide="sliders-horizontal"></i> Account Settings
      </a>
    `;
  } else if (state.currentRole === 'faculty') {
    if (typeof renderFacultySubnav === 'function') {
      renderFacultySubnav();
    }
    html = '';
  } else if (state.currentRole === 'staff') {
    const pendingStaffCount = state.bookings.filter(b => b.status === 'Waiting for Staff Approval').length;
    html = `
      <div class="menu-category">Operations Console</div>
      <a class="menu-item ${state.currentView === 'dashboard' ? 'active' : ''}" onclick="setView('dashboard')">
        <i data-lucide="layers"></i> Operations Queue
        ${pendingStaffCount > 0 ? `<span class="badge-count">${pendingStaffCount}</span>` : ''}
      </a>
      <a class="menu-item ${state.currentView === 'machines' ? 'active' : ''}" onclick="setView('machines')">
        <i data-lucide="cpu"></i> Machine Fleet
      </a>
      <a class="menu-item ${state.currentView === 'materials' ? 'active' : ''}" onclick="setView('materials')">
        <i data-lucide="box"></i> Materials & Stock
      </a>
      <div class="menu-category">Account</div>
      <a class="menu-item" onclick="openProfileModal()">
        <i data-lucide="user"></i> Staff Profile
      </a>
    `;
  } else if (state.currentRole === 'admin') {
    const pendingApprovalsCount = (state.adminPendingApprovals || []).length;
    html = `
      <div class="menu-category">Administrator Portal</div>
      <a class="menu-item ${state.currentView === 'dashboard' || state.currentView === 'approvals' ? 'active' : ''}" onclick="setView('dashboard')">
        <i data-lucide="shield-alert"></i> Approvals Queue
        ${pendingApprovalsCount > 0 ? `<span class="badge-count">${pendingApprovalsCount}</span>` : ''}
      </a>
      <a class="menu-item ${state.currentView === 'bookings' ? 'active' : ''}" onclick="setView('bookings')">
        <i data-lucide="shield-check"></i> Master Bookings
      </a>
      <a class="menu-item ${state.currentView === 'machines' ? 'active' : ''}" onclick="setView('machines')">
        <i data-lucide="cpu"></i> Live Machine Controls
      </a>
      <a class="menu-item ${state.currentView === 'materials' ? 'active' : ''}" onclick="setView('materials')">
        <i data-lucide="box"></i> Materials Available
      </a>
    `;
  }

  menuContainer.innerHTML = html;
  lucide.createIcons();
}

function setView(viewName) {
  if (!checkPermission(viewName)) {
    showToast('Access Restricted: View not permitted for your user role.', 'error');
    return;
  }
  state.currentView = viewName;
  toggleMobileSidebar(false);
  renderSidebar();
  renderView();
}

// Main Dynamic View Renderer
function renderView() {
  const content = document.getElementById('content-body');
  const title = document.getElementById('page-title');

  const facNav = document.getElementById('faculty-subnav');
  if (facNav && state.currentRole !== 'faculty') {
    facNav.style.display = 'none';
    facNav.innerHTML = '';
  }

  if (state.currentRole === 'student') {
    renderStudentPortal(content, title);
  } else if (state.currentRole === 'faculty') {
    renderFacultyPortal(content, title);
  } else if (state.currentRole === 'staff') {
    renderStaffPortal(content, title);
  } else if (state.currentRole === 'admin') {
    renderAdminPortal(content, title);
  }

  lucide.createIcons();
}

/* ==========================================================================
   STUDENT PORTAL RENDERING
   ========================================================================== */
function renderStudentPortal(content, title) {
  if (state.currentView === 'dashboard') {
    title.innerText = 'Student Dashboard Overview';
    const myBookings = state.bookings.filter(b => b.studentId === state.user.id);
    const activeBooking = myBookings[0]; // Latest active booking

    content.innerHTML = `
      <!-- Welcome & Missed Booking Lock Warning Banner -->
      ${state.user.isBlockedForMissed ? `
        <div class="card" style="background: #FEE2E2; border: 2px solid #EF4444; color: #991B1B; margin-bottom: 24px;">
          <div style="display: flex; gap: 16px; align-items: center;">
            <i data-lucide="alert-triangle" style="width: 32px; height: 32px; color: #DC2626;"></i>
            <div>
              <h3 style="font-size: 16px; font-weight: 700;">Booking Locked: Missed Previous Slot</h3>
              <p style="font-size: 13px; margin-top: 2px;">
                You missed your previous booking. Please wait for Faculty Approval or contact your Faculty Guide before booking again.
              </p>
            </div>
          </div>
        </div>
      ` : `
        <div class="card" style="background: linear-gradient(135deg, var(--primary), #484CD6); color: white; margin-bottom: 28px;">
          <h2 style="font-size: 24px; font-weight: 700;">Welcome back, ${state.user.name}!</h2>
          <p style="font-size: 14px; opacity: 0.9; margin-top: 4px;">${state.user.dept} • ${state.user.semester}</p>
          <div style="margin-top: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
            <button class="btn btn-secondary" onclick="openBookingWizard()"><i data-lucide="plus-circle"></i> Book Machine Slot</button>
          </div>
        </div>
      `}

      <!-- Booking Status Tracker Card -->
      ${activeBooking ? renderBookingTrackerCard(activeBooking) : ''}

      <!-- Live Machine Status Fleet Grid -->
      <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center;">
        <h3 class="card-title"><i data-lucide="cpu" style="color: var(--primary);"></i> Live Machine Status & Pricing (₹ Per Gram)</h3>
        <button class="btn btn-outline btn-sm" onclick="setView('machines')">View All Equipment</button>
      </div>

      <div class="machine-grid">
        ${state.machines.map(m => renderStudentMachineCard(m)).join('')}
      </div>
    `;
  } else if (state.currentView === 'machines') {
    title.innerText = 'Live Machine Status & Material Prices (₹)';
    content.innerHTML = `
      <div class="machine-grid">
        ${state.machines.map(m => renderStudentMachineCard(m)).join('')}
      </div>
    `;
  } else if (state.currentView === 'history') {
    title.innerText = 'My Previous Bookings';
    const myBookings = state.bookings.filter(b => b.studentId === state.user.id);
    
    content.innerHTML = `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="clock" style="color: var(--primary);"></i> Previous Bookings History</h3>
          <button class="btn btn-primary btn-sm" ${state.user.isBlockedForMissed ? 'disabled' : ''} onclick="openBookingWizard()"><i data-lucide="plus"></i> New Booking</button>
        </div>

        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Machine</th>
                <th>Selected Material</th>
                <th>Date & Slot</th>
                <th>Emergency?</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${myBookings.length > 0 ? myBookings.map(b => `
                <tr>
                  <td><strong>${b.id}</strong></td>
                  <td>${b.machineName}</td>
                  <td>${b.material} (${formatINR(b.materialCost)})</td>
                  <td>${b.date}<br><span style="font-size: 11px; color: var(--text-muted);">${b.timeSlot}</span></td>
                  <td>${b.isEmergency ? '<span class="badge badge-cancelled">EMERGENCY (Staff Only)</span>' : 'Standard'}</td>
                  <td>
                    <span class="badge ${b.status === 'Approved' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">${b.status}</span>
                  </td>
                  <td>
                    ${b.status === 'Approved' ? `
                      <button class="btn btn-outline btn-sm" onclick="showTokenModal('${b.id}')"><i data-lucide="qr-code"></i> Access Token</button>
                    ` : `<span style="font-size: 11px; color: var(--text-muted);">${b.status}</span>`}
                  </td>
                </tr>
              `).join('') : `
                <tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 32px;">No previous booking records found.</td></tr>
              `}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}

// Student Machine Card helper
function renderStudentMachineCard(m) {
  let badgeClass = 'badge-available';
  let badgeIcon = '🟢';
  let statusText = 'Available for Booking';
  let canBook = true;

  const rawStatus = (m.status || m.liveStatus || 'available').toString().toLowerCase().trim();

  if (rawStatus === 'available') {
    badgeClass = 'badge-available';
    badgeIcon = '🟢';
    statusText = 'Available';
    canBook = true;
  } else if (rawStatus === 'booked') {
    badgeClass = 'badge-booked';
    badgeIcon = '🟡';
    statusText = m.bookedTime ? `Booked (${m.bookedTime})` : 'Booked';
    canBook = true;
  } else if (rawStatus === 'maintenance' || rawStatus === 'under repair' || rawStatus === 'waiting for maintenance') {
    badgeClass = 'badge-repair';
    badgeIcon = '🔧';
    statusText = 'Under Maintenance';
    canBook = false;
  } else if (rawStatus === 'inactive' || rawStatus === 'not working') {
    badgeClass = 'badge-not-working';
    badgeIcon = '🔴';
    statusText = 'Inactive / Not Working';
    canBook = false;
  }

  return `
    <div class="machine-card">
      <img src="${m.image}" class="machine-img" alt="${m.name}">
      <div class="machine-body">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span class="badge ${badgeClass}">${badgeIcon} ${statusText}</span>
          <span style="font-size: 11px; color: var(--text-muted);">${m.category}</span>
        </div>
        <h3 class="machine-title">${m.name}</h3>
        <p class="machine-desc">${m.description}</p>
        
        ${m.liveStatus === 'Booked' ? `
          <div style="font-size: 11px; padding: 6px 10px; background: rgba(245, 158, 11, 0.1); border-radius: 6px; margin-bottom: 12px; color: #92400E;">
            Booked By: <strong>${m.bookedBy}</strong><br>Next Available: <strong>${m.nextAvailableTime}</strong>
          </div>
        ` : ''}

        ${m.liveStatus === 'Under Repair' ? `
          <div style="font-size: 11px; padding: 6px 10px; background: rgba(139, 92, 246, 0.1); border-radius: 6px; margin-bottom: 12px; color: #5B21B6;">
            This machine is under repair. Please choose another machine.<br><em>${m.expectedReadyDate}</em>
          </div>
        ` : ''}

        ${m.liveStatus === 'Not Working' ? `
          <div style="font-size: 11px; padding: 6px 10px; background: rgba(239, 68, 68, 0.1); border-radius: 6px; margin-bottom: 12px; color: #991B1B;">
            This machine is currently not working.
          </div>
        ` : ''}

        <div style="font-size: 12px; font-weight: 600; color: var(--primary); margin-bottom: 12px;">
          Material Price: ₹${(m.materials && m.materials[0]) ? m.materials[0].price : 0} ${(m.materials && m.materials[0]) ? m.materials[0].unit : ''}
        </div>

        <div style="display: flex; gap: 8px;">
          <button class="btn btn-outline btn-sm" style="flex: 1; justify-content: center;" onclick="viewMachineDetails('${m.id}')">Details</button>
          <button class="btn btn-primary btn-sm" style="flex: 1; justify-content: center;" ${(!canBook || state.user.isBlockedForMissed) ? 'disabled' : ''} onclick="openBookingWizard('${m.id}')">
            ${m.liveStatus === 'Booked' ? 'Book Next Slot' : (canBook ? 'Book Machine' : 'Unavailable')}
          </button>
        </div>
      </div>
    </div>
  `;
}

// Render Visual Booking Status Tracker Timeline
function renderBookingTrackerCard(b) {
  let stepsHtml = '';

  if (b.status === 'Missed Time Slot' || b.status === 'Waiting for Faculty Approval') {
    // Missed Flow Timeline
    stepsHtml = `
      <div class="tracker-timeline">
        <div class="tracker-step completed">
          <div class="tracker-icon"><i data-lucide="check"></i></div>
          <span class="tracker-step-title">Submitted</span>
        </div>
        <div class="tracker-step completed">
          <div class="tracker-icon"><i data-lucide="check"></i></div>
          <span class="tracker-step-title">Approved by Staff</span>
        </div>
        <div class="tracker-step cancelled">
          <div class="tracker-icon"><i data-lucide="x"></i></div>
          <span class="tracker-step-title">Missed Time Slot</span>
        </div>
        <div class="tracker-step current">
          <div class="tracker-icon"><i data-lucide="clock"></i></div>
          <span class="tracker-step-title">Waiting for Faculty Approval</span>
        </div>
        <div class="tracker-step grey">
          <div class="tracker-icon">5</div>
          <span class="tracker-step-title">Student Can Book Again</span>
        </div>
      </div>
    `;
  } else if (b.status === 'Cancelled') {
    // Rejection / Cancelled Timeline
    stepsHtml = `
      <div class="tracker-timeline">
        <div class="tracker-step completed">
          <div class="tracker-icon"><i data-lucide="check"></i></div>
          <span class="tracker-step-title">Submitted</span>
        </div>
        <div class="tracker-step cancelled">
          <div class="tracker-icon"><i data-lucide="x"></i></div>
          <span class="tracker-step-title">Cancelled</span>
        </div>
      </div>
    `;
  } else {
    // Standard Normal Flow Timeline
    const step = b.trackerStep || 2;
    stepsHtml = `
      <div class="tracker-timeline">
        <div class="tracker-step ${step >= 1 ? 'completed' : 'grey'}">
          <div class="tracker-icon">${step >= 1 ? '<i data-lucide="check"></i>' : '1'}</div>
          <span class="tracker-step-title">Submitted</span>
        </div>
        <div class="tracker-step ${step === 2 ? 'current' : (step > 2 ? 'completed' : 'grey')}">
          <div class="tracker-icon">${step > 2 ? '<i data-lucide="check"></i>' : '2'}</div>
          <span class="tracker-step-title">Waiting for Staff Approval</span>
        </div>
        <div class="tracker-step ${step === 3 ? 'current' : (step > 3 ? 'completed' : 'grey')}">
          <div class="tracker-icon">${step > 3 ? '<i data-lucide="check"></i>' : '3'}</div>
          <span class="tracker-step-title">Approved by Staff</span>
        </div>
        <div class="tracker-step ${step === 4 ? 'current' : (step > 4 ? 'completed' : 'grey')}">
          <div class="tracker-icon">${step > 4 ? '<i data-lucide="check"></i>' : '4'}</div>
          <span class="tracker-step-title">Token Created</span>
        </div>
        <div class="tracker-step ${step === 5 ? 'current' : (step > 5 ? 'completed' : 'grey')}">
          <div class="tracker-icon">${step > 5 ? '<i data-lucide="check"></i>' : '5'}</div>
          <span class="tracker-step-title">Entered Fab Lab</span>
        </div>
        <div class="tracker-step ${step === 6 ? 'completed' : 'grey'}">
          <div class="tracker-icon">${step === 6 ? '<i data-lucide="check"></i>' : '6'}</div>
          <span class="tracker-step-title">Completed</span>
        </div>
      </div>
    `;
  }

  return `
    <div class="card" style="margin-bottom: 28px; border-left: 5px solid var(--primary);">
      <div class="card-header" style="margin-bottom: 10px;">
        <h3 class="card-title"><i data-lucide="activity" style="color: var(--primary);"></i> Current Booking Status Tracker</h3>
        <span class="badge ${b.status === 'Approved' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">${b.status}</span>
      </div>

      <div style="font-size: 13px; color: var(--text-muted); margin-bottom: 12px;">
        Booking <strong>#${escapeHtml(b.id)}</strong> • Machine: <strong>${escapeHtml(b.machineName)}</strong> • Date: <strong>${escapeHtml(b.date)}</strong> (${escapeHtml(b.timeSlot)})
      </div>

      ${stepsHtml}

      ${b.status === 'Approved' ? `
        <div style="text-align: right; margin-top: 10px;">
          <button class="btn btn-primary btn-sm" onclick="showTokenModal('${escapeHtml(b.id)}')"><i data-lucide="qr-code"></i> View Access Token</button>
        </div>
      ` : ''}
    </div>
  `;
}

// Simulate Missed Time Slot for Demo Testing
function simulateMissedSlot() {
  if (state.bookings.length > 0) {
    const b = state.bookings[0];
    b.status = 'Missed Time Slot';
    b.trackerStep = -1;
    b.facultyApproval = 'Waiting for Approval';
    b.tokenNumber = null;

    state.user.isBlockedForMissed = true;
    state.user.missedReason = 'Student did not arrive during time slot';

    state.notifications.unshift({
      id: Date.now(),
      title: 'Missed Booking Alert',
      message: `You missed your booking ${b.id} for ${b.machineName}. Approval request sent to Faculty.`,
      time: 'Just now',
      read: false
    });

    showToast('Simulated Missed Time Slot: Booking locked until Faculty approves.', 'error');
    renderView();
  }
}

/* ==========================================================================
   FACULTY PORTAL RENDERING (SIMPLIFIED)
   ========================================================================== */
function renderFacultyPortal(content, title) {
  title.innerText = 'Faculty Approval Dashboard';

  const missedRequests = state.bookings.filter(b => b.status === 'Missed Time Slot' && b.facultyApproval === 'Waiting for Approval');
  const clearedRequests = state.bookings.filter(b => b.facultyApproval === 'Faculty Approved' || b.facultyApproval === 'Faculty Rejected');

  content.innerHTML = `
    <!-- Attendance Overview Card -->
    <div class="card" style="margin-bottom: 24px;">
      <h3 class="card-title" style="margin-bottom: 16px;"><i data-lucide="user-check" style="color: var(--primary);"></i> Today's Attendance Overview</h3>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div>
          <h4 style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Faculty Guides On Duty:</h4>
          ${state.attendance.faculty.map(f => `
            <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-main); border-radius: 6px; font-size: 12px; margin-bottom: 6px;">
              <span><strong>${f.name}</strong> (${f.dept})</span>
              <span class="badge ${f.status === 'Present' ? 'badge-approved' : 'badge-cancelled'}">${f.status}</span>
            </div>
          `).join('')}
        </div>
        <div>
          <h4 style="font-size: 13px; color: var(--text-muted); margin-bottom: 8px;">Staff On Duty:</h4>
          ${state.attendance.staff.map(s => `
            <div style="display: flex; justify-content: space-between; padding: 8px 12px; background: var(--bg-main); border-radius: 6px; font-size: 12px; margin-bottom: 6px;">
              <span><strong>${s.name}</strong> (${s.role})</span>
              <span class="badge badge-approved">Present</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Missed Booking Requests Queue -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="alert-circle" style="color: #DC2626;"></i> Missed Booking Approval Requests</h3>
        <span class="badge badge-pending">${missedRequests.length} Pending Clearance</span>
      </div>

      <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 16px;">
        Students who missed their booked time slot are locked out from creating new bookings until you review and approve their request.
      </p>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Student Name</th>
              <th>Machine</th>
              <th>Previous Date</th>
              <th>Previous Slot</th>
              <th>Reason</th>
              <th>Faculty Action</th>
            </tr>
          </thead>
          <tbody>
            ${missedRequests.length > 0 ? missedRequests.map(b => `
              <tr>
                <td><strong>${b.studentName}</strong><br><span style="font-size: 11px; color: var(--text-muted);">${b.dept} (${b.studentId})</span></td>
                <td>${b.machineName}</td>
                <td>${b.date}</td>
                <td>${b.timeSlot}</td>
                <td><span style="font-size: 12px; color: #991B1B;">${b.missedReason || 'Missed scheduled lab session'}</span></td>
                <td>
                  <div style="display: flex; gap: 6px;">
                    <button class="btn btn-secondary btn-sm" onclick="facultyClearanceAction('${b.id}', 'Approve')"><i data-lucide="check"></i> Approve Rebooking</button>
                    <button class="btn btn-danger btn-sm" onclick="facultyClearanceAction('${b.id}', 'Reject')"><i data-lucide="x"></i> Reject Request</button>
                  </div>
                </td>
              </tr>
            `).join('') : `
              <tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 32px;">No missed booking clearance requests pending.</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function facultyClearanceAction(bookingId, action) {
  if (state.currentRole !== 'faculty' && state.currentRole !== 'admin') {
    showToast('Unauthorized: Only approved Faculty or Admins can review missed-booking clearances.', 'error');
    return;
  }

  const b = state.bookings.find(x => x.id === bookingId);
  if (b) {
    if (action === 'Approve') {
      b.facultyApproval = 'Faculty Approved';
      b.status = 'Cleared';
      if (state.user && b.studentId === state.user.uuid) {
        state.user.isBlockedForMissed = false;
      }
      showToast(`Approved ${b.studentName}'s missed booking clearance for this session.`);
    } else {
      b.facultyApproval = 'Faculty Rejected';
      b.status = 'Cancelled';
      showToast(`Rejected ${b.studentName}'s missed booking request for this session.`);
    }

    state.notifications.unshift({
      id: Date.now(),
      title: `Faculty Clearance: ${action}`,
      message: `${state.user?.name || 'Faculty Advisor'} ${action.toLowerCase()}d clearance for ${b.id}.`,
      time: 'Just now',
      read: false
    });
    updateNotificationBadge();
    renderFacultySubnav();
    renderView();
  }
}

/* ==========================================================================
   STAFF & ADMIN MASTER BOOKINGS RENDERING
   ========================================================================== */
function renderStaffMasterBookings(content, title) {
  title.innerText = 'Master Bookings & Approvals';

  const pendingBookings = state.bookings.filter(b => b.status === 'Waiting for Staff Approval');
  const approvedBookings = state.bookings.filter(b => b.status === 'Approved');
  const cancelledBookings = state.bookings.filter(b => b.status === 'Cancelled');

  const totalMachines = state.machines.reduce((acc, m) => acc + m.totalCount, 0);
  const workingMachines = state.machines.filter(m => m.liveStatus === 'Available' || m.liveStatus === 'Booked').length;

  content.innerHTML = `
    <!-- Master Summary Cards -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon"><i data-lucide="clock"></i></div>
        <div class="stat-info">
          <h3>${pendingBookings.length} Pending</h3>
          <p>Bookings Waiting for Staff</p>
        </div>
      </div>
      <div class="stat-card secondary">
        <div class="stat-icon"><i data-lucide="check-circle"></i></div>
        <div class="stat-info">
          <h3>${approvedBookings.length} Approved</h3>
          <p>Tokens Created</p>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon"><i data-lucide="x-circle"></i></div>
        <div class="stat-info">
          <h3>${cancelledBookings.length} Cancelled</h3>
          <p>Cancelled Bookings Log</p>
        </div>
      </div>
      <div class="stat-card secondary">
        <div class="stat-icon"><i data-lucide="cpu"></i></div>
        <div class="stat-info">
          <h3>${workingMachines} / ${state.machines.length} Working</h3>
          <p>Live Machine Fleet Status</p>
        </div>
      </div>
    </div>

    <!-- Master Booking Approvals Table -->
    <div class="card" style="margin-bottom: 28px;">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <h3 class="card-title"><i data-lucide="layers" style="color: var(--primary);"></i> Master Booking Requests & Token Generation</h3>
        <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMasterBookings()"><i data-lucide="refresh-cw"></i> Refresh</button>
      </div>
      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Student Details</th>
              <th>Machine & Material</th>
              <th>Type</th>
              <th>Staff Approval</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${state.bookings.length === 0 ? `
              <tr><td colspan="7" style="text-align: center; padding: 24px; color: var(--text-muted);">No bookings recorded in database yet.</td></tr>
            ` : state.bookings.map(b => `
              <tr>
                <td><strong>${b.id}</strong></td>
                <td><strong>${b.studentName}</strong><br><span style="font-size: 11px; color: var(--text-muted);">${b.studentId}</span></td>
                <td>${b.machineName}<br><span style="font-size: 11px; color: var(--text-muted);">${b.material} (${formatINR(b.materialCost)})</span></td>
                <td>${b.isEmergency ? '<span class="badge badge-cancelled">EMERGENCY (Staff Direct)</span>' : 'Standard'}</td>
                <td><span class="badge ${b.staffApproval === 'Approved' ? 'badge-approved' : 'badge-pending'}">${b.staffApproval}</span></td>
                <td><span class="badge ${b.status === 'Approved' ? 'badge-approved' : (b.status === 'Cancelled' ? 'badge-cancelled' : 'badge-pending')}">${b.status}</span></td>
                <td>
                  ${b.staffApproval === 'Waiting for Approval' ? `
                    <div style="display: flex; gap: 6px;">
                      <button class="btn btn-secondary btn-sm" onclick="staffAction('${b.id}', 'Approve')">Approve & Create Token</button>
                      <button class="btn btn-danger btn-sm" onclick="staffAction('${b.id}', 'Reject')">Reject & Cancel</button>
                    </div>
                  ` : `
                    ${b.status === 'Approved' ? `<button class="btn btn-outline btn-sm" onclick="showTokenModal('${b.id}')">View Token</button>` : `<span style="font-size: 11px; color: var(--text-muted);">Cancelled (No Token)</span>`}
                  `}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ==========================================================================
   STAFF PORTAL RENDERING
   ========================================================================== */
function renderStaffPortal(content, title) {
  if (state.currentView === 'machines') {
    renderStaffLiveMachineControls(content, title);
    return;
  } else if (state.currentView === 'materials') {
    renderStaffMaterialsAvailable(content, title);
    return;
  }
  renderStaffMasterBookings(content, title);
}

/* ==========================================================================
   ADMIN PORTAL RENDERING & APPROVAL QUEUE
   ========================================================================== */
function renderAdminPortal(content, title) {
  if (state.currentView === 'bookings') {
    renderStaffMasterBookings(content, title);
    return;
  } else if (state.currentView === 'machines') {
    renderStaffLiveMachineControls(content, title);
    return;
  } else if (state.currentView === 'materials') {
    renderStaffMaterialsAvailable(content, title);
    return;
  }

  title.innerText = 'Admin Management & Approvals';
  const pendingApprovals = state.adminPendingApprovals || [];
  const totalMachines = state.machines.length;
  const totalBookings = state.bookings.length;

  content.innerHTML = `
    <!-- Admin Statistics Overview -->
    <div class="stats-grid" style="margin-bottom: 24px;">
      <div class="stat-card">
        <div class="stat-icon" style="background: rgba(245, 158, 11, 0.12); color: var(--secondary);">
          <i data-lucide="user-check"></i>
        </div>
        <div class="stat-info">
          <h3>${pendingApprovals.length}</h3>
          <p>Pending Role Approvals</p>
        </div>
      </div>

      <div class="stat-card secondary">
        <div class="stat-icon" style="background: rgba(37, 99, 235, 0.12); color: var(--primary);">
          <i data-lucide="shield-check"></i>
        </div>
        <div class="stat-info">
          <h3>${totalBookings}</h3>
          <p>Total FabLab Bookings</p>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon" style="background: rgba(16, 185, 129, 0.12); color: var(--success);">
          <i data-lucide="cpu"></i>
        </div>
        <div class="stat-info">
          <h3>${totalMachines}</h3>
          <p>Monitored Machines</p>
        </div>
      </div>
    </div>

    <!-- Staff & Faculty Approval Queue Card -->
    <div class="card">
      <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h3 class="card-title"><i data-lucide="shield-alert" style="color: var(--secondary);"></i> Staff & Faculty Account Approval Queue</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">Review new staff and faculty registrations. Users only receive elevated privileges after approval.</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="fetchAdminPendingApprovals()" title="Refresh Queue">
          <i data-lucide="refresh-cw"></i> Refresh
        </button>
      </div>

      ${pendingApprovals.length === 0 ? `
        <div style="text-align: center; padding: 48px 16px; color: var(--text-muted);">
          <i data-lucide="check-circle" style="width: 48px; height: 48px; margin-bottom: 12px; color: var(--success); opacity: 0.8;"></i>
          <p style="font-size: 16px; font-weight: 600; color: var(--text-dark);">No Pending Approvals</p>
          <p style="font-size: 13px; margin-top: 4px;">All staff and faculty registration requests have been reviewed.</p>
        </div>
      ` : `
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Applicant Name</th>
                <th>Email Address</th>
                <th>Requested Role</th>
                <th>Department</th>
                <th>Registered Date</th>
                <th>Review Actions</th>
              </tr>
            </thead>
            <tbody>
              ${pendingApprovals.map(u => `
                <tr>
                  <td><strong>${u.full_name || 'N/A'}</strong></td>
                  <td>${u.email}</td>
                  <td>
                    <span class="badge ${u.requested_role === 'staff' ? 'badge-booked' : 'badge-next-avail'}">
                      ${u.requested_role ? u.requested_role.toUpperCase() : 'STAFF'}
                    </span>
                  </td>
                  <td>${u.department || 'General'}</td>
                  <td>${u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Recent'}</td>
                  <td>
                    <div style="display: flex; gap: 8px;">
                      <button class="btn btn-secondary btn-sm" onclick="adminReviewAction('${u.id}', 'approve')">
                        <i data-lucide="check"></i> Approve
                      </button>
                      <button class="btn btn-danger btn-sm" onclick="adminReviewAction('${u.id}', 'reject')">
                        <i data-lucide="x"></i> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>
  `;
}

async function adminReviewAction(targetUserId, action) {
  if (state.currentRole !== 'admin') {
    showToast('Unauthorized: Administrator privileges required', 'error');
    return;
  }

  try {
    showToast(`Processing ${action} for user...`, 'info');
    const { data, error } = await window.supabaseClient.rpc('admin_review_role_request', {
      p_target_user_id: targetUserId,
      p_action: action
    });

    if (error) {
      console.error('❌ [FabLab Hub] Admin review error:', error);
      showToast(`Review failed: ${error.message}`, 'error');
      return;
    }

    showToast(`User account successfully ${action === 'approve' ? 'approved' : 'rejected'}.`, 'success');
    await fetchAdminPendingApprovals();
  } catch (err) {
    console.error('❌ [FabLab Hub] Error in adminReviewAction:', err);
    showToast(`Error processing action: ${err.message}`, 'error');
  }
}

async function fetchAdminPendingApprovals() {
  if (!window.supabaseClient || state.currentRole !== 'admin') return;

  try {
    const { data, error } = await window.supabaseClient.rpc('admin_get_pending_approvals');
    if (error) {
      console.warn('⚠️ [FabLab Hub] Failed to fetch pending approvals:', error.message);
      return;
    }
    state.adminPendingApprovals = data || [];
    renderSidebar(); // Update badge count
    if (state.currentRole === 'admin' && (state.currentView === 'dashboard' || state.currentView === 'approvals')) {
      renderView();
    }
  } catch (err) {
    console.error('❌ [FabLab Hub] Error fetching admin pending approvals:', err);
  }
}

async function staffAction(bookingId, action) {
  // Authorization guard: only approved staff or admin can review bookings
  if (state.currentRole !== 'staff' && state.currentRole !== 'admin') {
    showToast('Unauthorized: Only approved Staff or Admins can review bookings', 'error');
    return;
  }

  const booking = state.bookings.find(b => b.id === bookingId || String(b.dbId) === String(bookingId));
  let newStatus = 'cancelled';
  if (action === 'Approve') newStatus = 'approved';
  else if (action === 'Complete') newStatus = 'completed';

  const numId = booking?.dbId || parseInt(String(bookingId).replace(/\D/g, ''), 10);

  if (window.supabaseClient && numId) {
    try {
      const { data, error } = await window.supabaseClient.rpc('staff_update_booking_status', {
        p_booking_id: numId,
        p_new_status: newStatus
      });
      if (error) {
        console.error('❌ [FabLab Hub] staff_update_booking_status error:', error);
        showToast('Database update error: ' + error.message, 'error');
        return;
      }
    } catch (e) {
      console.warn('⚠️ [FabLab Hub] staff_update_booking_status exception:', e);
    }
  }

  if (booking) {
    if (action === 'Approve') {
      booking.staffApproval = 'Approved';
      booking.status = 'Approved';
      booking.dbStatus = 'approved';
      booking.trackerStep = 4;
      booking.tokenNumber = `FL-TKN-${numId || Math.floor(1000 + Math.random() * 9000)}`;
      showToast(`Approved booking ${bookingId}. Token #${booking.tokenNumber} created.`);
    } else if (action === 'Complete') {
      booking.staffApproval = 'Approved';
      booking.status = 'Completed';
      booking.dbStatus = 'completed';
      booking.trackerStep = 6;
      showToast(`Marked booking ${bookingId} as Completed.`);
    } else {
      booking.staffApproval = 'Rejected';
      booking.status = 'Cancelled';
      booking.dbStatus = 'cancelled';
      booking.tokenNumber = null; // Do NOT generate token on rejection
      showToast(`Rejected booking ${bookingId}. Request marked as Cancelled.`);
    }

    state.notifications.unshift({
      id: Date.now(),
      title: `Booking Update: ${bookingId}`,
      message: `${state.user?.name || 'Staff Manager'} updated booking ${bookingId} to ${booking.status}.`,
      time: 'Just now',
      read: false
    });
    updateNotificationBadge();
    renderSidebar();
    renderView();
  }
}

/* ==========================================================================
   STAFF LIVE MACHINE STATUS CONTROLS
   ========================================================================== */
function renderStaffLiveMachineControls(content, title) {
  title.innerText = 'Staff Live Machine Status Controls';

  const total = state.machines.length;
  const working = state.machines.filter(m => m.liveStatus === 'Available' || m.liveStatus === 'Booked').length;
  const booked = state.machines.filter(m => m.liveStatus === 'Booked').length;
  const available = state.machines.filter(m => m.liveStatus === 'Available').length;
  const repair = state.machines.filter(m => m.liveStatus === 'Under Repair').length;
  const notWorking = state.machines.filter(m => m.liveStatus === 'Not Working').length;
  const waiting = state.machines.filter(m => m.liveStatus === 'Waiting for Maintenance').length;

  content.innerHTML = `
    <!-- Live Summary Cards -->
    <div class="stats-grid" style="margin-bottom: 24px;">
      <div class="stat-card"><div class="stat-icon"><i data-lucide="cpu"></i></div><div class="stat-info"><h3>${total} Total</h3><p>Machine Fleet</p></div></div>
      <div class="stat-card secondary"><div class="stat-icon"><i data-lucide="check-circle"></i></div><div class="stat-info"><h3>${working} Working</h3><p>Operational Units</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i data-lucide="clock"></i></div><div class="stat-info"><h3>${booked} Booked</h3><p>In Active Use</p></div></div>
      <div class="stat-card secondary"><div class="stat-icon"><i data-lucide="smile"></i></div><div class="stat-info"><h3>${available} Available</h3><p>Ready for Booking</p></div></div>
      <div class="stat-card"><div class="stat-icon"><i data-lucide="wrench"></i></div><div class="stat-info"><h3>${repair} Repair</h3><p>Under Maintenance</p></div></div>
      <div class="stat-card secondary"><div class="stat-icon"><i data-lucide="alert-triangle"></i></div><div class="stat-info"><h3>${notWorking} Down</h3><p>Not Working</p></div></div>
    </div>

    <!-- Machine Status Modifier Cards -->
    <div class="machine-grid">
      ${state.machines.map(m => `
        <div class="machine-card">
          <div class="machine-body">
            <h4 class="machine-title">${m.name}</h4>
            <p style="font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">Category: ${m.category}</p>
            
            <div style="margin-bottom: 12px;">
              <span class="badge ${m.liveStatus === 'Available' ? 'badge-available' : (m.liveStatus === 'Booked' ? 'badge-booked' : (m.liveStatus === 'Under Repair' ? 'badge-repair' : 'badge-not-working'))}">
                Current Status: ${m.liveStatus}
              </span>
            </div>

            <div style="font-size: 11px; color: var(--text-muted); margin-bottom: 16px;">
              Person Responsible: <strong>${m.personResponsible}</strong><br>
              Last Calibration: <strong>${m.lastMaintenanceDate}</strong>
            </div>

            <div style="font-size: 11px; font-weight: 600; color: var(--text-dark); margin-bottom: 6px;">Staff Action: Change Status</div>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              <button class="btn btn-outline btn-sm" onclick="changeMachineStatus('${m.id}', 'Available')">✔ Mark Available (🟢)</button>
              <button class="btn btn-outline btn-sm" onclick="changeMachineStatus('${m.id}', 'Booked')">✔ Mark Booked (🟡)</button>
              <button class="btn btn-outline btn-sm" onclick="changeMachineStatus('${m.id}', 'Waiting for Maintenance')">✔ Mark Waiting for Maintenance (🟠)</button>
              <button class="btn btn-outline btn-sm" onclick="changeMachineStatus('${m.id}', 'Under Repair')">✔ Mark Under Repair (🔧)</button>
              <button class="btn btn-danger btn-sm" onclick="changeMachineStatus('${m.id}', 'Not Working')">✔ Mark Not Working (🔴)</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function changeMachineStatus(machineId, newStatus) {
  const m = state.machines.find(x => String(x.id) === String(machineId));
  if (m) {
    m.liveStatus = newStatus;
    if (newStatus === 'Booked') {
      m.bookedTime = '02:00 PM – 04:00 PM';
      m.bookedBy = 'Student User';
      m.nextAvailableTime = '04:30 PM';
    }
    showToast(`Updated ${m.name} status to ${newStatus}. Changes reflected for Students immediately.`);
    renderView();
  }
}

/* ==========================================================================
   STAFF MATERIALS AVAILABLE INVENTORY
   ========================================================================== */
function renderStaffMaterialsAvailable(content, title) {
  title.innerText = 'Materials Available Inventory';

  content.innerHTML = `
    <div class="card">
      <div class="card-header">
        <h3 class="card-title"><i data-lucide="box" style="color: var(--primary);"></i> Substrate & Filament Stock List</h3>
        <button class="btn btn-primary btn-sm" onclick="showToast('Reorder purchase order generated.')"><i data-lucide="plus"></i> Add Material Stock</button>
      </div>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Material Name</th>
              <th>Category</th>
              <th>Available Stock</th>
              <th>Min Required</th>
              <th>Unit Price (₹)</th>
              <th>Stock Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${state.inventory.map(item => `
              <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.category}</td>
                <td><strong style="font-size: 15px;">${item.available} ${item.unit}</strong></td>
                <td>${item.minQty} ${item.unit}</td>
                <td><strong>₹${item.costPerUnit} ${item.unit === 'Grams' ? 'Per Gram' : '/' + item.unit}</strong></td>
                <td><span class="badge ${item.status === 'In Stock' ? 'badge-approved' : 'badge-cancelled'}">${item.badge}</span></td>
                <td>
                  <div style="display: flex; gap: 6px;">
                    <button class="btn btn-outline btn-sm" onclick="adjustStock('${item.id}', 1000)">+ Stock</button>
                    <button class="btn btn-outline btn-sm" onclick="adjustStock('${item.id}', -500)">- Use</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function adjustStock(itemId, delta) {
  const item = state.inventory.find(i => i.id === itemId);
  if (item) {
    item.available = Math.max(0, item.available + delta);
    showToast(`Updated ${item.name} stock to ${item.available} ${item.unit}`);
    renderView();
  }
}

/* ==========================================================================
   BOOKING WIZARD & MATERIAL ORDERS WITH REAL SUPABASE PERSISTENCE & RLS
   ========================================================================== */

// Guard to prevent duplicate submissions on repeated rapid clicks (Requirement 8)
let isSubmittingBooking = false;

// Helper: Convert Date String and 12-Hour Slot to ISO 8601 Timestamps for Postgres timestamptz
function calculateBookingTimestamps(dateStr, timeSlotStr) {
  if (!dateStr || !timeSlotStr) return null;

  // Supports both en-dash ('–') and hyphen ('-')
  const parts = timeSlotStr.split(/[–\-]/).map(s => s.trim());
  if (parts.length < 2) return null;

  function time12To24(timeStr) {
    const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hrs = parseInt(match[1], 10);
    const mins = match[2];
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hrs < 12) hrs += 12;
    if (meridiem === 'AM' && hrs === 12) hrs = 0;
    return `${String(hrs).padStart(2, '0')}:${mins}:00`;
  }

  const startTime24 = time12To24(parts[0]);
  const endTime24 = time12To24(parts[1]);
  if (!startTime24 || !endTime24) return null;

  const startDateTime = new Date(`${dateStr}T${startTime24}`);
  const endDateTime = new Date(`${dateStr}T${endTime24}`);

  if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
    return null;
  }

  return {
    start_time: startDateTime.toISOString(),
    end_time: endDateTime.toISOString()
  };
}

// Fetch live bookings and corresponding material orders for the authenticated student
async function fetchSupabaseStudentBookings() {
  if (!window.supabaseClient || !state.user?.uuid) return;

  try {
    const [bookingsRes, ordersRes] = await Promise.all([
      window.supabaseClient
        .from('bookings')
        .select('*')
        .eq('student_id', state.user.uuid)
        .order('created_at', { ascending: false }),
      window.supabaseClient
        .from('material_orders')
        .select('*, material_order_items(*)')
        .eq('student_id', state.user.uuid)
    ]);

    if (bookingsRes.error) {
      console.warn('⚠️ [FabLab Hub] Could not fetch student bookings from Supabase:', bookingsRes.error.message);
      return;
    }

    const dbBookings = bookingsRes.data || [];
    const dbOrders = (ordersRes.data || []);

    // Index orders by booking_id
    const ordersByBookingId = {};
    dbOrders.forEach(o => {
      if (o.booking_id) {
        ordersByBookingId[String(o.booking_id)] = o;
      }
    });

    console.log(`📡 [FabLab Hub] Fetched ${dbBookings.length} live bookings and ${dbOrders.length} material orders for student ${state.user.uuid}.`);

    const mapped = dbBookings.map(b => {
      const m = state.machines.find(mach => String(mach.id) === String(b.machine_id)) || {};
      const linkedOrder = ordersByBookingId[String(b.id)];
      const orderItem = linkedOrder && linkedOrder.material_order_items && linkedOrder.material_order_items[0];

      let dateStr = formatLocalDateYMD(new Date());
      let timeSlotStr = '09:00 AM – 11:00 AM';
      if (b.start_time && b.end_time) {
        const sDate = new Date(b.start_time);
        const eDate = new Date(b.end_time);
        if (!isNaN(sDate.getTime()) && !isNaN(eDate.getTime())) {
          dateStr = formatLocalDateYMD(sDate);
          function formatTime(d) {
            let h = d.getHours();
            const mins = String(d.getMinutes()).padStart(2, '0');
            const ap = h >= 12 ? 'PM' : 'AM';
            h = h % 12;
            if (h === 0) h = 12;
            return `${String(h).padStart(2, '0')}:${mins} ${ap}`;
          }
          timeSlotStr = `${formatTime(sDate)} – ${formatTime(eDate)}`;
        }
      }

      const bookingCode = `BK-${b.id}`;
      const rawStatus = String(b.status || '').toLowerCase();
      const isApproved = rawStatus === 'approved';
      const isMissed = rawStatus === 'missed' || rawStatus === 'missed time slot';
      const isCancelled = rawStatus === 'cancelled' || rawStatus === 'rejected';
      const isCompleted = rawStatus === 'completed';

      let displayStatus = 'Waiting for Staff Approval';
      let staffApproval = 'Waiting for Approval';
      let trackerStep = 2;

      if (isApproved) {
        displayStatus = 'Approved';
        staffApproval = 'Approved';
        trackerStep = 4;
      } else if (isCompleted) {
        displayStatus = 'Completed';
        staffApproval = 'Approved';
        trackerStep = 6;
      } else if (isCancelled) {
        displayStatus = 'Cancelled';
        staffApproval = 'Rejected';
        trackerStep = 2;
      } else if (isMissed) {
        displayStatus = 'Missed Time Slot';
        staffApproval = 'Waiting for Approval';
        trackerStep = -1;
      }

      const resolvedMaterial = linkedOrder ? resolveOrderedMaterialName(m, orderItem) : '—';
      const parsedDetails = (b.booking_details && typeof b.booking_details === 'object') ? b.booking_details : null;

      return {
        id: bookingCode,
        dbId: b.id,
        studentName: state.user.name,
        studentId: b.student_id,
        dept: state.user.dept,
        machineId: b.machine_id,
        machineName: (parsedDetails && parsedDetails.machine_display_name) || (String(b.machine_id) === '3' ? 'Laser Cutter' : (String(b.machine_id) === '2' ? '3D Printer' : (String(b.machine_id) === '4' ? 'CNC Router' : (m.name || `Machine #${b.machine_id}`)))),
        material: resolvedMaterial,
        materialCost: linkedOrder ? Number(linkedOrder.total_amount) : 0,
        orderId: linkedOrder ? linkedOrder.id : null,
        quantity: orderItem ? Number(orderItem.quantity) : null,
        unitPrice: orderItem ? Number(orderItem.unit_price) : null,
        facultyGuide: 'Dr. Sarah Jenkins',
        projectTitle: b.project_purpose || 'Fab Lab Project Prototyping',
        bookingDetails: parsedDetails,
        date: dateStr,
        timeSlot: timeSlotStr,
        startTime: b.start_time,
        endTime: b.end_time,
        isEmergency: Boolean(parsedDetails && parsedDetails.is_emergency),
        facultyApproval: 'Not Required',
        staffApproval: staffApproval,
        status: displayStatus,
        dbStatus: b.status,
        trackerStep: trackerStep,
        tokenNumber: isApproved || isCompleted ? `FL-TKN-${b.id}` : null,
        createdAt: b.created_at
      };
    });

    state.bookings = mapped;

    // Check if the student genuinely has any missed bookings
    const hasMissedBooking = mapped.some(b => b.status === 'Missed Time Slot' || b.dbStatus === 'missed');
    state.user.isBlockedForMissed = hasMissedBooking;
    state.user.missedReason = hasMissedBooking ? 'Previous booking was missed' : '';

    // Generate in-app notifications filtered by student preferences from live bookings
    refreshStudentNotifications(mapped);
    renderView();
  } catch (err) {
    console.error('❌ [FabLab Hub] Error in fetchSupabaseStudentBookings:', err);
  }
}

// Fetch all live bookings across students for Staff and Admin oversight
async function fetchSupabaseMasterBookings() {
  if (!window.supabaseClient) return;

  try {
    const [bookingsRes, ordersRes] = await Promise.all([
      window.supabaseClient
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false }),
      window.supabaseClient
        .from('material_orders')
        .select('*, material_order_items(*)')
        .order('created_at', { ascending: false })
    ]);

    if (bookingsRes.error) {
      console.warn('⚠️ [FabLab Hub] Could not fetch master bookings from Supabase:', bookingsRes.error.message);
      return;
    }

    const dbBookings = bookingsRes.data || [];
    const dbOrders = ordersRes.data || [];

    const ordersByBookingId = {};
    dbOrders.forEach(o => {
      if (o.booking_id) {
        ordersByBookingId[String(o.booking_id)] = o;
      }
    });

    console.log(`📡 [FabLab Hub] Fetched ${dbBookings.length} master bookings for staff/admin oversight.`);

    const mapped = dbBookings.map(b => {
      const m = state.machines.find(mach => String(mach.id) === String(b.machine_id)) || {};
      const linkedOrder = ordersByBookingId[String(b.id)];
      const orderItem = linkedOrder && linkedOrder.material_order_items && linkedOrder.material_order_items[0];

      let dateStr = formatLocalDateYMD(new Date());
      let timeSlotStr = '09:00 AM – 11:00 AM';
      if (b.start_time && b.end_time) {
        const sDate = new Date(b.start_time);
        const eDate = new Date(b.end_time);
        if (!isNaN(sDate.getTime()) && !isNaN(eDate.getTime())) {
          dateStr = formatLocalDateYMD(sDate);
          function formatTime(d) {
            let h = d.getHours();
            const mins = String(d.getMinutes()).padStart(2, '0');
            const ap = h >= 12 ? 'PM' : 'AM';
            h = h % 12;
            if (h === 0) h = 12;
            return `${String(h).padStart(2, '0')}:${mins} ${ap}`;
          }
          timeSlotStr = `${formatTime(sDate)} – ${formatTime(eDate)}`;
        }
      }

      const bookingCode = `BK-${b.id}`;
      const isApproved = b.status === 'approved' || b.status === 'Approved';
      const isMissed = b.status === 'missed' || b.status === 'Missed Time Slot';
      const isCancelled = b.status === 'cancelled' || b.status === 'Cancelled' || b.status === 'rejected';

      let displayStatus = 'Waiting for Staff Approval';
      let staffApproval = 'Waiting for Approval';
      let trackerStep = 2;

      if (isApproved) {
        displayStatus = 'Approved';
        staffApproval = 'Approved';
        trackerStep = 4;
      } else if (isCancelled) {
        displayStatus = 'Cancelled';
        staffApproval = 'Rejected';
        trackerStep = 2;
      } else if (isMissed) {
        displayStatus = 'Missed Time Slot';
        staffApproval = 'Waiting for Approval';
        trackerStep = -1;
      } else if (b.status === 'completed') {
        displayStatus = 'Completed';
        staffApproval = 'Approved';
        trackerStep = 6;
      }

      const resolvedMaterial = resolveOrderedMaterialName(m, orderItem);
      const parsedDetails = (b.booking_details && typeof b.booking_details === 'object') ? b.booking_details : null;

      return {
        id: bookingCode,
        dbId: b.id,
        studentName: `Student (${b.student_id ? b.student_id.slice(0, 8) : 'Member'})`,
        studentId: b.student_id,
        dept: (parsedDetails && parsedDetails.department) || 'Engineering Lab Member',
        machineId: b.machine_id,
        machineName: (parsedDetails && parsedDetails.machine_display_name) || m.name || `Machine #${b.machine_id}`,
        material: resolvedMaterial,
        materialCost: linkedOrder ? Number(linkedOrder.total_amount) : 0,
        orderId: linkedOrder ? linkedOrder.id : null,
        quantity: orderItem ? Number(orderItem.quantity) : null,
        unitPrice: orderItem ? Number(orderItem.unit_price) : null,
        facultyGuide: 'Dr. Sarah Jenkins',
        projectTitle: b.project_purpose || 'Fab Lab Project Prototyping',
        bookingDetails: parsedDetails,
        date: dateStr,
        timeSlot: timeSlotStr,
        startTime: b.start_time,
        endTime: b.end_time,
        isEmergency: Boolean(parsedDetails && parsedDetails.is_emergency),
        facultyApproval: isMissed ? 'Waiting for Approval' : 'Not Required',
        staffApproval: staffApproval,
        status: displayStatus,
        dbStatus: b.status,
        trackerStep: trackerStep,
        tokenNumber: isApproved ? `FL-TKN-${b.id}` : null,
        createdAt: b.created_at
      };
    });

    state.bookings = mapped;
    renderSidebar();
    renderView();
  } catch (err) {
    console.error('❌ [FabLab Hub] Error in fetchSupabaseMasterBookings:', err);
  }
}

function openBookingWizard(machineId = null) {
  if (state.user.isBlockedForMissed) {
    showToast('You missed your previous booking. Please wait for Faculty Approval before booking again.', 'error');
    return;
  }

  // Ensure user is signed in with real Supabase Auth
  if (!state.isLoggedIn || !state.user?.uuid) {
    showToast('Please log in with your student account first.', 'error');
    const overlay = document.getElementById('login-overlay');
    if (overlay) overlay.style.display = 'flex';
    return;
  }

  state.wizard.currentStep = 1;
  const initialMachine = state.machines.find(m => String(m.id) === String(machineId)) || state.machines[0] || {};
  state.wizard.machineId = initialMachine.id || 2;

  // Initialize selected material defaults
  if (initialMachine.materials && initialMachine.materials.length > 0) {
    const firstMat = initialMachine.materials[0];
    state.wizard.materialId = firstMat.id;
    state.wizard.material = firstMat.name;
    state.wizard.materialPrice = Number(firstMat.price) || 0;
    state.wizard.materialUnit = firstMat.unit || 'gram';
    state.wizard.materialStock = firstMat.stock_quantity !== undefined ? Number(firstMat.stock_quantity) : 0;
    state.wizard.quantity = state.wizard.materialUnit.toLowerCase() === 'gram' ? 100 : 1;
  }

  // Default date to today if not set or in past
  const today = new Date().toISOString().split('T')[0];
  if (!state.wizard.date || state.wizard.date < today) {
    state.wizard.date = today;
  }

  const modal = document.getElementById('booking-modal');
  modal.classList.add('active');
  renderWizardStep();
}

function closeBookingModal() {
  document.getElementById('booking-modal').classList.remove('active');
}

function renderWizardStep() {
  const container = document.getElementById('wizard-step-content');
  const step = state.wizard.currentStep;

  for (let i = 1; i <= 5; i++) {
    const node = document.getElementById(`step-node-${i}`);
    node.classList.remove('active', 'completed');
    if (i === step) node.classList.add('active');
    else if (i < step) node.classList.add('completed');
  }

  if (step === 1) {
    const selectedMachine = state.machines.find(m => String(m.id) === String(state.wizard.machineId)) || state.machines[0];
    container.innerHTML = `
      <div style="margin-bottom: 20px;">
        <h4>Step 1: Select Equipment</h4>
        <p style="font-size: 13px; color: var(--text-muted);">Choose Fab Lab machine for your fabrication job.</p>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 24px;">
        ${state.machines.map(m => `
          <div class="slot-card ${String(m.id) === String(state.wizard.machineId) ? 'selected' : ''}" onclick="selectWizardMachine('${m.id}')">
            <strong>${m.name}</strong>
            <p style="font-size: 11px; color: var(--text-muted); margin-top: 4px;">${m.category}</p>
          </div>
        `).join('')}
      </div>

      ${selectedMachine ? `
        <div class="card" style="background: var(--bg-main); border: 1px solid var(--border-color); margin-bottom: 24px;">
          <div style="display: flex; gap: 20px; align-items: center;">
            <img src="${selectedMachine.image}" style="width: 130px; height: 90px; object-fit: cover; border-radius: 10px;">
            <div>
              <h4 style="font-size: 16px;">${selectedMachine.name}</h4>
              <p style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">${selectedMachine.description}</p>
            </div>
          </div>
        </div>
      ` : ''}

      <div style="display: flex; justify-content: flex-end;">
        <button class="btn btn-primary" onclick="nextWizardStep()">Next: Choose Material <i data-lucide="arrow-right"></i></button>
      </div>
    `;
  } else if (step === 2) {
    const selectedMachine = state.machines.find(m => String(m.id) === String(state.wizard.machineId)) || state.machines[0];
    const availableMaterials = selectedMachine.materials || [];

    // Ensure initial material selection is valid
    if (!state.wizard.materialId && availableMaterials.length > 0) {
      const firstMat = availableMaterials[0];
      state.wizard.materialId = firstMat.id;
      state.wizard.material = firstMat.name;
      state.wizard.materialPrice = Number(firstMat.price) || 0;
      state.wizard.materialUnit = firstMat.unit || 'unit';
      state.wizard.materialStock = firstMat.stock_quantity !== undefined ? Number(firstMat.stock_quantity) : 0;
      state.wizard.quantity = state.wizard.materialUnit.toLowerCase() === 'gram' ? 100 : 1;
    }

    const currentQty = state.wizard.quantity || (state.wizard.materialUnit === 'gram' ? 100 : 1);
    const totalEstCost = (state.wizard.materialPrice * currentQty).toFixed(2);

    container.innerHTML = `
      <div style="margin-bottom: 20px;">
        <h4>Step 2: Choose Material & Quantity (Stock Validated)</h4>
        <p style="font-size: 13px; color: var(--text-muted);">Select compatible material and required quantity for ${selectedMachine.name}.</p>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
        ${availableMaterials.map(mat => {
          const isSelected = String(mat.id) === String(state.wizard.materialId) || mat.name === state.wizard.material;
          const stock = mat.stock_quantity !== undefined ? Number(mat.stock_quantity) : 0;
          const isOutOfStock = stock <= 0;

          return `
            <div style="padding: 16px; border-radius: 12px; border: 2px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}; background: ${isSelected ? 'var(--primary-light)' : (isOutOfStock ? '#F9FAFB' : 'white')}; cursor: ${isOutOfStock ? 'not-allowed' : 'pointer'}; opacity: ${isOutOfStock ? '0.7' : '1'}; display: flex; justify-content: space-between; align-items: center; transition: all 0.2s;" onclick="handleMaterialCardClick('${mat.id}', '${mat.name}', ${mat.price}, '${mat.unit || 'unit'}', ${stock})">
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <strong style="color: ${isOutOfStock ? 'var(--text-muted)' : 'var(--text-dark)'};">${mat.name}</strong>
                  ${isOutOfStock ? `<span class="badge" style="background: #FEE2E2; color: #DC2626; font-size: 11px;">Out of Stock</span>` : `<span class="badge" style="background: #D1FAE5; color: #059669; font-size: 11px;">In Stock (${stock} ${mat.unit || ''})</span>`}
                </div>
                <p style="font-size: 12px; color: var(--text-muted); margin-top: 3px;">Unit: ${mat.size || mat.unit || 'Standard'}</p>
              </div>
              <strong style="color: var(--primary); font-size: 16px;">₹${mat.price} / ${mat.unit || 'unit'}</strong>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Quantity Selector & Live Cost Calculator (Requirement 2, 5, 7) -->
      <div style="padding: 18px; background: var(--bg-main); border-radius: 12px; border: 1px solid var(--border-color); margin-bottom: 24px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
          <div>
            <label class="form-label" style="margin-bottom: 2px; font-weight: 600;">Selected Material Quantity</label>
            <p style="font-size: 12px; color: var(--text-muted);">
              Available in inventory: <strong id="wiz-stock-indicator" style="color: ${state.wizard.materialStock > 0 ? '#059669' : '#DC2626'};">${state.wizard.materialStock} ${state.wizard.materialUnit}</strong>
            </p>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="number" id="wiz-material-qty" class="form-control" style="width: 120px; text-align: center; font-weight: 700; font-size: 15px;" min="1" max="${state.wizard.materialStock || 99999}" value="${currentQty}" oninput="updateWizardQuantity(this.value)">
            <span style="font-size: 13px; font-weight: 600; color: var(--text-muted);">${state.wizard.materialUnit}</span>
          </div>
        </div>

        <div style="margin-top: 14px; padding-top: 12px; border-top: 1px dashed var(--border-color); display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 13px; color: var(--text-muted);">Calculated Material Order Total:</span>
          <strong id="wiz-material-cost-display" style="color: var(--primary); font-size: 18px;">₹${totalEstCost}</strong>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between;">
        <button class="btn btn-outline" onclick="prevWizardStep()"><i data-lucide="arrow-left"></i> Back</button>
        <button class="btn btn-primary" onclick="saveStep2AndNext()">Next: Student Information <i data-lucide="arrow-right"></i></button>
      </div>
    `;
  } else if (step === 3) {
    container.innerHTML = `
      <div style="margin-bottom: 20px;">
        <h4>Step 3: Student Details & Emergency Option</h4>
        <p style="font-size: 13px; color: var(--text-muted);">Enter project information for lab approval.</p>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
        <div class="form-group">
          <label class="form-label">Student Name</label>
          <input type="text" class="form-control" value="${state.wizard.studentName}" readonly>
        </div>
        <div class="form-group">
          <label class="form-label">Student UUID</label>
          <input type="text" class="form-control" value="${state.user.uuid || state.wizard.enrollmentNo}" readonly style="font-size: 11px;">
        </div>
        <div class="form-group">
          <label class="form-label">Department</label>
          <input type="text" class="form-control" value="${state.wizard.dept}">
        </div>
        <div class="form-group">
          <label class="form-label">Faculty Guide</label>
          <input type="text" class="form-control" value="${state.wizard.facultyGuide}" readonly>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Project Title / Purpose <span style="color: #EF4444;">*</span></label>
        <input type="text" class="form-control" id="wiz-project-title" placeholder="e.g. Mechatronics Arm Prototyping" value="${state.wizard.projectTitle}">
      </div>

      <!-- Emergency Booking Checkbox Requirement -->
      <div style="margin-bottom: 20px; padding: 14px; background: #FEE2E2; border-radius: 10px; border: 1px solid #FCA5A5;">
        <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; font-size: 13px; font-weight: 700; color: #991B1B;">
          <input type="checkbox" id="wiz-emergency-check" ${state.wizard.isEmergency ? 'checked' : ''} onchange="state.wizard.isEmergency = this.checked">
          <span>☐ This is an Emergency Booking</span>
        </label>
        <p style="font-size: 11px; color: #7F1D1D; margin-top: 4px; margin-left: 24px;">
          Note: Emergency bookings go ONLY to Staff for immediate review and bypass Faculty approval.
        </p>
      </div>

      <div style="display: flex; justify-content: space-between;">
        <button class="btn btn-outline" onclick="prevWizardStep()"><i data-lucide="arrow-left"></i> Back</button>
        <button class="btn btn-primary" onclick="saveStep3AndNext()">Next: Schedule Time Slot <i data-lucide="arrow-right"></i></button>
      </div>
    `;
  } else if (step === 4) {
    const slots = [
      { time: '09:00 AM – 11:00 AM', status: 'available' },
      { time: '11:00 AM – 01:00 PM', status: 'booked' },
      { time: '02:00 PM – 04:00 PM', status: 'available' },
      { time: '04:00 PM – 06:00 PM', status: 'available' }
    ];

    const todayStr = new Date().toISOString().split('T')[0];

    container.innerHTML = `
      <div style="margin-bottom: 20px;">
        <h4>Step 4: Select Booking Date & Time Slot</h4>
        <p style="font-size: 13px; color: var(--text-muted);">Choose an available time slot for your session.</p>
      </div>

      <div class="form-group" style="max-width: 260px; margin-bottom: 20px;">
        <label class="form-label">Select Date <span style="color: #EF4444;">*</span></label>
        <input type="date" class="form-control" value="${state.wizard.date || todayStr}" min="${todayStr}" onchange="state.wizard.date = this.value">
      </div>

      <div class="slot-grid" style="margin-bottom: 24px;">
        ${slots.map(s => `
          <div class="slot-card ${s.status === 'booked' ? 'booked' : (state.wizard.timeSlot === s.time ? 'selected' : 'available')}" onclick="selectTimeSlot('${s.time}', '${s.status}')">
            <strong>${s.time}</strong>
            <p style="font-size: 11px; margin-top: 4px;">${s.status === 'booked' ? 'BUSY / BOOKED' : 'AVAILABLE'}</p>
          </div>
        `).join('')}
      </div>

      <div style="display: flex; justify-content: space-between;">
        <button class="btn btn-outline" onclick="prevWizardStep()"><i data-lucide="arrow-left"></i> Back</button>
        <button class="btn btn-primary" onclick="nextWizardStep()" ${!state.wizard.timeSlot ? 'disabled' : ''}>Next: Review Summary <i data-lucide="arrow-right"></i></button>
      </div>
    `;
  } else if (step === 5) {
    const selectedMachine = state.machines.find(m => String(m.id) === String(state.wizard.machineId)) || state.machines[0];
    const qty = state.wizard.quantity || (state.wizard.materialUnit === 'gram' ? 100 : 1);
    const orderTotal = (state.wizard.materialPrice * qty).toFixed(2);

    container.innerHTML = `
      <div style="margin-bottom: 20px;">
        <h4>Step 5: Review & Submit Booking & Material Order</h4>
        <p style="font-size: 13px; color: var(--text-muted);">Confirm details before saving booking and material order to Supabase database.</p>
      </div>

      <div class="card" style="background: var(--bg-main); border: 1px solid var(--border-color); margin-bottom: 24px;">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 13px;">
          <div>
            <p style="color: var(--text-muted);">Student Name:</p>
            <strong>${state.wizard.studentName}</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Student UUID:</p>
            <strong style="font-size: 11px; font-family: monospace;">${state.user.uuid || state.wizard.enrollmentNo}</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Equipment:</p>
            <strong>${selectedMachine.name} (ID: ${selectedMachine.id})</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Emergency Request:</p>
            <strong>${state.wizard.isEmergency ? 'YES (Staff Direct)' : 'No (Standard)'}</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Material Selected:</p>
            <strong>${state.wizard.material} (ID: ${state.wizard.materialId})</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Order Quantity & Unit Price:</p>
            <strong>${qty} ${state.wizard.materialUnit} @ ₹${state.wizard.materialPrice} / ${state.wizard.materialUnit}</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Material Order Total:</p>
            <strong style="color: var(--primary); font-size: 15px;">₹${orderTotal}</strong>
          </div>
          <div>
            <p style="color: var(--text-muted);">Scheduled Slot:</p>
            <strong>${state.wizard.date} (${state.wizard.timeSlot})</strong>
          </div>
          <div style="grid-column: 1 / -1;">
            <p style="color: var(--text-muted);">Project Purpose:</p>
            <strong>${state.wizard.projectTitle || 'Mechatronics Arm Prototyping'}</strong>
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between;">
        <button class="btn btn-outline" onclick="prevWizardStep()"><i data-lucide="arrow-left"></i> Back</button>
        <button class="btn btn-secondary" id="wiz-submit-btn" onclick="submitBookingWizard()"><i data-lucide="send"></i> Submit Booking & Material Order</button>
      </div>
    `;
  }

  if (window.lucide) {
    lucide.createIcons();
  }
}

function selectWizardMachine(mId) {
  state.wizard.machineId = mId;
  const m = state.machines.find(x => String(x.id) === String(mId)) || state.machines[0];
  if (m && m.materials && m.materials.length > 0) {
    const firstMat = m.materials[0];
    state.wizard.materialId = firstMat.id;
    state.wizard.material = firstMat.name;
    state.wizard.materialPrice = Number(firstMat.price) || 0;
    state.wizard.materialUnit = firstMat.unit || 'unit';
    state.wizard.materialStock = firstMat.stock_quantity !== undefined ? Number(firstMat.stock_quantity) : 0;
    state.wizard.quantity = state.wizard.materialUnit.toLowerCase() === 'gram' ? 100 : 1;
  }
  renderWizardStep();
}

function handleMaterialCardClick(matId, name, price, unit, stock) {
  if (stock <= 0) {
    showToast(`${name} is currently out of stock. Please choose an in-stock material or contact lab staff.`, 'error');
    return;
  }
  selectWizardMaterial(matId, name, price, unit, stock);
}

function selectWizardMaterial(matId, name, price, unit, stock) {
  state.wizard.materialId = matId;
  state.wizard.material = name;
  state.wizard.materialPrice = Number(price) || 0;
  state.wizard.materialUnit = unit || 'unit';
  state.wizard.materialStock = Number(stock) || 0;

  if (!state.wizard.quantity || state.wizard.quantity <= 0) {
    state.wizard.quantity = (unit && unit.toLowerCase() === 'gram') ? 100 : 1;
  }
  renderWizardStep();
}

function updateWizardQuantity(qty) {
  const parsed = parseFloat(qty);
  state.wizard.quantity = (!isNaN(parsed) && parsed > 0) ? parsed : 0;

  const costEl = document.getElementById('wiz-material-cost-display');
  if (costEl) {
    const total = (state.wizard.materialPrice * (state.wizard.quantity || 0)).toFixed(2);
    costEl.innerText = `₹${total}`;
  }
}

function saveStep2AndNext() {
  if (!state.wizard.materialId) {
    showToast('Please select a compatible material.', 'error');
    return;
  }

  const qty = Number(state.wizard.quantity);
  if (isNaN(qty) || qty <= 0) {
    showToast('Please enter a valid material quantity (greater than 0).', 'error');
    return;
  }

  if (state.wizard.materialStock !== undefined && qty > state.wizard.materialStock) {
    showToast(`Requested quantity (${qty} ${state.wizard.materialUnit}) exceeds available stock (${state.wizard.materialStock} ${state.wizard.materialUnit}).`, 'error');
    return;
  }

  nextWizardStep();
}

function selectTimeSlot(time, status) {
  if (status === 'booked') {
    showToast('This time slot is unavailable. Please choose another available slot.', 'error');
    return;
  }
  state.wizard.timeSlot = time;
  renderWizardStep();
}

function saveStep3AndNext() {
  const titleInput = document.getElementById('wiz-project-title');
  if (titleInput) {
    state.wizard.projectTitle = titleInput.value.trim();
  }
  if (!state.wizard.projectTitle) {
    showToast('Please enter your project title / purpose.', 'error');
    return;
  }
  nextWizardStep();
}

function nextWizardStep() {
  if (state.wizard.currentStep < 5) {
    state.wizard.currentStep++;
    renderWizardStep();
  }
}

function prevWizardStep() {
  if (state.wizard.currentStep > 1) {
    state.wizard.currentStep--;
    renderWizardStep();
  }
}

// Requirement 1-9: Real Supabase public.bookings & public.material_orders persistence
async function submitBookingWizard() {
  // Requirement 8: Prevent duplicate bookings & order submissions on repeated clicks
  if (isSubmittingBooking) {
    console.warn('⚠️ [FabLab Hub] Booking submission already in progress. Ignoring duplicate click.');
    return;
  }

  // Check Supabase Client availability
  if (!window.supabaseClient) {
    showToast('Database client is not available. Please refresh the page and try again.', 'error');
    return;
  }

  // Requirement 1: Get the currently authenticated user using supabaseClient.auth.getUser()
  let authUser = null;
  try {
    const { data: authData, error: authError } = await window.supabaseClient.auth.getUser();
    if (authError || !authData?.user) {
      console.warn('⚠️ [FabLab Hub] getUser() error or unauthenticated user:', authError);
      showToast('You must be signed in with a student account to book a machine.', 'error');
      const overlay = document.getElementById('login-overlay');
      if (overlay) overlay.style.display = 'flex';
      return;
    }
    authUser = authData.user;
  } catch (err) {
    console.error('❌ [FabLab Hub] Error checking authenticated user:', err);
    showToast('Authentication check failed. Please log in again.', 'error');
    return;
  }

  // Requirement 4: Use the actual authenticated user's UUID as student_id
  const studentUuid = authUser.id;
  if (!studentUuid) {
    showToast('Missing authenticated student UUID. Please log in again.', 'error');
    return;
  }

  // 1. Validate Machine selection
  const machineIdRaw = state.wizard.machineId;
  const machineId = parseInt(machineIdRaw, 10);
  if (isNaN(machineId)) {
    showToast('Please select a valid machine in Step 1.', 'error');
    state.wizard.currentStep = 1;
    renderWizardStep();
    return;
  }

  const selectedMachine = state.machines.find(m => String(m.id) === String(machineIdRaw));
  if (!selectedMachine) {
    showToast('Selected machine is not recognized. Please choose from catalog.', 'error');
    state.wizard.currentStep = 1;
    renderWizardStep();
    return;
  }

  // 2. Validate Material selection & live stock (Requirement 7)
  const materialIdRaw = state.wizard.materialId;
  const materialId = materialIdRaw ? parseInt(materialIdRaw, 10) : null;
  const quantity = Number(state.wizard.quantity);

  if (!materialId || isNaN(materialId)) {
    showToast('Please select a material in Step 2.', 'error');
    state.wizard.currentStep = 2;
    renderWizardStep();
    return;
  }

  if (isNaN(quantity) || quantity <= 0) {
    showToast('Please enter a valid material quantity (greater than 0).', 'error');
    state.wizard.currentStep = 2;
    renderWizardStep();
    return;
  }

  // 3. Query live material record from Supabase for fresh price and stock validation
  let liveMaterial = null;
  try {
    const { data: matData, error: matErr } = await window.supabaseClient
      .from('materials')
      .select('id, name, unit, price, stock_quantity, active')
      .eq('id', materialId)
      .single();

    if (matErr || !matData) {
      console.warn('⚠️ [FabLab Hub] Material lookup error:', matErr);
      showToast('Selected material was not found in the database. Please select an available material.', 'error');
      state.wizard.currentStep = 2;
      renderWizardStep();
      return;
    }

    if (matData.active === false) {
      showToast(`${matData.name} is currently inactive in the inventory.`, 'error');
      state.wizard.currentStep = 2;
      renderWizardStep();
      return;
    }

    const availableStock = matData.stock_quantity !== undefined ? Number(matData.stock_quantity) : 0;
    if (availableStock < quantity) {
      showToast(`Insufficient stock for ${matData.name}. Available: ${availableStock} ${matData.unit || ''}, Requested: ${quantity}.`, 'error');
      state.wizard.materialStock = availableStock;
      state.wizard.currentStep = 2;
      renderWizardStep();
      return;
    }

    liveMaterial = matData;
  } catch (err) {
    console.error('❌ [FabLab Hub] Material verification error:', err);
    showToast('Failed to verify material stock with database. Please try again.', 'error');
    return;
  }

  // 4. Calculate exact unit price & total amount (Requirement 5 & 6)
  const unitPrice = Number(liveMaterial.price) || 0;
  const totalAmount = Math.round(quantity * unitPrice * 100) / 100;

  // 5. Validate Schedule and Project Purpose
  if (!state.wizard.date) {
    showToast('Please select a booking date in Step 4.', 'error');
    state.wizard.currentStep = 4;
    renderWizardStep();
    return;
  }

  if (!state.wizard.timeSlot) {
    showToast('Please select an available time slot in Step 4.', 'error');
    state.wizard.currentStep = 4;
    renderWizardStep();
    return;
  }

  const timestamps = calculateBookingTimestamps(state.wizard.date, state.wizard.timeSlot);
  if (!timestamps) {
    showToast('Invalid date or time slot format. Please re-select your slot in Step 4.', 'error');
    state.wizard.currentStep = 4;
    renderWizardStep();
    return;
  }

  const projectPurpose = (state.wizard.projectTitle || '').trim() || 'Fab Lab Project Prototyping';
  const bookingStatus = 'pending'; // Database check constraint requires 'pending'

  // Requirement 8: Set flag and update UI to prevent repeated clicks
  isSubmittingBooking = true;
  const submitBtn = document.getElementById('wiz-submit-btn');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i data-lucide="loader" class="animate-spin"></i> Saving Booking & Material Order...';
    if (window.lucide) lucide.createIcons();
  }

  let dbBookingId = null;
  let dbOrderId = null;
  let serverUnitPrice = unitPrice;
  let serverTotalAmount = totalAmount;

  try {
    console.log('📡 [FabLab Hub] Executing atomic RPC create_booking_with_material_order...');

    // Primary & authoritative transactional database function (Requirements 1-6)
    const { data: rpcData, error: rpcError } = await window.supabaseClient.rpc('create_booking_with_material_order', {
      p_student_id: studentUuid,
      p_machine_id: machineId,
      p_start_time: timestamps.start_time,
      p_end_time: timestamps.end_time,
      p_project_purpose: projectPurpose,
      p_booking_status: bookingStatus,
      p_material_id: liveMaterial.id,
      p_quantity: quantity
    });

    if (rpcError) {
      console.error('❌ [FabLab Hub] Atomic RPC transaction error:', rpcError);
      throw new Error(rpcError.message || 'Booking submission failed. Please try again.');
    }

    if (!rpcData || !rpcData.booking_id) {
      throw new Error('Database did not return a valid booking ID.');
    }

    dbBookingId = rpcData.booking_id;
    dbOrderId = rpcData.order_id;
    if (rpcData.unit_price !== undefined && rpcData.unit_price !== null) {
      serverUnitPrice = Number(rpcData.unit_price);
    }
    if (rpcData.total_amount !== undefined && rpcData.total_amount !== null) {
      serverTotalAmount = Number(rpcData.total_amount);
    }

    console.log('🎉 [FabLab Hub] Atomic RPC transaction succeeded!', rpcData);

    // Success Confirmation
    const bookingCode = `BK-${dbBookingId}`;
    const orderCode = `ORD-${dbOrderId || 'CONFIRMED'}`;

    console.log(`🎉 [FabLab Hub] Both Booking ${bookingCode} and Material Order ${orderCode} successfully saved in Supabase!`);
    showToast(`Booking ${bookingCode} & Material Order confirmed! Total: ₹${serverTotalAmount.toFixed(2)}`, 'info');

    // Create frontend booking object for immediate UI reactivity
    const newBooking = {
      id: bookingCode,
      dbId: dbBookingId,
      studentName: state.user.name || state.wizard.studentName,
      studentId: studentUuid,
      dept: state.user.dept || state.wizard.dept,
      machineId: machineId,
      machineName: selectedMachine.name,
      material: liveMaterial.name,
      materialId: liveMaterial.id,
      materialCost: serverTotalAmount,
      orderId: dbOrderId,
      quantity: quantity,
      unitPrice: serverUnitPrice,
      materialUnit: liveMaterial.unit || 'unit',
      facultyGuide: state.wizard.facultyGuide || 'Dr. Sarah Jenkins',
      projectTitle: projectPurpose,
      date: state.wizard.date,
      timeSlot: state.wizard.timeSlot,
      startTime: timestamps.start_time,
      endTime: timestamps.end_time,
      isEmergency: state.wizard.isEmergency,
      facultyApproval: state.wizard.isEmergency ? 'Bypassed' : 'Not Required',
      staffApproval: 'Waiting for Approval',
      status: 'Waiting for Staff Approval',
      dbStatus: 'pending',
      trackerStep: 2,
      tokenNumber: null,
      createdAt: new Date().toISOString()
    };

    state.bookings.unshift(newBooking);

    // Add alert to notifications drawer
    state.notifications.unshift({
      id: Date.now(),
      title: 'Booking & Material Order Confirmed',
      message: `Your booking ${bookingCode} for ${newBooking.machineName} with material order (${quantity} ${liveMaterial.unit} of ${liveMaterial.name} for ₹${serverTotalAmount.toFixed(2)}) was successfully saved in Supabase.`,
      time: 'Just now',
      read: false
    });

    closeBookingModal();
    renderView();
  } catch (err) {
    console.error('❌ [FabLab Hub] Booking & Order Submission error:', err);

    let errorMsg = err.message || 'Failed to submit booking and material order.';
    if (err.message && err.message.includes('42501')) {
      errorMsg = 'Row Level Security policy prevented saving material order. Please ensure RLS policies for material_orders are configured.';
    }

    showToast(`Submission Failed: ${errorMsg}`, 'error');
  } finally {
    isSubmittingBooking = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnHtml || '<i data-lucide="send"></i> Submit Booking & Material Order';
      if (window.lucide) lucide.createIcons();
    }
  }
}

/* ==========================================================================
   TOKEN & QR CODE MODAL PASS
   ========================================================================== */
function showTokenModal(bookingId) {
  const b = state.bookings.find(x => x.id === bookingId);
  if (!b || b.status !== 'Approved') {
    showToast('No active access token available for pending, rejected, or cancelled bookings.', 'error');
    return;
  }

  const modal = document.getElementById('token-modal');
  const body = document.getElementById('token-card-body');
  const tokenCode = b.tokenNumber || (b.dbId ? `FL-TKN-${b.dbId}` : 'FL-TKN-PENDING');

  body.innerHTML = `
    <div class="token-header">
      <div>
        <h3 style="color: white; font-size: 18px;">FabLab Access Token Pass</h3>
        <p style="font-size: 11px; opacity: 0.7;">Token ID: ${escapeHtml(tokenCode)}</p>
      </div>
      <button class="btn btn-outline btn-sm" style="color: white; border-color: rgba(255,255,255,0.3);" onclick="closeTokenModal()">
        <i data-lucide="x"></i>
      </button>
    </div>

    <div class="token-qr-section">
      <div class="qr-box">
        <svg width="90" height="90" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <rect width="100" height="100" fill="white"/>
          <rect x="10" y="10" width="30" height="30" fill="#1E2139"/>
          <rect x="15" y="15" width="20" height="20" fill="white"/>
          <rect x="20" y="20" width="10" height="10" fill="#5B5FEF"/>
          
          <rect x="60" y="10" width="30" height="30" fill="#1E2139"/>
          <rect x="65" y="15" width="20" height="20" fill="white"/>
          <rect x="70" y="20" width="10" height="10" fill="#5B5FEF"/>
          
          <rect x="10" y="60" width="30" height="30" fill="#1E2139"/>
          <rect x="15" y="65" width="20" height="20" fill="white"/>
          <rect x="20" y="70" width="10" height="10" fill="#5B5FEF"/>
          
          <rect x="50" y="50" width="15" height="15" fill="#00C2A8"/>
          <rect x="70" y="70" width="15" height="15" fill="#1E2139"/>
        </svg>
      </div>
      <div>
        <h4 style="color: white; font-size: 16px;">${escapeHtml(b.studentName)}</h4>
        <p style="font-size: 12px; opacity: 0.85; margin-top: 2px;">${escapeHtml(b.machineName)}</p>
        <p style="font-size: 11px; opacity: 0.75; margin-top: 4px;">Slot: ${escapeHtml(b.date)} • ${escapeHtml(b.timeSlot)}</p>
        <p style="font-size: 11px; opacity: 0.75; margin-top: 2px;">Material: ${escapeHtml(b.material)}${b.quantity ? ` (${b.quantity})` : ''}</p>
        <span class="badge badge-approved" style="margin-top: 8px;">VERIFIED ACCESS TOKEN</span>
      </div>
    </div>
  `;

  modal.classList.add('active');
  lucide.createIcons();
}

function closeTokenModal() {
  document.getElementById('token-modal').classList.remove('active');
}

/* ==========================================================================
   MACHINE DETAILS PAGE MODAL (WITH LIVE STATUS & NEXT AVAILABLE TIME)
   ========================================================================== */
function viewMachineDetails(machineId) {
  const m = state.machines.find(x => String(x.id) === String(machineId));
  if (!m) return;

  const modal = document.getElementById('machine-detail-modal');
  document.getElementById('machine-modal-title').innerText = m.name;
  
  let badgeClass = 'badge-available';
  let badgeIcon = '🟢';
  if (m.liveStatus === 'Booked') { badgeClass = 'badge-booked'; badgeIcon = '🟡'; }
  else if (m.liveStatus === 'Under Repair') { badgeClass = 'badge-repair'; badgeIcon = '🔧'; }
  else if (m.liveStatus === 'Not Working') { badgeClass = 'badge-not-working'; badgeIcon = '🔴'; }

  document.getElementById('machine-modal-body').innerHTML = `
    <img src="${m.image}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 12px; margin-bottom: 20px;">
    
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <span class="badge ${badgeClass}">${badgeIcon} Live Status: ${m.liveStatus}</span>
      <span style="font-size: 12px; color: var(--text-muted);">Next Available: <strong>${m.nextAvailableTime}</strong></span>
    </div>

    <p style="font-size: 14px; color: var(--text-dark); margin-bottom: 16px;">${m.description}</p>

    <!-- Allowed vs Restricted Substrates -->
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0;">
      <div style="padding: 14px; background: var(--primary-light); border-radius: 10px;">
        <h5 style="color: var(--primary); margin-bottom: 6px;"><i data-lucide="check-circle-2"></i> Allowed Materials</h5>
        <ul style="font-size: 12px; padding-left: 18px; color: var(--text-dark);">
          ${m.allowedMaterials.map(mat => `<li>${mat}</li>`).join('')}
        </ul>
      </div>
      <div style="padding: 14px; background: #FEE2E2; border-radius: 10px;">
        <h5 style="color: #DC2626; margin-bottom: 6px;"><i data-lucide="alert-triangle"></i> Restricted Materials</h5>
        <ul style="font-size: 12px; padding-left: 18px; color: #991B1B;">
          ${m.restrictedMaterials.map(mat => `<li>${mat}</li>`).join('')}
        </ul>
      </div>
    </div>

    <!-- Material Price List (Rupees ₹ Per Gram / Unit) -->
    <div style="margin-bottom: 20px; padding: 14px; background: var(--bg-main); border-radius: 10px;">
      <h5 style="margin-bottom: 8px;"><i data-lucide="indian-rupee" style="color: var(--primary);"></i> Material Price List (₹)</h5>
      <table style="width: 100%; font-size: 12px; border-collapse: collapse;">
        <thead>
          <tr style="text-align: left; border-bottom: 1px solid var(--border-color);">
            <th style="padding: 6px;">Material Name</th>
            <th style="padding: 6px;">Unit Size</th>
            <th style="padding: 6px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${m.materials.map(mat => `
            <tr>
              <td style="padding: 6px;">${mat.name}</td>
              <td style="padding: 6px;">${mat.size || mat.unit || "Standard"}</td>
              <td style="padding: 6px;"><strong>₹${mat.price} ${mat.unit}</strong></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div style="margin-bottom: 20px; font-size: 12px; color: var(--text-muted);">
      <div><strong>Person Responsible:</strong> ${m.personResponsible}</div>
      <div><strong>Last Calibration:</strong> ${m.lastMaintenanceDate}</div>
    </div>

    <div style="margin-bottom: 20px;">
      <h4>Safety Instructions</h4>
      <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">${m.safetyInstructions}</p>
    </div>

    <div style="display: flex; justify-content: flex-end;">
      <button class="btn btn-primary" ${m.liveStatus === 'Under Repair' || m.liveStatus === 'Not Working' ? 'disabled' : ''} onclick="closeMachineModal(); openBookingWizard('${m.id}');">
        Book Machine
      </button>
    </div>
  `;

  modal.classList.add('active');
  lucide.createIcons();
}

function closeMachineModal() {
  document.getElementById('machine-detail-modal').classList.remove('active');
}

/* ==========================================================================
   USER PROFILE & ACCOUNT SETTINGS MODAL
   ========================================================================== */
function openProfileModal() {
  const modal = document.getElementById('profile-modal');
  switchProfileTab('view');
  modal.classList.add('active');
}

function closeProfileModal() {
  document.getElementById('profile-modal').classList.remove('active');
}

function switchProfileTab(tabName) {
  state.activeProfileTab = tabName;
  document.querySelectorAll('.profile-tab-btn').forEach(btn => btn.classList.remove('active'));
  document.getElementById(`tab-btn-${tabName}`).classList.add('active');

  const content = document.getElementById('profile-tab-content');
  const u = state.user;

  if (tabName === 'view') {
    content.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 14px; font-size: 13px;">
        <div style="display: flex; align-items: center; gap: 16px; padding: 14px; background: var(--bg-main); border-radius: 12px;">
          <div class="user-avatar" style="width: 50px; height: 50px; font-size: 20px;">${u.avatar}</div>
          <div>
            <h4 style="font-size: 16px;">${u.name}</h4>
            <span class="user-role-badge" style="margin-top: 2px;">${state.currentRole.toUpperCase()}</span>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 10px;">
          <div><span style="color: var(--text-muted);">User ID:</span><br><strong>${u.id}</strong></div>
          <div><span style="color: var(--text-muted);">Email Address:</span><br><strong>${u.email}</strong></div>
          <div><span style="color: var(--text-muted);">Department:</span><br><strong>${u.dept}</strong></div>
          <div><span style="color: var(--text-muted);">Contact Number:</span><br><strong>${u.phone}</strong></div>
        </div>

        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end;">
          <button class="btn btn-danger btn-sm" onclick="handleLogout()"><i data-lucide="log-out"></i> Logout</button>
        </div>
      </div>
    `;
  } else if (tabName === 'edit') {
    content.innerHTML = `
      <form onsubmit="handleProfileUpdate(event)">
        <div class="form-group">
          <label class="form-label">Full Name</label>
          <input type="text" class="form-control" id="edit-name" value="${u.name}">
        </div>
        <div class="form-group">
          <label class="form-label">Email Address</label>
          <input type="email" class="form-control" id="edit-email" value="${u.email}">
        </div>
        <div class="form-group">
          <label class="form-label">Contact Number</label>
          <input type="text" class="form-control" id="edit-phone" value="${u.phone}">
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-outline" onclick="switchProfileTab('view')">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `;
  } else if (tabName === 'password') {
    content.innerHTML = `
      <form onsubmit="handlePasswordChange(event)">
        <div class="form-group">
          <label class="form-label">Current Password</label>
          <input type="password" class="form-control" placeholder="••••••••" required>
        </div>
        <div class="form-group">
          <label class="form-label">New Password</label>
          <input type="password" class="form-control" id="profile-new-password" placeholder="••••••••" required>
        </div>
        <div class="form-group">
          <label class="form-label">Confirm New Password</label>
          <input type="password" class="form-control" id="profile-confirm-password" placeholder="••••••••" required>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-outline" onclick="switchProfileTab('view')">Cancel</button>
          <button type="submit" class="btn btn-primary">Update Password</button>
        </div>
      </form>
    `;
  }

  lucide.createIcons();
}

function handleProfileUpdate(e) {
  e.preventDefault();
  state.user.name = document.getElementById('edit-name').value;
  state.user.email = document.getElementById('edit-email').value;
  state.user.phone = document.getElementById('edit-phone').value;

  document.getElementById('nav-user-name').innerText = state.user.name;
  document.getElementById('user-display-name').innerText = state.user.name;
  showToast('Profile updated successfully.');
  switchProfileTab('view');
}

async function handlePasswordChange(e) {
  e.preventDefault();
  const newPass = document.getElementById('profile-new-password')?.value || '';
  const confirmPass = document.getElementById('profile-confirm-password')?.value || '';

  if (!newPass || newPass.length < 6) {
    showToast('Password must be at least 6 characters long.', 'error');
    return;
  }
  if (newPass !== confirmPass) {
    showToast('Passwords do not match.', 'error');
    return;
  }

  if (window.supabaseClient && state.isLoggedIn) {
    try {
      const { data, error } = await window.supabaseClient.auth.updateUser({
        password: newPass
      });
      if (error) {
        showToast(error.message, 'error');
        return;
      }
      showToast('Password updated in Supabase successfully!');
      switchProfileTab('view');
      return;
    } catch (err) {
      showToast(err.message || 'Error updating password', 'error');
      return;
    }
  }

  showToast('Password changed successfully.');
  switchProfileTab('view');
}

/* ==========================================================================
   NOTIFICATIONS & MESSAGES HELPERS
   ========================================================================== */
function refreshStudentNotifications(bookingsList = state.bookings) {
  if (state.currentRole !== 'student') return;
  const prefs = state.studentSettings || {
    requestUpdates: true,
    approvalUpdates: true,
    upcomingReminders: true
  };

  const userNotifs = [];
  const nowMs = Date.now();

  (bookingsList || []).forEach((b, idx) => {
    const dbStatus = String(b.dbStatus || '').toLowerCase();
    const status = String(b.status || '');
    const timeLabel = b.createdAt ? new Date(b.createdAt).toLocaleDateString() : 'Recent';

    if (prefs.upcomingReminders && (status === 'Approved' || dbStatus === 'approved') && b.startTime) {
      const startMs = new Date(b.startTime).getTime();
      if (!Number.isNaN(startMs) && startMs > nowMs) {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-rem`,
          title: 'Upcoming Booking Reminder',
          message: `${b.machineName} reserved for ${b.date} (${b.timeSlot}).`,
          time: b.date || timeLabel,
          read: false
        });
      }
    }

    if (prefs.approvalUpdates) {
      if (status === 'Approved' || dbStatus === 'approved') {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-app`,
          title: 'Booking Approved',
          message: `Your booking ${b.id} for ${b.machineName} was approved by Staff.`,
          time: timeLabel,
          read: false
        });
      } else if (status === 'Rejected' || dbStatus === 'rejected') {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-rej`,
          title: 'Booking Rejected',
          message: `Your booking ${b.id} for ${b.machineName} was rejected by Staff.`,
          time: timeLabel,
          read: false
        });
      } else if (status === 'Cancelled' || dbStatus === 'cancelled') {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-can`,
          title: 'Booking Cancelled',
          message: `Your booking ${b.id} for ${b.machineName} was cancelled.`,
          time: timeLabel,
          read: false
        });
      }
    }

    if (prefs.requestUpdates) {
      if (status === 'Waiting for Staff Approval' || dbStatus === 'pending') {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-pen`,
          title: 'Booking Submitted',
          message: `Your booking ${b.id} for ${b.machineName} is pending staff approval.`,
          time: timeLabel,
          read: false
        });
      } else if (status === 'Missed Time Slot' || dbStatus === 'missed') {
        userNotifs.push({
          id: `notif-${b.dbId || idx}-mis`,
          title: 'Missed Booking Alert',
          message: `You missed your booking ${b.id} for ${b.machineName}. Clearance required.`,
          time: timeLabel,
          read: false
        });
      }
    }
  });

  state.notifications = userNotifs;
  updateNotificationBadge();
}

function updateNotificationBadge() {
  const dot = document.getElementById('notif-dot');
  if (!dot) return;
  if (state.currentRole === 'student' && state.studentSettings) {
    const s = state.studentSettings;
    if (!s.requestUpdates && !s.approvalUpdates && !s.upcomingReminders) {
      dot.style.display = 'none';
      return;
    }
  }
  const unreadCount = (state.notifications || []).filter(n => !n.read).length;
  dot.style.display = unreadCount > 0 ? 'block' : 'none';
}

function toggleNotifications() {
  const modal = document.getElementById('notif-modal');
  const body = document.getElementById('notif-list-body');

  if (!state.notifications || state.notifications.length === 0) {
    body.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); padding: 36px 16px;">
        <i data-lucide="bell-off" style="width: 36px; height: 36px; opacity: 0.4; margin-bottom: 8px;"></i>
        <p style="font-size: 14px; font-weight: 600; color: var(--text-main);">No notifications yet</p>
        <p style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Updates on your machine bookings and material orders will appear here.</p>
      </div>
    `;
  } else {
    body.innerHTML = state.notifications.map(n => `
      <div style="padding: 12px; background: var(--bg-main); border-radius: 8px; border-left: 3px solid var(--primary);">
        <strong>${n.title}</strong>
        <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">${n.message}</p>
        <span style="font-size: 10px; color: var(--text-light); margin-top: 4px; display: block;">${n.time}</span>
      </div>
    `).join('');
  }

  modal.classList.toggle('active');
  const dot = document.getElementById('notif-dot');
  if (dot) dot.style.display = 'none';
  if (window.lucide) lucide.createIcons();
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i data-lucide="info"></i> ${msg}`;
  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.remove();
  }, 4000);
}

function handleGlobalSearch(event) {
  state.searchQuery = (event.target.value || '').trim().toLowerCase();
  renderView();
}
