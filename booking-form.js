/**
 * FabLab Hub – Student Machine Catalog, Separate Machine Booking Page,
 * and Centered Student Details Popup
 */

const ASSIGNMENT_TIME_SLOTS = [
  '09:00 AM – 11:00 AM',
  '11:00 AM – 01:00 PM',
  '02:00 PM – 04:00 PM',
  '04:00 PM – 06:00 PM'
];

const ALLOWED_ATTACHMENT_EXTENSIONS = ['.pdf', '.stl', '.dxf', '.ai'];
const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

// Build exact 3-category catalog mapped onto existing Supabase machine records
function getFabLabCatalog() {
  const dbMachines = Array.isArray(state.machines) ? state.machines : [];

  const findDb = (idMatch, keyword) => {
    return (
      dbMachines.find(m => String(m.id) === String(idMatch)) ||
      dbMachines.find(m => (m.name || '').toLowerCase().includes(keyword)) ||
      null
    );
  };

  const dbLaser = findDb(3, 'laser');
  const db3dFleet = findDb(2, '3d printer');
  const dbCncRouter = findDb(4, 'cnc router');

  const buildEntry = ({
    catalogKey,
    categoryKey,
    categoryLabel,
    room,
    name,
    quantity,
    dbRecord,
    image,
    description
  }) => {
    const hasDbId = Boolean(dbRecord && !isNaN(parseInt(dbRecord.id, 10)));
    const rawStatus = hasDbId
      ? String(dbRecord.status || dbRecord.liveStatus || 'available').toLowerCase().trim()
      : 'unregistered';

    let statusLabel = 'Unavailable';
    let statusClass = 'badge-not-working';
    let bookable = false;

    if (!hasDbId) {
      statusLabel = 'Unavailable (Not in DB)';
      statusClass = 'badge-not-working';
      bookable = false;
    } else if (rawStatus === 'available') {
      statusLabel = 'Available';
      statusClass = 'badge-available';
      bookable = true;
    } else if (rawStatus === 'booked') {
      statusLabel = 'Booked';
      statusClass = 'badge-booked';
      bookable = true;
    } else if (rawStatus === 'maintenance' || rawStatus === 'under repair' || rawStatus === 'waiting for maintenance') {
      statusLabel = 'Under Maintenance';
      statusClass = 'badge-repair';
      bookable = false;
    } else {
      statusLabel = 'Unavailable';
      statusClass = 'badge-not-working';
      bookable = false;
    }

    return {
      catalogKey,
      categoryKey,
      categoryLabel,
      room,
      name,
      quantity,
      dbId: hasDbId ? dbRecord.id : null,
      image,
      description,
      rawStatus,
      statusLabel,
      statusClass,
      bookable
    };
  };

  // Category 1: CO2 Laser Room (1 Machine)
  const co2Laser = [
    buildEntry({
      catalogKey: 'co2-laser-1',
      categoryKey: 'co2_laser',
      categoryLabel: 'CO2 Laser Room',
      room: 'CO2 Laser Room',
      name: 'Laser Cutter',
      quantity: 1,
      dbRecord: dbLaser,
      image: 'images/laser-cutter-real.jpg',
      description: 'CO2 laser cutting and engraving machine for acrylic, wood, leather, and cardboard.'
    })
  ];

  // Category 2: CNC & Fabrication Room (4 Machines)
  const cncAndFab = [
    buildEntry({
      catalogKey: 'cnc-milling-1',
      categoryKey: 'cnc_fab',
      categoryLabel: 'CNC & Fabrication Room',
      room: 'CNC & Fabrication Room',
      name: 'Milling Machine',
      quantity: 1,
      dbRecord: null,
      image: 'images/milling-machine-real.jpg',
      description: 'Precision milling machine for mechanical and engineering fabrication tasks.'
    }),
    buildEntry({
      catalogKey: 'cnc-router-1',
      categoryKey: 'cnc_fab',
      categoryLabel: 'CNC & Fabrication Room',
      room: 'CNC & Fabrication Room',
      name: 'CNC Router',
      quantity: 1,
      dbRecord: dbCncRouter,
      image: 'images/cnc-router-real.jpg',
      description: 'CNC router for cutting and contouring wood, boards, and soft metals.'
    }),
    buildEntry({
      catalogKey: 'vacuum-forming-1',
      categoryKey: 'cnc_fab',
      categoryLabel: 'CNC & Fabrication Room',
      room: 'CNC & Fabrication Room',
      name: 'Vacuum Forming Machine',
      quantity: 1,
      dbRecord: null,
      image: 'images/vacuum-forming-real.jpg',
      description: 'Thermoforming machine for shaping plastic sheets over moulds.'
    }),
    buildEntry({
      catalogKey: 'thermocol-cutter-1',
      categoryKey: 'cnc_fab',
      categoryLabel: 'CNC & Fabrication Room',
      room: 'CNC & Fabrication Room',
      name: 'Thermocol Cutter',
      quantity: 1,
      dbRecord: null,
      image: 'images/thermocol-cutter-real.jpg',
      description: 'Hot-wire foam cutter for shaping thermocol models and prototypes.'
    })
  ];

  // Category 3: 3D Printing Room (Single option: 3D Printer, Total Quantity: 6)
  const printers3D = [
    buildEntry({
      catalogKey: '3d-printer-1',
      categoryKey: '3d_printing',
      categoryLabel: '3D Printing Room',
      room: '3D Printing Room',
      name: '3D Printer',
      quantity: 6,
      dbRecord: db3dFleet,
      image: 'images/3d-printer-real.jpg',
      description: '3D printing machines available for student prototypes and academic projects.'
    })
  ];

  const all = [...co2Laser, ...cncAndFab, ...printers3D];
  const categories = [
    {
      key: 'co2_laser',
      name: 'CO2 Laser Room',
      room: 'CO2 Laser Room',
      image: 'images/laser-cutter-real.jpg',
      shortDesc: 'Laser Cutter for precision cutting and engraving (Quantity: 1).',
      items: co2Laser
    },
    {
      key: 'cnc_fab',
      name: 'CNC & Fabrication Room',
      room: 'CNC & Fabrication Room',
      image: 'images/cnc-router-real.jpg',
      shortDesc: 'Milling Machine, CNC Router, Vacuum Forming Machine, and Thermocol Cutter.',
      items: cncAndFab
    },
    {
      key: '3d_printing',
      name: '3D Printing Room',
      room: '3D Printing Room',
      image: 'images/3d-printer-real.jpg',
      shortDesc: '3D Printer booking for prototypes and academic models (Total Quantity: 6).',
      items: printers3D
    }
  ];

  return { all, categories };
}

// Draft state preserved across Machine Booking Page and Student Details Popup
const studentBookingDraft = {
  catalogKey: null,
  date: '',
  timeSlot: '',
  studentName: '',
  enrollmentId: '',
  courseSpecialization: '',
  facultyName: '',
  assignmentTitle: '',
  requirementsDesc: '',
  attachmentFile: null,
  attachmentName: '',
  attachmentSizeBytes: 0,
  attachmentError: '',
  studentDetailsConfirmed: false,
  feedbackMessage: '',
  feedbackType: '' // 'success' | 'error' | ''
};

function openMachineBookingPage(catalogKey) {
  if (!state.isLoggedIn || !state.user?.uuid) {
    showToast('Please log in with your student account first.', 'error');
    const overlay = document.getElementById('login-overlay');
    if (overlay) overlay.style.display = 'flex';
    return;
  }

  const catalog = getFabLabCatalog();
  const machine =
    catalog.all.find(item => item.catalogKey === String(catalogKey)) ||
    catalog.all.find(item => item.dbId !== null && String(item.dbId) === String(catalogKey)) ||
    catalog.all[0];

  if (!machine) return;

  const today = formatLocalDateYMD(new Date());
  const isNewMachine = studentBookingDraft.catalogKey !== machine.catalogKey;

  studentBookingDraft.catalogKey = machine.catalogKey;
  if (!studentBookingDraft.date || studentBookingDraft.date < today) {
    studentBookingDraft.date = today;
  }
  if (isNewMachine) {
    studentBookingDraft.timeSlot = '';
    studentBookingDraft.feedbackMessage = '';
    studentBookingDraft.feedbackType = '';
  }

  // Pre-fill student profile defaults if fields are still empty
  if (!studentBookingDraft.studentName) {
    studentBookingDraft.studentName = state.user?.name || '';
  }
  if (!studentBookingDraft.enrollmentId) {
    studentBookingDraft.enrollmentId = state.user?.collegeId || state.user?.uuid || '';
  }
  if (!studentBookingDraft.courseSpecialization) {
    studentBookingDraft.courseSpecialization = state.user?.course || state.user?.dept || '';
  }

  state.selectedCategoryKey = machine.categoryKey;
  state.selectedMachineKey = machine.catalogKey;
  state.currentView = 'machine-detail';
  renderSidebar();
  renderView();
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

// Backwards-compatible entry point
function openBookingWizard(machineIdOrKey = null) {
  if (state.user && state.user.isBlockedForMissed) {
    showToast('Booking is locked due to a missed slot. Please wait for Faculty approval.', 'error');
    return;
  }

  if (machineIdOrKey) {
    openMachineBookingPage(machineIdOrKey);
    return;
  }

  state.currentView = 'book';
  renderSidebar();
  renderView();
}

function getSlotStateForMachine(machineDbId, dateStr, slotLabel) {
  const todayStr = formatLocalDateYMD(new Date());

  // 1. Disable slots whose start time has already passed today
  if (dateStr === todayStr) {
    const startPart = slotLabel.split(/[–\-]/)[0].trim();
    const match = startPart.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match) {
      let hrs = parseInt(match[1], 10);
      const mins = parseInt(match[2], 10);
      const ap = match[3].toUpperCase();
      if (ap === 'PM' && hrs < 12) hrs += 12;
      if (ap === 'AM' && hrs === 12) hrs = 0;
      const slotStart = new Date();
      slotStart.setHours(hrs, mins, 0, 0);
      if (slotStart.getTime() <= Date.now()) {
        return { unavailable: true, reason: 'Unavailable' };
      }
    }
  }

  // 2. Check existing active bookings for this machine + date
  if (machineDbId && dateStr && slotLabel) {
    const conflict = (state.bookings || []).some(b => {
      const sameMachine = String(b.machineId) === String(machineDbId);
      const sameDate = b.date === dateStr;
      const sameSlot = b.timeSlot === slotLabel;
      const activeStatus =
        !['Cancelled', 'Rejected'].includes(b.status) &&
        !['cancelled', 'rejected'].includes(String(b.dbStatus || '').toLowerCase());
      return sameMachine && sameDate && sameSlot && activeStatus;
    });
    if (conflict) {
      return { unavailable: true, reason: 'Unavailable (Booked)' };
    }
  }

  return { unavailable: false, reason: 'Available' };
}

function handleBookingDateChange(dateValue) {
  studentBookingDraft.date = dateValue;
  const machine = getFabLabCatalog().all.find(m => m.catalogKey === studentBookingDraft.catalogKey);
  if (machine && studentBookingDraft.timeSlot) {
    const slotState = getSlotStateForMachine(machine.dbId, dateValue, studentBookingDraft.timeSlot);
    if (slotState.unavailable) {
      studentBookingDraft.timeSlot = '';
    }
  }
  renderView();
}

function selectSimpleBookingSlot(slotLabel, isUnavailable) {
  if (isUnavailable) {
    showToast('This time slot is unavailable. Please select an available time slot.', 'error');
    return;
  }
  studentBookingDraft.timeSlot = slotLabel;
  studentBookingDraft.feedbackMessage = '';
  studentBookingDraft.feedbackType = '';
  renderView();
}

/* ==========================================================================
   SEPARATE MACHINE BOOKING PAGE (SECTION A: IMAGE, B: DETAILS, C: TIME SLOTS)
   ========================================================================== */
function renderStudentMachineBookingPage(content, title) {
  const catalog = getFabLabCatalog();
  const machine =
    catalog.all.find(m => m.catalogKey === (state.selectedMachineKey || studentBookingDraft.catalogKey)) ||
    catalog.all[0];

  if (!machine) {
    setView('book');
    return;
  }

  title.innerText = machine.name;
  const todayStr = formatLocalDateYMD(new Date());
  const selectedDate = studentBookingDraft.date || todayStr;
  const isBlocked = Boolean(state.user && state.user.isBlockedForMissed);

  content.innerHTML = `
    <div class="machine-booking-page">
      <div style="margin-bottom: 18px;">
        <button type="button" class="btn btn-outline btn-sm" onclick="openCategoryMachinesPage('${escapeHtml(machine.categoryKey)}')">
          <i data-lucide="arrow-left"></i> Back to ${escapeHtml(machine.categoryLabel)}
        </button>
      </div>

      <!-- SECTION A: MACHINE IMAGE (Clean photograph, no overlaid text or beside-image details) -->
      <div class="machine-hero-image-wrap">
        <img src="${escapeHtml(machine.image)}" alt="${escapeHtml(machine.name)}" class="machine-hero-image">
      </div>

      <!-- SECTION B: BASIC MACHINE DETAILS -->
      <section class="card" style="margin-bottom: 22px;">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px;">
          <h3 class="card-title" style="font-size: 18px;">Machine Details</h3>
          <span class="badge ${machine.statusClass}">${escapeHtml(machine.statusLabel)}</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; padding: 14px; background: #FAF7F2; border: 1px solid var(--border-color); border-radius: 8px; margin-bottom: 14px; font-size: 13.5px;">
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 12px;">Machine Name</span>
            <strong>${escapeHtml(machine.name)}</strong>
          </div>
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 12px;">Room Name</span>
            <strong>${escapeHtml(machine.room)}</strong>
          </div>
          <div>
            <span style="color: var(--text-muted); display: block; font-size: 12px;">Quantity</span>
            <strong>${machine.quantity}</strong>
          </div>
        </div>

        <p style="font-size: 14px; color: var(--text-dark);">${escapeHtml(machine.description)}</p>

        ${machine.rawStatus === 'maintenance' ? `
          <p style="font-size: 12.5px; color: #5B21B6; margin-top: 12px;">
            Status from database is currently <strong>Under Maintenance</strong>. An authorized FabLab Staff member must mark this machine available before bookings can be submitted.
          </p>
        ` : ''}
      </section>

      <!-- SECTION C: TIME SLOT SELECTION (Directly on Machine Booking Page) -->
      <section class="card" style="margin-bottom: 22px;">
        <h3 class="card-title" style="font-size: 18px; margin-bottom: 16px;">Select Date & Time Slot</h3>

        ${studentBookingDraft.feedbackMessage ? `
          <div id="booking-feedback-banner" style="padding: 14px 16px; border-radius: 8px; margin-bottom: 18px; font-size: 13.5px; font-weight: 500; ${studentBookingDraft.feedbackType === 'success' ? 'background: #ECFDF5; color: #065F46; border: 1px solid #10B981;' : 'background: #FEF2F2; color: #991B1B; border: 1px solid #EF4444;'}">
            ${escapeHtml(studentBookingDraft.feedbackMessage)}
            ${studentBookingDraft.feedbackType === 'success' ? `
              <div style="margin-top: 10px;">
                <button type="button" class="btn btn-outline btn-sm" onclick="setView('history')">View My Bookings</button>
              </div>
            ` : ''}
          </div>
        ` : ''}

        ${isBlocked ? `
          <div style="padding: 16px; background: #FEF2F2; border: 1px solid #EF4444; border-radius: 8px; color: #991B1B; font-size: 13.5px;">
            Your booking access is temporarily locked due to a missed time slot. Please wait for Faculty clearance before booking again.
          </div>
        ` : (!machine.bookable ? `
          <div style="padding: 16px; background: #FAF7F2; border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-muted); font-size: 13.5px;">
            <strong>Booking Unavailable:</strong>
            ${machine.dbId === null
              ? `${escapeHtml(machine.name)} is not yet registered in the FabLab database, so online booking is disabled.`
              : `${escapeHtml(machine.name)} is currently marked as "${escapeHtml(machine.statusLabel)}" in the database and cannot be booked.`}
          </div>
        ` : `
          <div class="form-group" style="max-width: 260px;">
            <label class="form-label" for="bk-date">Select Date</label>
            <input type="date" class="form-control" id="bk-date" value="${escapeHtml(selectedDate)}" min="${todayStr}" onchange="handleBookingDateChange(this.value)">
          </div>

          <div class="form-group" style="margin-bottom: 0;">
            <label class="form-label">Time Slots</label>
            <div class="slot-grid" style="margin-top: 8px;">
              ${ASSIGNMENT_TIME_SLOTS.map(slot => {
                const slotState = getSlotStateForMachine(machine.dbId, selectedDate, slot);
                const isSelected = studentBookingDraft.timeSlot === slot;
                return `
                  <button
                    type="button"
                    class="slot-card ${slotState.unavailable ? 'booked' : (isSelected ? 'selected' : 'available')}"
                    ${slotState.unavailable ? 'disabled' : ''}
                    onclick="selectSimpleBookingSlot('${slot}', ${slotState.unavailable})"
                    style="text-align: center; font-family: inherit;"
                  >
                    <strong style="font-size: 12.5px; display: block;">${slot}</strong>
                    <span style="font-size: 11px; margin-top: 4px; display: block;">${slotState.unavailable ? slotState.reason : (isSelected ? 'Selected' : 'Available')}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `)}
      </section>

      <!-- STUDENT DETAILS BUTTON & FINAL BOOK SLOT BUTTON -->
      ${machine.bookable && !isBlocked ? `
        <section class="card" style="display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;">
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <button type="button" id="enter-student-details-btn" class="btn btn-outline" onclick="openStudentDetailsModal()">
              <i data-lucide="user-plus"></i> ${studentBookingDraft.studentDetailsConfirmed ? 'Edit Student Details' : 'Enter Student Details'}
            </button>
            ${studentBookingDraft.studentDetailsConfirmed ? `
              <span style="font-size: 12.5px; color: #065F46; font-weight: 600;">Student details saved</span>
            ` : `
              <span style="font-size: 12.5px; color: var(--text-muted);">Required before final booking</span>
            `}
          </div>

          <button type="button" id="final-book-slot-btn" class="btn btn-primary" onclick="submitFinalBookSlot()">
            <i data-lucide="check-circle"></i> Final Book Slot
          </button>
        </section>
      ` : ''}
    </div>
  `;
}

/* ==========================================================================
   CENTERED STUDENT DETAILS POPUP (ONLY THE 7 STUDENT DETAILS FIELDS)
   ========================================================================== */
function openStudentDetailsModal() {
  const modal = document.getElementById('student-details-modal');
  const body = document.getElementById('student-details-modal-body');
  if (!modal || !body) return;

  const fileNote = studentBookingDraft.attachmentName
    ? `Selected file: ${studentBookingDraft.attachmentName} (${Math.max(1, Math.round(studentBookingDraft.attachmentSizeBytes / 1024))} KB)`
    : '';

  body.innerHTML = `
    <form id="student-details-popup-form" onsubmit="confirmStudentDetails(event)">
      <div class="assignment-grid-2">
        <div class="form-group">
          <label class="form-label" for="sd-student-name">Student Name <span style="color: #DC2626;">*</span></label>
          <input type="text" class="form-control" id="sd-student-name" value="${escapeHtml(studentBookingDraft.studentName)}" oninput="syncStudentDetailField('studentName', this.value)" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="sd-enrollment-id">Enrollment ID <span style="color: #DC2626;">*</span></label>
          <input type="text" class="form-control" id="sd-enrollment-id" placeholder="e.g. STU-2026-1042" value="${escapeHtml(studentBookingDraft.enrollmentId)}" oninput="syncStudentDetailField('enrollmentId', this.value)" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="sd-course">Course / Specialization <span style="color: #DC2626;">*</span></label>
          <input type="text" class="form-control" id="sd-course" placeholder="e.g. B.Tech Mechanical / Robotics" value="${escapeHtml(studentBookingDraft.courseSpecialization)}" oninput="syncStudentDetailField('courseSpecialization', this.value)" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="sd-faculty-name">Faculty Name <span style="color: #DC2626;">*</span></label>
          <input type="text" class="form-control" id="sd-faculty-name" placeholder="e.g. Dr. Sarah Jenkins" value="${escapeHtml(studentBookingDraft.facultyName)}" oninput="syncStudentDetailField('facultyName', this.value)" required>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="sd-assignment-title">Assignment Title <span style="color: #DC2626;">*</span></label>
        <input type="text" class="form-control" id="sd-assignment-title" placeholder="e.g. Autonomous Rover Chassis Bracket" value="${escapeHtml(studentBookingDraft.assignmentTitle)}" oninput="syncStudentDetailField('assignmentTitle', this.value)" required>
      </div>

      <div class="form-group">
        <label class="form-label" for="sd-requirements">Requirements / Project Description <span style="color: #DC2626;">*</span></label>
        <textarea class="form-control" id="sd-requirements" rows="3" placeholder="Describe your fabrication requirements and dimensions..." oninput="syncStudentDetailField('requirementsDesc', this.value)" required>${escapeHtml(studentBookingDraft.requirementsDesc)}</textarea>
      </div>

      <div class="form-group">
        <label class="form-label" for="sd-file-attachment">File Attachment</label>
        <input type="file" class="form-control" id="sd-file-attachment" accept=".pdf,.stl,.dxf,.ai" onchange="handleStudentFileSelect(this)">
        <p style="font-size: 12px; color: var(--text-muted); margin-top: 6px;">
          Accepted file formats: PDF, STL, DXF and AI.
        </p>
        <div id="sd-file-status" style="font-size: 12px; margin-top: 6px; color: ${studentBookingDraft.attachmentError ? '#DC2626' : '#065F46'};">
          ${escapeHtml(studentBookingDraft.attachmentError || fileNote)}
        </div>
        ${studentBookingDraft.attachmentName && !studentBookingDraft.attachmentError ? `
          <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 4px;">
            Note: No Supabase Storage bucket is currently configured, so only the validated file name will be referenced on your booking request.
          </p>
        ` : ''}
      </div>

      <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 18px;">
        <button type="button" class="btn btn-outline" onclick="closeStudentDetailsModal()">Close</button>
        <button type="submit" id="sd-confirm-btn" class="btn btn-primary">Confirm Student Details</button>
      </div>
    </form>
  `;

  modal.classList.add('active');
  if (window.lucide) lucide.createIcons();
}

function closeStudentDetailsModal() {
  const modal = document.getElementById('student-details-modal');
  if (modal) modal.classList.remove('active');
}

function syncStudentDetailField(field, value) {
  studentBookingDraft[field] = value;
}

function handleStudentFileSelect(input) {
  const file = input && input.files && input.files[0];
  const statusEl = document.getElementById('sd-file-status');

  if (!file) {
    studentBookingDraft.attachmentFile = null;
    studentBookingDraft.attachmentName = '';
    studentBookingDraft.attachmentSizeBytes = 0;
    studentBookingDraft.attachmentError = '';
    if (statusEl) statusEl.innerText = '';
    return;
  }

  const lowerName = String(file.name || '').toLowerCase();
  const hasValidExt = ALLOWED_ATTACHMENT_EXTENSIONS.some(ext => lowerName.endsWith(ext));

  if (!hasValidExt) {
    const errMsg = 'Invalid file format. Accepted file formats: PDF, STL, DXF and AI.';
    studentBookingDraft.attachmentFile = null;
    studentBookingDraft.attachmentName = '';
    studentBookingDraft.attachmentSizeBytes = 0;
    studentBookingDraft.attachmentError = errMsg;
    if (input) input.value = '';
    if (statusEl) {
      statusEl.style.color = '#DC2626';
      statusEl.innerText = errMsg;
    }
    showToast(errMsg, 'error');
    return;
  }

  if (file.size <= 0 || file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    const errMsg = 'File size must be greater than 0 and up to 10 MB.';
    studentBookingDraft.attachmentFile = null;
    studentBookingDraft.attachmentName = '';
    studentBookingDraft.attachmentSizeBytes = 0;
    studentBookingDraft.attachmentError = errMsg;
    if (input) input.value = '';
    if (statusEl) {
      statusEl.style.color = '#DC2626';
      statusEl.innerText = errMsg;
    }
    showToast(errMsg, 'error');
    return;
  }

  studentBookingDraft.attachmentFile = file;
  studentBookingDraft.attachmentName = file.name;
  studentBookingDraft.attachmentSizeBytes = file.size;
  studentBookingDraft.attachmentError = '';
  if (statusEl) {
    statusEl.style.color = '#065F46';
    statusEl.innerText = `Selected file: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
  }
}

function confirmStudentDetails(event) {
  event.preventDefault();

  const name = (studentBookingDraft.studentName || '').trim();
  const enrollmentId = (studentBookingDraft.enrollmentId || '').trim();
  const course = (studentBookingDraft.courseSpecialization || '').trim();
  const faculty = (studentBookingDraft.facultyName || '').trim();
  const title = (studentBookingDraft.assignmentTitle || '').trim();
  const reqs = (studentBookingDraft.requirementsDesc || '').trim();

  if (!name || !enrollmentId || !course || !faculty || !title || !reqs) {
    showToast('Please complete all required Student Details fields.', 'error');
    return;
  }
  if (studentBookingDraft.attachmentError) {
    showToast(studentBookingDraft.attachmentError, 'error');
    return;
  }

  studentBookingDraft.studentName = name;
  studentBookingDraft.enrollmentId = enrollmentId;
  studentBookingDraft.courseSpecialization = course;
  studentBookingDraft.facultyName = faculty;
  studentBookingDraft.assignmentTitle = title;
  studentBookingDraft.requirementsDesc = reqs;
  studentBookingDraft.studentDetailsConfirmed = true;

  closeStudentDetailsModal();
  showToast('Student details saved.', 'info');
  renderView();
}

/* ==========================================================================
   FINAL BOOK SLOT SUBMISSION
   ========================================================================== */
async function submitFinalBookSlot() {
  if (isSubmittingBooking) return;

  if (!window.supabaseClient) {
    showToast('Database client is not initialized. Please refresh and try again.', 'error');
    return;
  }

  const catalog = getFabLabCatalog();
  const machine = catalog.all.find(m => m.catalogKey === (state.selectedMachineKey || studentBookingDraft.catalogKey));
  if (!machine || !machine.bookable || !machine.dbId) {
    showToast('This machine is currently unavailable for booking.', 'error');
    return;
  }

  const selectedDate = (studentBookingDraft.date || '').trim();
  const selectedSlot = (studentBookingDraft.timeSlot || '').trim();

  if (!selectedDate) {
    showToast('Please select a booking date.', 'error');
    return;
  }
  if (!selectedSlot) {
    showToast('Please select an available time slot.', 'error');
    return;
  }

  const slotCheck = getSlotStateForMachine(machine.dbId, selectedDate, selectedSlot);
  if (slotCheck.unavailable) {
    showToast('The selected time slot is unavailable. Please choose another slot.', 'error');
    return;
  }

  const sName = (studentBookingDraft.studentName || '').trim();
  const sEnroll = (studentBookingDraft.enrollmentId || '').trim();
  const sCourse = (studentBookingDraft.courseSpecialization || '').trim();
  const sFaculty = (studentBookingDraft.facultyName || '').trim();
  const sTitle = (studentBookingDraft.assignmentTitle || '').trim();
  const sReqs = (studentBookingDraft.requirementsDesc || '').trim();

  if (!studentBookingDraft.studentDetailsConfirmed || !sName || !sEnroll || !sCourse || !sFaculty || !sTitle || !sReqs) {
    showToast('Please click "Enter Student Details" and complete all required fields first.', 'error');
    openStudentDetailsModal();
    return;
  }

  if (studentBookingDraft.attachmentError) {
    showToast(studentBookingDraft.attachmentError, 'error');
    openStudentDetailsModal();
    return;
  }

  const timestamps = calculateBookingTimestamps(selectedDate, selectedSlot);
  if (!timestamps) {
    showToast('Invalid date or time slot.', 'error');
    return;
  }

  const submitBtn = document.getElementById('final-book-slot-btn');
  const origHtml = submitBtn ? submitBtn.innerHTML : '';
  isSubmittingBooking = true;
  studentBookingDraft.feedbackMessage = '';
  studentBookingDraft.feedbackType = '';

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i data-lucide="loader" class="animate-spin"></i> Submitting...';
    if (window.lucide) lucide.createIcons();
  }

  try {
    const { data: authData, error: authError } = await window.supabaseClient.auth.getUser();
    if (authError || !authData?.user?.id) {
      throw new Error('Authentication session expired. Please log in again.');
    }
    const studentUuid = authData.user.id;

    // Re-verify live machine status from Supabase before saving
    const { data: liveMachine, error: machineErr } = await window.supabaseClient
      .from('machines')
      .select('id, status')
      .eq('id', machine.dbId)
      .single();

    if (machineErr || !liveMachine) {
      throw new Error('Could not verify machine availability in database.');
    }
    if (String(liveMachine.status || '').toLowerCase() !== 'available') {
      throw new Error(`${machine.name} is currently ${liveMachine.status} and cannot be booked.`);
    }

    const attachmentRef = studentBookingDraft.attachmentName
      ? `${studentBookingDraft.attachmentName} (${Math.max(1, Math.round(studentBookingDraft.attachmentSizeBytes / 1024))} KB; metadata reference — Storage bucket not configured)`
      : 'None';

    const combinedPurpose =
      `${sTitle} — ${sReqs} [Student: ${sName} | ID: ${sEnroll} | Course: ${sCourse} | Faculty: ${sFaculty} | Attachment: ${attachmentRef}]`;

    const bookingDetails = {
      machine_catalog_key: machine.catalogKey,
      machine_display_name: machine.name,
      machine_category: machine.categoryLabel,
      room: machine.room,
      student_name: sName,
      enrollment_id: sEnroll,
      department: sCourse,
      faculty_name: sFaculty,
      project_title: sTitle,
      requirements: sReqs,
      attachment_name: studentBookingDraft.attachmentName || '',
      attachment_size_bytes: studentBookingDraft.attachmentSizeBytes || 0,
      attachment_uploaded_to_storage: false
    };

    const baseParams = {
      p_student_id: studentUuid,
      p_machine_id: parseInt(machine.dbId, 10),
      p_start_time: timestamps.start_time,
      p_end_time: timestamps.end_time,
      p_project_purpose: combinedPurpose,
      p_booking_status: 'pending',
      p_material_id: null,
      p_quantity: null
    };

    let rpcResult = null;
    const nineArgRes = await window.supabaseClient.rpc('create_booking_with_material_order', {
      ...baseParams,
      p_booking_details: bookingDetails
    });

    if (nineArgRes.error) {
      const msg = nineArgRes.error.message || '';
      const isSignatureMismatch =
        msg.includes('Could not find the function') ||
        msg.includes('p_booking_details') ||
        nineArgRes.error.code === 'PGRST202';

      if (!isSignatureMismatch) {
        throw new Error(msg || 'Could not submit booking request.');
      }

      const eightArgRes = await window.supabaseClient.rpc('create_booking_with_material_order', baseParams);
      if (eightArgRes.error) {
        throw new Error(eightArgRes.error.message || 'Could not submit booking request.');
      }
      rpcResult = eightArgRes.data;
    } else {
      rpcResult = nineArgRes.data;
    }

    if (!rpcResult || !rpcResult.booking_id) {
      throw new Error('Database did not confirm a booking ID.');
    }

    // Reset submission-specific draft fields only after confirmed DB persistence
    studentBookingDraft.timeSlot = '';
    studentBookingDraft.assignmentTitle = '';
    studentBookingDraft.requirementsDesc = '';
    studentBookingDraft.attachmentFile = null;
    studentBookingDraft.attachmentName = '';
    studentBookingDraft.attachmentSizeBytes = 0;
    studentBookingDraft.attachmentError = '';
    studentBookingDraft.studentDetailsConfirmed = false;
    studentBookingDraft.feedbackType = 'success';
    studentBookingDraft.feedbackMessage =
      'Your booking request has been sent successfully to the FabLab Staff. You will be notified once your request is reviewed.';

    await fetchSupabaseMachinesAndMaterials();
    await fetchSupabaseStudentBookings();

    showToast(studentBookingDraft.feedbackMessage, 'info');
    renderView();
  } catch (err) {
    console.error('❌ [FabLab Hub] Final Book Slot error:', err);
    studentBookingDraft.feedbackType = 'error';
    studentBookingDraft.feedbackMessage = err.message || 'Failed to send booking request.';
    showToast(`Booking Failed: ${studentBookingDraft.feedbackMessage}`, 'error');
    renderView();
  } finally {
    isSubmittingBooking = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
      if (window.lucide) lucide.createIcons();
    }
  }
}
