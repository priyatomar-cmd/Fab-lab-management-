/**
 * FabLab Hub – Faculty Dashboard ("Academic & Analytical Oversight")
 * Horizontal top-navigation architecture, warm ivory/stone surfaces,
 * deep forest green & dark burgundy accents.
 * Preserves strict role isolation: read-only booking monitoring, attendance,
 * and missed-booking clearance (no Staff-only machine/stock/token mutations).
 */

function renderFacultySubnav() {
  const nav = document.getElementById('faculty-subnav');
  if (!nav) return;

  if (state.currentRole !== 'faculty') {
    nav.style.display = 'none';
    nav.innerHTML = '';
    return;
  }

  const missedPending = (state.bookings || []).filter(
    b => b.status === 'Missed Time Slot' && b.facultyApproval !== 'Faculty Approved' && b.facultyApproval !== 'Faculty Rejected'
  ).length;

  const tabs = [
    { key: 'dashboard', label: 'Academic Overview', icon: 'bar-chart-3' },
    { key: 'monitor', label: 'Student Booking Monitor', icon: 'book-open-check' },
    { key: 'clearance', label: 'Missed Booking Clearance', icon: 'shield-alert', badge: missedPending },
    { key: 'attendance', label: 'Duty Attendance Roster', icon: 'user-check' }
  ];

  nav.style.display = 'flex';
  nav.innerHTML = `
    <div class="faculty-subnav-links">
      ${tabs.map(t => `
        <button type="button" class="faculty-nav-pill ${state.currentView === t.key ? 'active' : ''}" onclick="setView('${t.key}')">
          <i data-lucide="${t.icon}" style="width: 16px; height: 16px;"></i>
          <span>${t.label}</span>
          ${t.badge > 0 ? `<span class="faculty-nav-badge">${t.badge}</span>` : ''}
        </button>
      `).join('')}
    </div>
    <div style="font-size: 12px; color: rgba(246, 243, 236, 0.8); padding: 8px 0;">
      Faculty Oversight • Read-Only Lab Monitoring
    </div>
  `;
}

function renderFacultyPortal(content, title) {
  renderFacultySubnav();

  const view = state.currentView || 'dashboard';
  if (view === 'monitor') {
    title.innerText = 'Student Booking Monitor';
    renderFacultyBookingMonitorView(content);
  } else if (view === 'clearance') {
    title.innerText = 'Missed Booking Clearance Queue';
    renderFacultyClearanceView(content);
  } else if (view === 'attendance') {
    title.innerText = 'Duty Attendance Roster';
    renderFacultyAttendanceView(content);
  } else {
    title.innerText = 'Academic Oversight';
    renderFacultyOverviewView(content);
  }
}

/* ==========================================================================
   1. ACADEMIC OVERVIEW (ANALYTICAL & SPACIOUS)
   ========================================================================== */
function renderFacultyOverviewView(content) {
  const bookings = state.bookings || [];
  const total = bookings.length;
  const pending = bookings.filter(b => b.status === 'Waiting for Staff Approval').length;
  const approvedOrDone = bookings.filter(b => b.status === 'Approved' || b.status === 'Completed').length;
  const missedPending = bookings.filter(b => b.status === 'Missed Time Slot' && b.facultyApproval !== 'Faculty Approved' && b.facultyApproval !== 'Faculty Rejected').length;
  const cancelled = bookings.filter(b => b.status === 'Cancelled').length;

  const denom = Math.max(1, total);

  // Machine usage breakdown from live bookings
  const machineCounts = {};
  bookings.forEach(b => {
    const key = b.machineName || `Machine #${b.machineId}`;
    machineCounts[key] = (machineCounts[key] || 0) + 1;
  });
  const topMachines = Object.entries(machineCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const facultyPresent = (state.attendance?.faculty || []).filter(f => f.status === 'Present').length;
  const staffPresent = (state.attendance?.staff || []).filter(s => s.status === 'Present').length;

  content.innerHTML = `
    <div class="card" style="margin-bottom: 26px; border-left: 5px solid #164E38;">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap;">
        <div>
          <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #164E38; font-weight: 700;">
            Faculty Academic Review
          </span>
          <h2 class="academic-serif" style="font-size: 28px; margin-top: 4px;">Welcome, ${escapeHtml(state.user?.name || 'Faculty Member')}</h2>
          <p style="font-size: 13.5px; color: var(--text-muted); margin-top: 4px;">
            ${escapeHtml(state.user?.dept || 'Academic Department')} • Monitoring ${total} recorded student fabrication bookings
          </p>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMasterBookings()">
            <i data-lucide="refresh-cw"></i> Refresh Data
          </button>
          <button class="btn btn-primary btn-sm" onclick="setView('clearance')">
            <i data-lucide="shield-alert"></i> Clearance Queue (${missedPending})
          </button>
        </div>
      </div>
    </div>

    <!-- Analytical KPI Row -->
    <div class="academic-kpi-grid">
      <div class="academic-kpi-card">
        <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">Total Lab Bookings</span>
        <div class="academic-kpi-value">${total}</div>
        <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 6px;">Fetched via Supabase RLS</p>
      </div>
      <div class="academic-kpi-card">
        <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">Approved / Completed</span>
        <div class="academic-kpi-value" style="color: #164E38;">${approvedOrDone}</div>
        <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 6px;">Cleared for lab execution</p>
      </div>
      <div class="academic-kpi-card">
        <span style="font-size: 12px; color: var(--text-muted); font-weight: 600;">Awaiting Staff Review</span>
        <div class="academic-kpi-value">${pending}</div>
        <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 6px;">Pending technician approval</p>
      </div>
      <div class="academic-kpi-card burgundy">
        <span style="font-size: 12px; color: #7F1D1D; font-weight: 600;">Missed Slot Clearances</span>
        <div class="academic-kpi-value" style="color: #7F1D1D;">${missedPending}</div>
        <p style="font-size: 11.5px; color: var(--text-muted); margin-top: 6px;">Requiring faculty decision</p>
      </div>
    </div>

    <!-- Analytical Split Panel -->
    <div class="academic-split-grid">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="bar-chart-2" style="color: #164E38;"></i> Booking Outcome & Equipment Distribution</h3>
          <span style="font-size: 12px; color: var(--text-muted);">Live Database Breakdown</span>
        </div>

        <div style="margin-bottom: 24px;">
          <div class="academic-bar-row">
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Approved / Completed</span>
              <strong class="mono-code">${approvedOrDone} (${Math.round((approvedOrDone / denom) * 100)}%)</strong>
            </div>
            <div class="academic-bar-track">
              <div class="academic-bar-fill" style="width: ${(approvedOrDone / denom) * 100}%; background: #164E38;"></div>
            </div>
          </div>

          <div class="academic-bar-row">
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Pending Staff Approval</span>
              <strong class="mono-code">${pending} (${Math.round((pending / denom) * 100)}%)</strong>
            </div>
            <div class="academic-bar-track">
              <div class="academic-bar-fill" style="width: ${(pending / denom) * 100}%; background: #B45309;"></div>
            </div>
          </div>

          <div class="academic-bar-row">
            <div style="display: flex; justify-content: space-between; font-size: 13px;">
              <span>Cancelled / Missed</span>
              <strong class="mono-code">${cancelled + missedPending} (${Math.round(((cancelled + missedPending) / denom) * 100)}%)</strong>
            </div>
            <div class="academic-bar-track">
              <div class="academic-bar-fill" style="width: ${((cancelled + missedPending) / denom) * 100}%; background: #7F1D1D;"></div>
            </div>
          </div>
        </div>

        <h4 style="font-size: 13px; color: var(--text-muted); margin-bottom: 10px;">Most Requested Equipment</h4>
        ${topMachines.length === 0 ? `
          <p style="font-size: 13px; color: var(--text-muted);">No machine usage recorded yet.</p>
        ` : topMachines.map(([name, count]) => `
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: #F9F7F2; border: 1px solid var(--border-color); border-radius: 6px; margin-bottom: 8px; font-size: 13px;">
            <span>${escapeHtml(name)}</span>
            <strong class="mono-code" style="color: #164E38;">${count} booking(s)</strong>
          </div>
        `).join('')}
      </div>

      <div style="display: flex; flex-direction: column; gap: 22px;">
        <div class="card">
          <div class="card-header" style="margin-bottom: 12px;">
            <h3 class="card-title"><i data-lucide="user-check" style="color: #164E38;"></i> Lab Attendance Summary</h3>
            <button class="btn btn-outline btn-sm" onclick="setView('attendance')">View Roster</button>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div style="padding: 14px; background: #F9F7F2; border: 1px solid var(--border-color); border-radius: 8px;">
              <span style="font-size: 11.5px; color: var(--text-muted);">Faculty Guides Present</span>
              <div class="academic-serif" style="font-size: 24px; font-weight: 700; color: #164E38; margin-top: 4px;">
                ${facultyPresent} / ${(state.attendance?.faculty || []).length}
              </div>
            </div>
            <div style="padding: 14px; background: #F9F7F2; border: 1px solid var(--border-color); border-radius: 8px;">
              <span style="font-size: 11.5px; color: var(--text-muted);">Lab Staff Present</span>
              <div class="academic-serif" style="font-size: 24px; font-weight: 700; color: #164E38; margin-top: 4px;">
                ${staffPresent} / ${(state.attendance?.staff || []).length}
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header" style="margin-bottom: 12px;">
            <h3 class="card-title"><i data-lucide="file-text" style="color: #164E38;"></i> Recent Student Reservations</h3>
            <button class="btn btn-outline btn-sm" onclick="setView('monitor')">Full Monitor</button>
          </div>
          ${bookings.slice(0, 4).length === 0 ? `
            <p style="font-size: 13px; color: var(--text-muted);">No student reservations recorded yet.</p>
          ` : bookings.slice(0, 4).map(b => `
            <div style="padding: 10px 0; border-bottom: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 12.5px;">
              <div>
                <strong>${escapeHtml(b.machineName)}</strong>
                <div style="color: var(--text-muted); font-size: 11.5px;">${escapeHtml(b.id)} • ${escapeHtml(b.date)}</div>
              </div>
              <span class="badge ${b.status === 'Approved' || b.status === 'Completed' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">${escapeHtml(b.status)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   2. STUDENT BOOKING MONITOR (READ-ONLY PER FACULTY RLS)
   ========================================================================== */
function renderFacultyBookingMonitorView(content) {
  const filter = state.facultyMonitorFilter || 'all';
  const q = state.searchQuery || '';

  const bookings = (state.bookings || []).filter(b => {
    const matchesStatus =
      filter === 'all' ||
      (filter === 'pending' && b.status === 'Waiting for Staff Approval') ||
      (filter === 'approved' && (b.status === 'Approved' || b.status === 'Completed')) ||
      (filter === 'missed' && (b.status === 'Missed Time Slot' || b.status === 'Cancelled'));

    const matchesQuery =
      !q ||
      b.id.toLowerCase().includes(q) ||
      (b.studentName || '').toLowerCase().includes(q) ||
      (b.machineName || '').toLowerCase().includes(q) ||
      (b.projectTitle || '').toLowerCase().includes(q);

    return matchesStatus && matchesQuery;
  });

  content.innerHTML = `
    <div class="card">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 class="card-title"><i data-lucide="book-open-check" style="color: #164E38;"></i> Student Lab Booking Monitor (Read-Only)</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
            Review student fabrication projects, scheduled slots, and material usage. Booking approvals and equipment changes remain restricted to FabLab Staff.
          </p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMasterBookings()">
          <i data-lucide="refresh-cw"></i> Sync Records
        </button>
      </div>

      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 18px;">
        ${[
          { key: 'all', label: `All Bookings (${(state.bookings || []).length})` },
          { key: 'pending', label: 'Pending Staff Approval' },
          { key: 'approved', label: 'Approved / Completed' },
          { key: 'missed', label: 'Missed / Cancelled' }
        ].map(t => `
          <button class="btn btn-sm ${filter === t.key ? 'btn-primary' : 'btn-outline'}" onclick="state.facultyMonitorFilter='${t.key}'; renderView();">
            ${t.label}
          </button>
        `).join('')}
      </div>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Student</th>
              <th>Machine</th>
              <th>Material</th>
              <th>Date & Slot</th>
              <th>Project Purpose</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${bookings.length === 0 ? `
              <tr><td colspan="7" style="text-align: center; padding: 36px; color: var(--text-muted);">No student bookings match the selected filter.</td></tr>
            ` : bookings.map(b => `
              <tr>
                <td class="mono-code"><strong>${escapeHtml(b.id)}</strong></td>
                <td>
                  <strong>${escapeHtml(b.studentName)}</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(b.dept)}</div>
                </td>
                <td>${escapeHtml(b.machineName)}</td>
                <td>${escapeHtml(b.material)} <span style="color: var(--text-muted);">(${formatINR(b.materialCost || 0)})</span></td>
                <td>
                  <strong>${escapeHtml(b.date)}</strong>
                  <div style="font-size: 11.5px; color: var(--text-muted);">${escapeHtml(b.timeSlot)}</div>
                </td>
                <td style="max-width: 260px; font-size: 12.5px;">${escapeHtml(b.projectTitle)}</td>
                <td>
                  <span class="badge ${b.status === 'Approved' || b.status === 'Completed' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">
                    ${escapeHtml(b.status)}
                  </span>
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
   3. MISSED BOOKING CLEARANCE QUEUE
   ========================================================================== */
function renderFacultyClearanceView(content) {
  const missedRequests = (state.bookings || []).filter(
    b => b.status === 'Missed Time Slot' && b.facultyApproval !== 'Faculty Approved' && b.facultyApproval !== 'Faculty Rejected'
  );
  const reviewedRequests = (state.bookings || []).filter(
    b => b.facultyApproval === 'Faculty Approved' || b.facultyApproval === 'Faculty Rejected'
  );

  content.innerHTML = `
    <div class="card" style="margin-bottom: 24px;">
      <div class="card-header">
        <div>
          <h3 class="card-title"><i data-lucide="alert-circle" style="color: #7F1D1D;"></i> Missed Booking Clearance Requests</h3>
          <p style="font-size: 13px; color: var(--text-muted); margin-top: 3px;">
            Students who missed a booked slot are locked from rebooking until a Faculty member reviews and grants rebooking clearance.
          </p>
        </div>
        <span class="badge badge-pending">${missedRequests.length} Pending Clearance</span>
      </div>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Machine</th>
              <th>Missed Date & Slot</th>
              <th>Reason</th>
              <th>Faculty Clearance</th>
            </tr>
          </thead>
          <tbody>
            ${missedRequests.length === 0 ? `
              <tr>
                <td colspan="5" style="text-align: center; padding: 36px; color: var(--text-muted);">
                  No missed booking clearance requests pending review.
                </td>
              </tr>
            ` : missedRequests.map(b => `
              <tr>
                <td>
                  <strong>${escapeHtml(b.studentName)}</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(b.dept)} • ${escapeHtml(b.studentId)}</div>
                </td>
                <td>${escapeHtml(b.machineName)}</td>
                <td>
                  <strong>${escapeHtml(b.date)}</strong>
                  <div style="font-size: 11.5px; color: var(--text-muted);">${escapeHtml(b.timeSlot)}</div>
                </td>
                <td><span style="font-size: 12.5px; color: #7F1D1D;">${escapeHtml(b.missedReason || 'Missed scheduled lab session')}</span></td>
                <td>
                  <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                    <button class="btn btn-primary btn-sm" onclick="facultyClearanceAction('${escapeHtml(b.id)}', 'Approve')">
                      <i data-lucide="check"></i> Approve Rebooking
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="facultyClearanceAction('${escapeHtml(b.id)}', 'Reject')">
                      <i data-lucide="x"></i> Reject Request
                    </button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    ${reviewedRequests.length > 0 ? `
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="check-circle" style="color: #164E38;"></i> Recently Reviewed Clearances</h3>
        </div>
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr><th>Booking ID</th><th>Student</th><th>Machine</th><th>Decision</th></tr>
            </thead>
            <tbody>
              ${reviewedRequests.map(b => `
                <tr>
                  <td class="mono-code">${escapeHtml(b.id)}</td>
                  <td>${escapeHtml(b.studentName)}</td>
                  <td>${escapeHtml(b.machineName)}</td>
                  <td><span class="badge ${b.facultyApproval === 'Faculty Approved' ? 'badge-approved' : 'badge-cancelled'}">${escapeHtml(b.facultyApproval)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : ''}
  `;
}

/* ==========================================================================
   4. DUTY ATTENDANCE TRACKING
   ========================================================================== */
function renderFacultyAttendanceView(content) {
  const facultyList = state.attendance?.faculty || [];
  const staffList = state.attendance?.staff || [];

  content.innerHTML = `
    <div class="academic-split-grid" style="grid-template-columns: 1fr 1fr;">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="graduation-cap" style="color: #164E38;"></i> Faculty Guides on Duty</h3>
          <span class="badge badge-approved">${facultyList.filter(f => f.status === 'Present').length} Present</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${facultyList.map((f, idx) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #F9F7F2; border: 1px solid var(--border-color); border-radius: 8px; gap: 12px;">
              <div>
                <strong style="font-size: 13.5px;">${escapeHtml(f.name)}</strong>
                <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(f.dept)} • Check-in: ${escapeHtml(f.checkInTime)}</div>
              </div>
              <button type="button" class="badge ${f.status === 'Present' ? 'badge-approved' : 'badge-cancelled'}" style="cursor: pointer;" onclick="toggleFacultyRosterAttendance(${idx})">
                ${escapeHtml(f.status)}
              </button>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="wrench" style="color: #164E38;"></i> FabLab Technical Staff on Duty</h3>
          <span class="badge badge-approved">${staffList.filter(s => s.status === 'Present').length} Present</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${staffList.map(s => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; background: #F9F7F2; border: 1px solid var(--border-color); border-radius: 8px; gap: 12px;">
              <div>
                <strong style="font-size: 13.5px;">${escapeHtml(s.name)}</strong>
                <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(s.role)} • Check-in: ${escapeHtml(s.checkInTime)}</div>
              </div>
              <span class="badge badge-approved">${escapeHtml(s.status)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function toggleFacultyRosterAttendance(index) {
  if (state.currentRole !== 'faculty') return;
  const item = state.attendance?.faculty?.[index];
  if (!item) return;
  if (item.status === 'Present') {
    item.status = 'On Leave';
    item.checkInTime = '-';
  } else {
    item.status = 'Present';
    item.checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  showToast(`Updated ${item.name} duty status to ${item.status} for this session.`);
  renderView();
}
