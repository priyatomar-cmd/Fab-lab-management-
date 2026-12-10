/**
 * FabLab Hub – Student Dashboard
 * Views: Overview (3 Category Cards + Bookings), Select Equipment (book),
 *        Category Machines Page (category), Machine Details & Booking Page (machine-detail),
 *        My Bookings (history), Student Profile (profile), Account Settings (settings).
 */

function renderStudentPortal(content, title) {
  const view = state.currentView || 'dashboard';

  if (view === 'book' || view === 'machines') {
    title.innerText = 'Select Equipment';
    renderStudentSelectEquipmentView(content);
  } else if (view === 'category') {
    renderStudentCategoryMachinesView(content, title);
  } else if (view === 'machine-detail') {
    renderStudentMachineBookingPage(content, title);
  } else if (view === 'history') {
    title.innerText = 'My Bookings';
    renderStudentBookingsView(content);
  } else if (view === 'profile') {
    title.innerText = 'Student Profile';
    renderStudentProfileView(content);
  } else if (view === 'settings') {
    title.innerText = 'Account Settings';
    renderStudentSettingsView(content);
  } else {
    title.innerText = 'Overview';
    renderStudentOverviewView(content);
  }
}

function openCategoryMachinesPage(categoryKey) {
  state.selectedCategoryKey = categoryKey;
  state.currentView = 'category';
  renderSidebar();
  renderView();
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

/* ==========================================================================
   SHARED CATEGORY CARD RENDERER (3 MAIN CATEGORIES)
   ========================================================================== */
function renderCategoryCard(cat) {
  return `
    <article class="studio-category-card" onclick="openCategoryMachinesPage('${escapeHtml(cat.key)}')">
      <div class="studio-clean-media">
        <img src="${escapeHtml(cat.image)}" alt="${escapeHtml(cat.name)}">
      </div>
      <div class="studio-machine-body">
        <h3 class="machine-title" style="font-size: 18px; margin-bottom: 6px;">${escapeHtml(cat.name)}</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px; flex: 1;">
          ${escapeHtml(cat.shortDesc)}
        </p>
        <div>
          <button type="button" class="btn btn-primary btn-sm" style="width: 100%; justify-content: center;" onclick="event.stopPropagation(); openCategoryMachinesPage('${escapeHtml(cat.key)}');">
            View Machines <i data-lucide="arrow-right"></i>
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   1. STUDENT OVERVIEW (CLEAN WELCOME + 3 CATEGORY CARDS + BOOKINGS)
   ========================================================================== */
function renderStudentOverviewView(content) {
  const myBookings = (state.bookings || []).filter(b => b.studentId === state.user.uuid || b.studentId === state.user.id);
  const activeBooking = myBookings.find(b => b.status === 'Approved' || b.status === 'Waiting for Staff Approval') || myBookings[0];
  const recentBookings = myBookings.slice(0, 4);

  const catalog = getFabLabCatalog();
  const q = state.searchQuery || '';

  const filteredMachines = q
    ? catalog.all.filter(m =>
        m.name.toLowerCase().includes(q) ||
        m.categoryLabel.toLowerCase().includes(q) ||
        m.room.toLowerCase().includes(q)
      )
    : [];

  content.innerHTML = `
    ${state.user.isBlockedForMissed ? `
      <div class="card" style="background: #FEF2F2; border: 1.5px solid #EF4444; color: #991B1B; margin-bottom: 24px;">
        <div style="display: flex; gap: 14px; align-items: center;">
          <i data-lucide="alert-triangle" style="width: 28px; height: 28px; color: #DC2626; flex-shrink: 0;"></i>
          <div>
            <h3 style="font-size: 16px; font-weight: 700;">Booking Locked: Missed Previous Time Slot</h3>
            <p style="font-size: 13px; margin-top: 3px;">
              Your previous booking was marked as missed. Please wait for Faculty clearance before submitting a new machine reservation.
            </p>
          </div>
        </div>
      </div>
    ` : `
      <section class="studio-hero">
        <div>
          <h2>Welcome back, ${escapeHtml(state.user.name)}</h2>
          <p class="studio-hero-meta">
            ${escapeHtml(state.user.dept)}${state.user.semester ? ` • ${escapeHtml(state.user.semester)}` : ''}
            ${state.user.collegeId ? ` • ID: <span class="mono-code">${escapeHtml(state.user.collegeId)}</span>` : ''}
          </p>
        </div>
        <div class="studio-hero-actions">
          <button class="btn btn-primary" onclick="setView('book')">
            <i data-lucide="plus-circle"></i> Book a Machine
          </button>
          <button class="btn btn-outline" onclick="setView('history')">
            <i data-lucide="clock"></i> My Bookings (${myBookings.length})
          </button>
        </div>
      </section>
    `}

    ${q ? `
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header" style="margin-bottom: 12px;">
          <h3 class="card-title"><i data-lucide="search" style="color: var(--primary);"></i> Search Results for "${escapeHtml(q)}"</h3>
          <button class="btn btn-outline btn-sm" onclick="document.getElementById('global-search-input').value=''; state.searchQuery=''; renderView();">Clear</button>
        </div>
        ${filteredMachines.length === 0 ? `
          <p style="font-size: 13px; color: var(--text-muted);">No matching machines found.</p>
        ` : `
          <div class="studio-machine-grid">
            ${filteredMachines.map(m => renderStudentMachineCardClean(m)).join('')}
          </div>
        `}
      </div>
    ` : ''}

    <!-- Exactly 3 Main Machine Category Cards -->
    <section style="margin-bottom: 28px;">
      <div class="studio-section-header" style="margin-bottom: 14px;">
        <h3 style="font-size: 18px; font-weight: 700;">Machine Categories</h3>
      </div>
      <div class="studio-category-grid">
        ${catalog.categories.map(cat => renderCategoryCard(cat)).join('')}
      </div>
    </section>

    <!-- Current & Recent Bookings -->
    <div style="display: flex; flex-direction: column; gap: 22px;">
      ${activeBooking ? renderBookingTrackerCard(activeBooking) : ''}

      <div class="card">
        <div class="card-header" style="margin-bottom: 14px;">
          <h3 class="card-title"><i data-lucide="history" style="color: var(--primary);"></i> Recent Booking Activity</h3>
          <button class="btn btn-outline btn-sm" onclick="setView('history')">View All</button>
        </div>

        ${recentBookings.length === 0 ? `
          <div style="text-align: center; padding: 28px 12px; color: var(--text-muted);">
            <i data-lucide="calendar-off" style="width: 30px; height: 30px; opacity: 0.45; margin-bottom: 8px;"></i>
            <p style="font-size: 13px;">You haven't submitted any machine bookings yet.</p>
          </div>
        ` : `
          <div style="display: flex; flex-direction: column; gap: 10px;">
            ${recentBookings.map(b => `
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 14px; background: #FAF7F2; border: 1px solid var(--border-color); border-radius: 8px; flex-wrap: wrap;">
                <div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <strong class="mono-code" style="font-size: 12px;">${escapeHtml(b.id)}</strong>
                    <span style="font-size: 13.5px; font-weight: 600;">${escapeHtml(b.machineName)}</span>
                  </div>
                  <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                    ${escapeHtml(b.date)} • ${escapeHtml(b.timeSlot)}
                  </p>
                </div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span class="badge ${b.status === 'Approved' || b.status === 'Completed' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">${escapeHtml(b.status)}</span>
                  ${b.status === 'Approved' ? `<button class="btn btn-outline btn-sm" onclick="showTokenModal('${escapeHtml(b.id)}')">Token</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

/* ==========================================================================
   2. SELECT EQUIPMENT (3 CATEGORY CARDS)
   ========================================================================== */
function renderStudentSelectEquipmentView(content) {
  const catalog = getFabLabCatalog();
  const q = state.searchQuery || '';

  if (q) {
    const matches = catalog.all.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.categoryLabel.toLowerCase().includes(q) ||
      m.room.toLowerCase().includes(q)
    );
    content.innerHTML = `
      <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 13px; color: var(--text-muted);">Showing results for "${escapeHtml(q)}"</span>
        <button class="btn btn-outline btn-sm" onclick="document.getElementById('global-search-input').value=''; state.searchQuery=''; renderView();">Clear Search</button>
      </div>
      ${matches.length === 0 ? `
        <div class="card" style="text-align: center; padding: 36px; color: var(--text-muted);">No matching machines found.</div>
      ` : `
        <div class="studio-machine-grid">
          ${matches.map(m => renderStudentMachineCardClean(m)).join('')}
        </div>
      `}
    `;
    return;
  }

  content.innerHTML = `
    <div class="studio-category-grid">
      ${catalog.categories.map(cat => renderCategoryCard(cat)).join('')}
    </div>
  `;
}

/* ==========================================================================
   3. CATEGORY MACHINES PAGE (SEPARATE PAGE FOR SELECTED CATEGORY)
   ========================================================================== */
function renderStudentCategoryMachinesView(content, title) {
  const catalog = getFabLabCatalog();
  const cat = catalog.categories.find(c => c.key === state.selectedCategoryKey) || catalog.categories[0];

  title.innerText = cat.name;

  const q = state.searchQuery || '';
  const items = q
    ? cat.items.filter(m => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
    : cat.items;

  content.innerHTML = `
    <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;">
      <div>
        <button type="button" class="btn btn-outline btn-sm" onclick="setView('book')" style="margin-bottom: 10px;">
          <i data-lucide="arrow-left"></i> Back to Categories
        </button>
        <p style="font-size: 13.5px; color: var(--text-muted);">${escapeHtml(cat.room)}</p>
      </div>
      <button type="button" class="btn btn-outline btn-sm" onclick="fetchSupabaseMachinesAndMaterials().then(() => renderView())">
        <i data-lucide="refresh-cw"></i> Refresh Status
      </button>
    </div>

    ${items.length === 0 ? `
      <div class="card" style="text-align: center; padding: 36px; color: var(--text-muted);">
        No machines match "${escapeHtml(q)}".
      </div>
    ` : `
      <div class="studio-machine-grid">
        ${items.map(m => renderStudentMachineCardClean(m)).join('')}
      </div>
    `}
  `;
}

function renderStudentMachineCardClean(m) {
  const canBook = m.bookable && !state.user.isBlockedForMissed;
  const qtyText = `Quantity: ${m.quantity}`;

  return `
    <article class="studio-machine-card ${!m.bookable ? 'is-unavailable' : ''}" onclick="openMachineBookingPage('${escapeHtml(m.catalogKey)}')" style="cursor: pointer;">
      <div class="studio-clean-media">
        <img src="${escapeHtml(m.image)}" alt="${escapeHtml(m.name)}">
      </div>
      <div class="studio-machine-body">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px;">
          <span class="badge ${m.statusClass}">${escapeHtml(m.statusLabel)}</span>
          <span style="font-size: 12px; color: var(--text-muted);">${escapeHtml(qtyText)}</span>
        </div>

        <h4 class="machine-title" style="font-size: 16.5px;">${escapeHtml(m.name)}</h4>
        <p class="machine-desc" style="margin-bottom: 14px;">${escapeHtml(m.description)}</p>

        <div class="studio-machine-actions">
          <button type="button" class="btn btn-outline btn-sm" style="flex: 1; justify-content: center;" onclick="event.stopPropagation(); openMachineBookingPage('${escapeHtml(m.catalogKey)}')">
            Machine Details
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            style="flex: 1.2; justify-content: center;"
            ${!canBook ? 'disabled' : ''}
            onclick="event.stopPropagation(); openMachineBookingPage('${escapeHtml(m.catalogKey)}')"
          >
            ${m.bookable ? 'Book Machine' : 'Unavailable'}
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   4. MY BOOKINGS (HISTORY & TRACKER)
   ========================================================================== */
function renderStudentBookingsView(content) {
  const allMine = (state.bookings || []).filter(b => b.studentId === state.user.uuid || b.studentId === state.user.id);
  const filter = state.historyStatusFilter || 'all';
  const q = state.searchQuery || '';

  const filtered = allMine.filter(b => {
    const matchesStatus =
      filter === 'all' ||
      (filter === 'pending' && b.status === 'Waiting for Staff Approval') ||
      (filter === 'approved' && (b.status === 'Approved' || b.status === 'Completed')) ||
      (filter === 'other' && ['Cancelled', 'Missed Time Slot'].includes(b.status));

    const matchesQuery =
      !q ||
      b.id.toLowerCase().includes(q) ||
      b.machineName.toLowerCase().includes(q) ||
      (b.projectTitle || '').toLowerCase().includes(q);

    return matchesStatus && matchesQuery;
  });

  const latestActive = allMine.find(b => b.status === 'Approved' || b.status === 'Waiting for Staff Approval');

  content.innerHTML = `
    ${latestActive ? renderBookingTrackerCard(latestActive) : ''}

    <div class="card">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 class="card-title"><i data-lucide="clock" style="color: var(--primary);"></i> Booking History</h3>
          <p style="font-size: 12.5px; color: var(--text-muted); margin-top: 2px;">All machine booking requests fetched from your account.</p>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="btn btn-outline btn-sm" onclick="fetchSupabaseStudentBookings()"><i data-lucide="refresh-cw"></i> Refresh</button>
          <button class="btn btn-primary btn-sm" ${state.user.isBlockedForMissed ? 'disabled' : ''} onclick="setView('book')"><i data-lucide="plus"></i> New Booking</button>
        </div>
      </div>

      <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px;">
        ${[
          { key: 'all', label: `All (${allMine.length})` },
          { key: 'pending', label: 'Pending Approval' },
          { key: 'approved', label: 'Approved / Completed' },
          { key: 'other', label: 'Cancelled / Missed' }
        ].map(tab => `
          <button class="btn btn-sm ${filter === tab.key ? 'btn-secondary' : 'btn-outline'}" onclick="state.historyStatusFilter='${tab.key}'; renderView();">
            ${tab.label}
          </button>
        `).join('')}
      </div>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Machine</th>
              <th>Date & Time Slot</th>
              <th>Project Purpose</th>
              <th>Status</th>
              <th>Token</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? `
              <tr>
                <td colspan="6" style="text-align: center; padding: 36px; color: var(--text-muted);">
                  No bookings found matching the current filter.
                </td>
              </tr>
            ` : filtered.map(b => `
              <tr>
                <td><strong class="mono-code">${escapeHtml(b.id)}</strong></td>
                <td><strong>${escapeHtml(b.machineName)}</strong></td>
                <td>
                  <strong>${escapeHtml(b.date)}</strong>
                  <div style="font-size: 11.5px; color: var(--text-muted);">${escapeHtml(b.timeSlot)}</div>
                </td>
                <td style="max-width: 280px; font-size: 12.5px;">${escapeHtml(b.projectTitle)}</td>
                <td>
                  <span class="badge ${b.status === 'Approved' || b.status === 'Completed' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">
                    ${escapeHtml(b.status)}
                  </span>
                </td>
                <td>
                  ${b.status === 'Approved' ? `
                    <button class="btn btn-outline btn-sm" onclick="showTokenModal('${escapeHtml(b.id)}')"><i data-lucide="qr-code"></i> Pass</button>
                  ` : `<span style="font-size: 11px; color: var(--text-muted);">—</span>`}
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
   5. STUDENT PROFILE (DEDICATED VIEW)
   ========================================================================== */
function renderStudentProfileView(content) {
  const u = state.user;
  const approvalRaw = String(u.approvalStatus || 'approved').toLowerCase();
  const approvalBadgeClass = approvalRaw === 'approved'
    ? 'badge-approved'
    : (approvalRaw === 'pending' ? 'badge-pending' : 'badge-cancelled');
  const approvalLabel = approvalRaw.charAt(0).toUpperCase() + approvalRaw.slice(1);
  const roleLabel = String(u.role || 'student').charAt(0).toUpperCase() + String(u.role || 'student').slice(1);
  const courseOrSpec = [u.course, u.dept].filter(Boolean).join(' • ');

  content.innerHTML = `
    <div class="profile-layout">
      <div class="card" style="text-align: center;">
        ${u.avatarUrl ? `
          <img src="${escapeHtml(u.avatarUrl)}" alt="${escapeHtml(u.name)}" style="width: 88px; height: 88px; border-radius: 50%; object-fit: cover; margin: 0 auto 14px; border: 3px solid var(--primary);">
        ` : `
          <div class="user-avatar" style="width: 84px; height: 84px; font-size: 28px; margin: 0 auto 14px;">${escapeHtml(u.avatar)}</div>
        `}
        <h3 style="font-size: 20px; font-weight: 700;">${escapeHtml(u.name)}</h3>
        <p style="font-size: 13px; color: var(--text-muted); margin-top: 2px;">${escapeHtml(u.email)}</p>
        <div style="margin-top: 12px; display: flex; justify-content: center; gap: 8px; flex-wrap: wrap;">
          <span class="studio-mint-pill">Role: ${escapeHtml(roleLabel)}</span>
          <span class="badge ${approvalBadgeClass}">Status: ${escapeHtml(approvalLabel)}</span>
        </div>

        ${(u.collegeId || courseOrSpec) ? `
          <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border-color); text-align: left; font-size: 13px; display: flex; flex-direction: column; gap: 10px;">
            ${u.collegeId ? `
              <div>
                <span style="font-size: 11.5px; color: var(--text-muted); display: block;">Enrollment ID</span>
                <strong class="mono-code">${escapeHtml(u.collegeId)}</strong>
              </div>
            ` : ''}
            ${courseOrSpec ? `
              <div>
                <span style="font-size: 11.5px; color: var(--text-muted); display: block;">Course / Specialization</span>
                <strong>${escapeHtml(courseOrSpec)}</strong>
              </div>
            ` : ''}
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title"><i data-lucide="user-cog" style="color: var(--primary);"></i> Academic & Contact Details</h3>
            <p style="font-size: 12.5px; color: var(--text-muted); margin-top: 2px;">
              Update permitted profile details stored in your Supabase profile and user metadata.
            </p>
          </div>
        </div>

        <form onsubmit="handleStudentProfileSave(event)">
          <div class="assignment-grid-2">
            <div class="form-group">
              <label class="form-label">Full Name <span style="color: #DC2626;">*</span></label>
              <input type="text" class="form-control" id="stu-prof-name" value="${escapeHtml(u.name)}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Enrollment / College ID</label>
              <input type="text" class="form-control mono-code" id="stu-prof-college-id" placeholder="e.g. STU-2026-1042" value="${escapeHtml(u.collegeId || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Email Address (Read-Only)</label>
              <input type="email" class="form-control" value="${escapeHtml(u.email)}" readonly style="background: #F5F5F4;">
            </div>
            <div class="form-group">
              <label class="form-label">Department</label>
              <input type="text" class="form-control" id="stu-prof-dept" value="${escapeHtml(u.dept || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Course</label>
              <input type="text" class="form-control" id="stu-prof-course" placeholder="e.g. B.Tech Mechanical" value="${escapeHtml(u.course || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Semester</label>
              <input type="text" class="form-control" id="stu-prof-semester" placeholder="e.g. 6th Semester" value="${escapeHtml(u.semester || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Contact Number</label>
              <input type="text" class="form-control" id="stu-prof-phone" placeholder="+91 98765 43210" value="${escapeHtml(u.phone || '')}">
            </div>
            <div class="form-group">
              <label class="form-label">Profile Picture URL (Optional)</label>
              <input type="url" class="form-control" id="stu-prof-avatar" placeholder="https://..." value="${escapeHtml(u.avatarUrl || '')}">
            </div>
          </div>

          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px;">
            <button type="submit" id="stu-prof-save-btn" class="btn btn-primary">
              <i data-lucide="save"></i> Save Profile Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

async function handleStudentProfileSave(event) {
  event.preventDefault();
  if (!window.supabaseClient || !state.user?.uuid) {
    showToast('Supabase client unavailable.', 'error');
    return;
  }

  const fullName = (document.getElementById('stu-prof-name')?.value || '').trim();
  const collegeId = (document.getElementById('stu-prof-college-id')?.value || '').trim();
  const dept = (document.getElementById('stu-prof-dept')?.value || '').trim();
  const course = (document.getElementById('stu-prof-course')?.value || '').trim();
  const semester = (document.getElementById('stu-prof-semester')?.value || '').trim();
  const phone = (document.getElementById('stu-prof-phone')?.value || '').trim();
  const avatarUrl = (document.getElementById('stu-prof-avatar')?.value || '').trim();

  if (!fullName) {
    showToast('Full Name is required.', 'error');
    return;
  }

  const btn = document.getElementById('stu-prof-save-btn');
  if (btn) btn.disabled = true;

  try {
    const { error: profErr } = await window.supabaseClient
      .from('profiles')
      .update({
        full_name: fullName,
        department: dept || 'Engineering',
        college_id: collegeId || null
      })
      .eq('id', state.user.uuid);

    if (profErr) {
      throw new Error(profErr.message || 'Could not update profiles table.');
    }

    const { error: authErr } = await window.supabaseClient.auth.updateUser({
      data: {
        full_name: fullName,
        department: dept || 'Engineering',
        college_id: collegeId,
        course,
        semester,
        phone,
        avatar_url: avatarUrl
      }
    });

    if (authErr) {
      throw new Error(authErr.message || 'Could not update user metadata.');
    }

    state.user.name = fullName;
    state.user.collegeId = collegeId;
    state.user.id = collegeId || state.user.uuid;
    state.user.dept = dept || 'Engineering';
    state.user.course = course;
    state.user.semester = semester;
    state.user.phone = phone;
    state.user.avatarUrl = avatarUrl;
    state.user.avatar = fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'ST';

    const navName = document.getElementById('nav-user-name');
    const displayName = document.getElementById('user-display-name');
    const avatarInitials = document.getElementById('user-avatar-initials');
    if (navName) navName.innerText = state.user.name;
    if (displayName) displayName.innerText = state.user.name;
    if (avatarInitials) avatarInitials.innerText = state.user.avatar;

    showToast('Student profile saved to Supabase.');
    renderView();
  } catch (err) {
    console.error('❌ [FabLab Hub] Profile save error:', err);
    showToast(`Profile Update Failed: ${err.message}`, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ==========================================================================
   6. ACCOUNT SETTINGS (NOTIFICATION PREFERENCES & CHANGE PASSWORD)
   ========================================================================== */
function getStudentNotificationPrefs() {
  const raw = state.studentSettings || {};
  return {
    requestUpdates: raw.requestUpdates !== undefined ? Boolean(raw.requestUpdates) : true,
    approvalUpdates: raw.approvalUpdates !== undefined ? Boolean(raw.approvalUpdates) : true,
    upcomingReminders: raw.upcomingReminders !== undefined ? Boolean(raw.upcomingReminders) : true
  };
}

function renderStudentSettingsView(content) {
  const s = getStudentNotificationPrefs();

  content.innerHTML = `
    <div class="settings-grid">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="bell" style="color: var(--primary);"></i> Notification Preferences</h3>
        </div>

        <label class="setting-toggle-row" for="set-request-updates" style="cursor: pointer;">
          <div>
            <strong style="font-size: 13.5px;">Booking Request Updates</strong>
            <p style="font-size: 12px; color: var(--text-muted);">In-app alerts when booking requests are submitted, pending review, or marked as missed.</p>
          </div>
          <input type="checkbox" id="set-request-updates" ${s.requestUpdates ? 'checked' : ''} onchange="updateStudentSetting('requestUpdates', this.checked)" style="width: 18px; height: 18px; cursor: pointer; flex-shrink: 0;">
        </label>

        <label class="setting-toggle-row" for="set-approval-updates" style="cursor: pointer;">
          <div>
            <strong style="font-size: 13.5px;">Booking Approval / Rejection Updates</strong>
            <p style="font-size: 12px; color: var(--text-muted);">In-app alerts when Staff approve, reject, or cancel your booking requests.</p>
          </div>
          <input type="checkbox" id="set-approval-updates" ${s.approvalUpdates ? 'checked' : ''} onchange="updateStudentSetting('approvalUpdates', this.checked)" style="width: 18px; height: 18px; cursor: pointer; flex-shrink: 0;">
        </label>

        <label class="setting-toggle-row" for="set-upcoming-reminders" style="cursor: pointer;">
          <div>
            <strong style="font-size: 13.5px;">Upcoming Booking Reminders</strong>
            <p style="font-size: 12px; color: var(--text-muted);">In-app reminders in your notification bell for upcoming approved machine slots.</p>
          </div>
          <input type="checkbox" id="set-upcoming-reminders" ${s.upcomingReminders ? 'checked' : ''} onchange="updateStudentSetting('upcomingReminders', this.checked)" style="width: 18px; height: 18px; cursor: pointer; flex-shrink: 0;">
        </label>

        <p style="margin-top: 14px; font-size: 12px; color: var(--text-muted); background: #FAF7F2; border: 1px solid var(--border-color); border-radius: 8px; padding: 10px 12px;">
          These toggles filter your in-app Notification Bell alerts from Supabase bookings and are saved in this browser. Email and push notifications are not configured in the backend.
        </p>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title"><i data-lucide="key-round" style="color: var(--primary);"></i> Change Account Password</h3>
        </div>

        <form onsubmit="handleStudentPasswordUpdate(event)">
          <div id="set-pass-feedback" style="display: none; padding: 10px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 14px;"></div>

          <div class="form-group">
            <label class="form-label" for="set-new-password">New Password <span style="color: #DC2626;">*</span></label>
            <input type="password" class="form-control" id="set-new-password" placeholder="Minimum 6 characters" minlength="6" required autocomplete="new-password">
          </div>
          <div class="form-group">
            <label class="form-label" for="set-confirm-password">Confirm New Password <span style="color: #DC2626;">*</span></label>
            <input type="password" class="form-control" id="set-confirm-password" placeholder="Re-enter new password" minlength="6" required autocomplete="new-password">
          </div>
          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px;">
            <button type="submit" id="set-pass-btn" class="btn btn-primary">
              <i data-lucide="check"></i> Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function showStudentPasswordFeedback(message, type = 'error') {
  const box = document.getElementById('set-pass-feedback');
  if (!box) return;
  box.style.display = 'block';
  box.textContent = message;
  if (type === 'success') {
    box.style.background = '#ECFDF5';
    box.style.color = '#065F46';
    box.style.border = '1px solid #A7F3D0';
  } else {
    box.style.background = '#FEF2F2';
    box.style.color = '#991B1B';
    box.style.border = '1px solid #FECACA';
  }
}

function updateStudentSetting(key, value) {
  const allowedKeys = ['requestUpdates', 'approvalUpdates', 'upcomingReminders'];
  if (!allowedKeys.includes(key)) return;

  const current = getStudentNotificationPrefs();
  state.studentSettings = {
    ...current,
    [key]: Boolean(value)
  };

  if (state.user?.uuid) {
    try {
      localStorage.setItem(`fablab_student_settings_${state.user.uuid}`, JSON.stringify(state.studentSettings));
    } catch (e) {
      console.warn('Could not persist student settings:', e);
    }
  }

  if (typeof refreshStudentNotifications === 'function') {
    refreshStudentNotifications();
  } else if (typeof updateNotificationBadge === 'function') {
    updateNotificationBadge();
  }

  showToast('Notification preference updated.');
}

async function handleStudentPasswordUpdate(event) {
  event.preventDefault();
  const newPassInput = document.getElementById('set-new-password');
  const confirmPassInput = document.getElementById('set-confirm-password');
  const newPass = newPassInput?.value || '';
  const confirmPass = confirmPassInput?.value || '';

  if (newPass.length < 6) {
    const msg = 'Password must be at least 6 characters long.';
    showStudentPasswordFeedback(msg, 'error');
    showToast(msg, 'error');
    return;
  }
  if (newPass !== confirmPass) {
    const msg = 'New Password and Confirm New Password do not match.';
    showStudentPasswordFeedback(msg, 'error');
    showToast(msg, 'error');
    return;
  }
  if (!window.supabaseClient?.auth) {
    const msg = 'Supabase authentication is unavailable right now.';
    showStudentPasswordFeedback(msg, 'error');
    showToast(msg, 'error');
    return;
  }

  const btn = document.getElementById('set-pass-btn');
  if (btn) btn.disabled = true;

  try {
    const { error } = await window.supabaseClient.auth.updateUser({ password: newPass });
    if (error) throw new Error(error.message || 'Could not update password.');
    if (newPassInput) newPassInput.value = '';
    if (confirmPassInput) confirmPassInput.value = '';
    const msg = 'Password updated successfully.';
    showStudentPasswordFeedback(msg, 'success');
    showToast(msg);
  } catch (err) {
    const msg = `Password Update Failed: ${err.message}`;
    showStudentPasswordFeedback(msg, 'error');
    showToast(msg, 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
}
