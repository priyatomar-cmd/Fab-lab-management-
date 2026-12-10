/**
 * FabLab Hub – FabLab Staff Dashboard ("Industrial Control Panel")
 * Views: Operations Queue (dashboard), Machine Fleet Controls (machines),
 *        Materials & Stock Inventory (materials).
 * Preserves Admin views via renderAdminPortal / renderStaffMasterBookings compatibility.
 */

function getLiveStaffMaterialsList() {
  const fromDb = state.materialsById ? Object.values(state.materialsById) : [];
  if (fromDb.length > 0) {
    return fromDb.slice().sort((a, b) => Number(a.id) - Number(b.id));
  }
  // Fallback only if database returned 0 materials
  return (state.inventory || []).map(item => ({
    id: item.id,
    name: item.name,
    unit: item.unit,
    price: item.costPerUnit,
    stock_quantity: item.available,
    active: true,
    _isFallback: true
  }));
}

function refreshStaffOperationalNotifications() {
  if (state.currentRole !== 'staff' && state.currentRole !== 'admin') return;

  const alerts = [];
  const pending = (state.bookings || []).filter(b => b.status === 'Waiting for Staff Approval');
  const emergencies = pending.filter(b => b.isEmergency);
  const downMachines = (state.machines || []).filter(m => m.liveStatus === 'Under Repair' || m.liveStatus === 'Not Working');
  const materials = getLiveStaffMaterialsList();
  const lowMats = materials.filter(m => {
    const qty = Number(m.stock_quantity || 0);
    const isGram = String(m.unit || '').toLowerCase().includes('gram');
    return qty <= 0 || (isGram ? qty < 1000 : qty <= 5);
  });

  if (emergencies.length > 0) {
    alerts.push({
      id: 'ops-emg',
      title: `Priority: ${emergencies.length} Emergency Booking(s)`,
      message: `Bookings flagged as emergency require immediate Staff review.`,
      time: 'Live Queue',
      read: false
    });
  }
  if (pending.length > 0) {
    alerts.push({
      id: 'ops-pending',
      title: `${pending.length} Booking(s) Awaiting Approval`,
      message: `Review pending machine reservations and issue access tokens.`,
      time: 'Live Queue',
      read: false
    });
  }
  if (downMachines.length > 0) {
    alerts.push({
      id: 'ops-maint',
      title: `${downMachines.length} Machine(s) Offline / Maintenance`,
      message: downMachines.map(m => `${m.name} (${m.liveStatus})`).join(', '),
      time: 'Fleet Monitor',
      read: false
    });
  }
  if (lowMats.length > 0) {
    alerts.push({
      id: 'ops-stock',
      title: `${lowMats.length} Material(s) Low or Out of Stock`,
      message: lowMats.slice(0, 4).map(m => `${m.name}: ${m.stock_quantity} ${m.unit}`).join(' | '),
      time: 'Inventory Monitor',
      read: false
    });
  }

  state.notifications = alerts;
  if (typeof updateNotificationBadge === 'function') updateNotificationBadge();
}

function renderStaffPortal(content, title) {
  refreshStaffOperationalNotifications();

  if (state.currentView === 'machines') {
    title.innerText = 'Machine Fleet & Status Controls';
    renderStaffMachineControlView(content);
  } else if (state.currentView === 'materials') {
    title.innerText = 'Materials & Stock Inventory';
    renderStaffMaterialsControlView(content);
  } else {
    title.innerText = 'Staff Operations Queue';
    renderStaffOperationsView(content);
  }
}

function renderStaffTelemetryHeader() {
  const bookings = state.bookings || [];
  const pendingCount = bookings.filter(b => b.status === 'Waiting for Staff Approval').length;
  const approvedCount = bookings.filter(b => b.status === 'Approved').length;

  const machines = state.machines || [];
  const availCount = machines.filter(m => m.liveStatus === 'Available' || m.liveStatus === 'Booked').length;
  const maintCount = machines.filter(m => m.liveStatus === 'Under Repair' || m.liveStatus === 'Waiting for Maintenance').length;
  const downCount = machines.filter(m => m.liveStatus === 'Not Working').length;
  const totalMach = Math.max(1, machines.length);

  const lowStockCount = getLiveStaffMaterialsList().filter(m => {
    const qty = Number(m.stock_quantity || 0);
    const isGram = String(m.unit || '').toLowerCase().includes('gram');
    return qty <= 0 || (isGram ? qty < 1000 : qty <= 5);
  }).length;

  return `
    <div class="ops-telemetry-bar">
      <div class="ops-metric-cell warn">
        <div>
          <div class="ops-metric-label">Pending Approval</div>
          <div class="ops-metric-val">${pendingCount}</div>
        </div>
        <i data-lucide="clock" style="color: #F59E0B;"></i>
      </div>
      <div class="ops-metric-cell ok">
        <div>
          <div class="ops-metric-label">Active Tokens</div>
          <div class="ops-metric-val">${approvedCount}</div>
        </div>
        <i data-lucide="shield-check" style="color: #16A34A;"></i>
      </div>
      <div class="ops-metric-cell ok">
        <div>
          <div class="ops-metric-label">DB Machines Ready</div>
          <div class="ops-metric-val">${availCount}/${machines.length}</div>
        </div>
        <i data-lucide="cpu" style="color: #16A34A;"></i>
      </div>
      <div class="ops-metric-cell ${lowStockCount > 0 ? 'alert' : 'ok'}">
        <div>
          <div class="ops-metric-label">Low Stock Alerts</div>
          <div class="ops-metric-val">${lowStockCount}</div>
        </div>
        <i data-lucide="package-alert" style="color: ${lowStockCount > 0 ? '#EF4444' : '#16A34A'};"></i>
      </div>
    </div>

    <div class="ops-fleet-strip">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 12px;">
        <strong>LIVE DB FLEET HEALTH (${machines.length} Registered DB Units • 11 Lab Catalog Target)</strong>
        <div style="display: flex; gap: 14px; flex-wrap: wrap;">
          <span><strong style="color:#16A34A;">●</strong> Available/Booked: ${availCount}</span>
          <span><strong style="color:#D97706;">●</strong> Maintenance: ${maintCount}</span>
          <span><strong style="color:#DC2626;">●</strong> Inactive/Down: ${downCount}</span>
        </div>
      </div>
      <div class="ops-health-bar">
        <div style="width: ${(availCount / totalMach) * 100}%; background: #16A34A;" title="Available"></div>
        <div style="width: ${(maintCount / totalMach) * 100}%; background: #D97706;" title="Maintenance"></div>
        <div style="width: ${(downCount / totalMach) * 100}%; background: #DC2626;" title="Inactive"></div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   1. STAFF OPERATIONS QUEUE (MASTER BOOKINGS)
   ========================================================================== */
function renderStaffOperationsView(content) {
  const filter = state.staffBookingFilter || 'all';
  const q = state.searchQuery || '';

  const bookings = (state.bookings || []).filter(b => {
    const matchesTab =
      filter === 'all' ||
      (filter === 'pending' && b.status === 'Waiting for Staff Approval') ||
      (filter === 'emergency' && b.isEmergency) ||
      (filter === 'approved' && b.status === 'Approved') ||
      (filter === 'completed' && b.status === 'Completed') ||
      (filter === 'cancelled' && (b.status === 'Cancelled' || b.status === 'Missed Time Slot'));

    const matchesQuery =
      !q ||
      b.id.toLowerCase().includes(q) ||
      (b.studentName || '').toLowerCase().includes(q) ||
      (b.studentId || '').toLowerCase().includes(q) ||
      (b.machineName || '').toLowerCase().includes(q) ||
      (b.material || '').toLowerCase().includes(q) ||
      (b.projectTitle || '').toLowerCase().includes(q);

    return matchesTab && matchesQuery;
  });

  content.innerHTML = `
    ${renderStaffTelemetryHeader()}

    <div class="card">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 class="card-title"><i data-lucide="layers" style="color: var(--primary);"></i> Master Booking & Token Control</h3>
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Approve reservations, issue lab entry tokens, complete sessions, or cancel requests via Supabase RPC.</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMasterBookings()">
          <i data-lucide="refresh-cw"></i> Sync Bookings
        </button>
      </div>

      <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px;">
        ${[
          { key: 'all', label: `All (${(state.bookings || []).length})` },
          { key: 'pending', label: 'Pending Approval' },
          { key: 'emergency', label: 'Emergency' },
          { key: 'approved', label: 'Approved / Active' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled / Missed' }
        ].map(t => `
          <button class="btn btn-sm ${filter === t.key ? 'btn-primary' : 'btn-outline'}" onclick="state.staffBookingFilter='${t.key}'; renderView();">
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
              <th>Machine & Job Specs</th>
              <th>Material Order</th>
              <th>Schedule</th>
              <th>Status</th>
              <th>Staff Controls</th>
            </tr>
          </thead>
          <tbody>
            ${bookings.length === 0 ? `
              <tr><td colspan="7" style="text-align: center; padding: 32px; color: var(--text-muted);">No bookings match the current filter.</td></tr>
            ` : bookings.map(b => `
              <tr>
                <td>
                  <strong class="mono-code">${escapeHtml(b.id)}</strong>
                  ${b.isEmergency ? '<div style="margin-top:4px;"><span class="badge badge-cancelled">EMERGENCY</span></div>' : ''}
                </td>
                <td>
                  <strong>${escapeHtml(b.studentName)}</strong>
                  <div class="mono-code" style="font-size: 10.5px; color: var(--text-muted);">${escapeHtml(String(b.studentId || '').slice(0, 13))}...</div>
                </td>
                <td style="max-width: 260px;">
                  <strong>${escapeHtml(b.machineName)}</strong>
                  <div style="font-size: 11.5px; color: var(--text-muted); margin-top: 2px;">${escapeHtml(b.projectTitle)}</div>
                </td>
                <td>
                  <strong>${escapeHtml(b.material)}</strong>
                  ${b.quantity ? `<span style="color: var(--text-muted);"> × ${b.quantity}</span>` : ''}
                  <div class="mono-code" style="font-size: 12px; color: var(--primary); font-weight: 600;">${formatINR(b.materialCost || 0)}</div>
                </td>
                <td>
                  <strong>${escapeHtml(b.date)}</strong>
                  <div style="font-size: 11px; color: var(--text-muted);">${escapeHtml(b.timeSlot)}</div>
                </td>
                <td>
                  <span class="badge ${b.status === 'Approved' || b.status === 'Completed' ? 'badge-approved' : (b.status === 'Waiting for Staff Approval' ? 'badge-pending' : 'badge-cancelled')}">
                    ${escapeHtml(b.status)}
                  </span>
                </td>
                <td>
                  ${b.staffApproval === 'Waiting for Approval' ? `
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      <button class="btn btn-secondary btn-sm" onclick="staffAction('${escapeHtml(b.id)}', 'Approve')">Approve & Token</button>
                      <button class="btn btn-danger btn-sm" onclick="staffAction('${escapeHtml(b.id)}', 'Reject')">Reject</button>
                    </div>
                  ` : (b.status === 'Approved' ? `
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      <button class="btn btn-outline btn-sm" onclick="showTokenModal('${escapeHtml(b.id)}')">Token</button>
                      <button class="btn btn-primary btn-sm" onclick="staffAction('${escapeHtml(b.id)}', 'Complete')">Complete</button>
                      <button class="btn btn-danger btn-sm" onclick="staffAction('${escapeHtml(b.id)}', 'Reject')">Cancel</button>
                    </div>
                  ` : `
                    <span style="font-size: 11px; color: var(--text-muted);">${escapeHtml(b.status)}</span>
                  `)}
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
   2. STAFF MACHINE FLEET & STATUS CONTROLS
   ========================================================================== */
function renderStaffMachineControlView(content) {
  const q = state.searchQuery || '';
  const machines = (state.machines || []).filter(m =>
    !q || m.name.toLowerCase().includes(q) || (m.category || '').toLowerCase().includes(q)
  );

  content.innerHTML = `
    ${renderStaffTelemetryHeader()}

    <div class="card" style="margin-bottom: 18px;">
      <div class="card-header" style="margin-bottom: 10px;">
        <div>
          <h3 class="card-title"><i data-lucide="cpu" style="color: var(--primary);"></i> Database Equipment Status Console</h3>
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
            Manage live status of existing Supabase machine records (IDs #2–#6). Accurate 11-machine catalog mapping: 1 CO2 Laser, 6 3D Printers (Fleet #2), 4 CNC & Fabrication types.
          </p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMachinesAndMaterials().then(() => renderView())">
          <i data-lucide="refresh-cw"></i> Refresh Fleet
        </button>
      </div>
    </div>

    <div class="ops-machine-grid">
      ${machines.map(m => {
        const sLower = String(m.liveStatus || '').toLowerCase();
        const panelClass = sLower === 'available' ? 'status-available' : (sLower.includes('repair') || sLower.includes('maintenance') ? 'status-maintenance' : (sLower.includes('not working') ? 'status-inactive' : ''));
        return `
          <div class="ops-machine-panel ${panelClass}">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
              <div>
                <span class="mono-code" style="font-size: 11px; color: var(--text-muted);">DB ID #${escapeHtml(m.id)}</span>
                <h4 style="font-size: 15px; font-weight: 700; margin-top: 2px;">${escapeHtml(m.name)}</h4>
              </div>
              <span class="badge ${m.liveStatus === 'Available' ? 'badge-available' : (m.liveStatus === 'Booked' ? 'badge-booked' : (m.liveStatus === 'Under Repair' || m.liveStatus === 'Waiting for Maintenance' ? 'badge-repair' : 'badge-not-working'))}">
                ${escapeHtml(m.liveStatus)}
              </span>
            </div>

            <p style="font-size: 12px; color: var(--text-muted); margin: 8px 0 10px;">${escapeHtml(m.description || m.category)}</p>

            <div style="font-size: 11px; color: var(--text-muted); padding: 8px 10px; background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 4px;">
              Lead Tech: <strong>${escapeHtml(m.personResponsible)}</strong> • Materials Linked: <strong>${(m.materials || []).length}</strong>
            </div>

            <div style="font-size: 11px; font-weight: 700; margin-top: 12px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--text-muted);">Set Operational Status</div>
            <div class="ops-status-btns">
              <button class="btn btn-outline btn-sm" onclick="persistStaffMachineStatus('${escapeHtml(m.id)}', 'Available')">Available</button>
              <button class="btn btn-outline btn-sm" onclick="persistStaffMachineStatus('${escapeHtml(m.id)}', 'Under Repair')">Maintenance</button>
              <button class="btn btn-danger btn-sm" onclick="persistStaffMachineStatus('${escapeHtml(m.id)}', 'Not Working')">Inactive</button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

async function persistStaffMachineStatus(machineId, newUiStatus) {
  if (state.currentRole !== 'staff' && state.currentRole !== 'admin') {
    showToast('Unauthorized: Only approved Staff or Admins can modify machine status.', 'error');
    return;
  }

  const m = state.machines.find(x => String(x.id) === String(machineId));
  if (!m) return;

  let dbStatus = 'available';
  if (newUiStatus === 'Under Repair' || newUiStatus === 'Waiting for Maintenance') dbStatus = 'maintenance';
  else if (newUiStatus === 'Not Working') dbStatus = 'inactive';
  else if (newUiStatus === 'Booked') dbStatus = 'booked';

  if (window.supabaseClient && !isNaN(parseInt(m.id, 10))) {
    try {
      const { data, error } = await window.supabaseClient
        .from('machines')
        .update({ status: dbStatus })
        .eq('id', parseInt(m.id, 10))
        .select('id, status');

      if (!error && data && data.length > 0) {
        m.status = dbStatus;
        m.liveStatus = newUiStatus;
        showToast(`Updated ${m.name} status to ${newUiStatus} in Supabase.`);
        renderView();
        return;
      }
      console.warn('⚠️ [FabLab Hub] Direct machines update blocked or empty:', error?.message);
    } catch (err) {
      console.warn('⚠️ [FabLab Hub] Machine update exception:', err);
    }
  }

  // Fallback for session when RLS does not permit direct Staff UPDATE on public.machines
  m.status = dbStatus;
  m.liveStatus = newUiStatus;
  showToast(`Updated ${m.name} to ${newUiStatus} for this session (DB persistence requires a Staff UPDATE policy on public.machines).`, 'info');
  renderView();
}

/* ==========================================================================
   3. STAFF LIVE MATERIALS & STOCK INVENTORY
   ========================================================================== */
function renderStaffMaterialsControlView(content) {
  const q = state.searchQuery || '';
  const materials = getLiveStaffMaterialsList().filter(m =>
    !q || (m.name || '').toLowerCase().includes(q) || (m.unit || '').toLowerCase().includes(q)
  );

  content.innerHTML = `
    ${renderStaffTelemetryHeader()}

    <div class="card">
      <div class="card-header" style="flex-wrap: wrap; gap: 12px;">
        <div>
          <h3 class="card-title"><i data-lucide="box" style="color: var(--primary);"></i> Raw Material & Filament Stock Registry</h3>
          <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">Live inventory from Supabase <span class="mono-code">public.materials</span>.</p>
        </div>
        <button class="btn btn-outline btn-sm" onclick="fetchSupabaseMachinesAndMaterials().then(() => renderView())">
          <i data-lucide="refresh-cw"></i> Sync Stock
        </button>
      </div>

      <div class="table-responsive">
        <table class="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Material Name</th>
              <th>Stock On Hand</th>
              <th>Unit Price (₹)</th>
              <th>Active</th>
              <th>Condition</th>
              <th>Stock Adjustment</th>
            </tr>
          </thead>
          <tbody>
            ${materials.length === 0 ? `
              <tr><td colspan="7" style="text-align: center; padding: 28px; color: var(--text-muted);">No materials found.</td></tr>
            ` : materials.map(mat => {
              const qty = Number(mat.stock_quantity || 0);
              const isGram = String(mat.unit || '').toLowerCase().includes('gram');
              const step = isGram ? 500 : 5;
              const statusBadge = qty <= 0
                ? '<span class="badge badge-not-working">Out of Stock</span>'
                : ((isGram ? qty < 1000 : qty <= 5)
                  ? '<span class="badge badge-booked">Low Stock</span>'
                  : '<span class="badge badge-available">In Stock</span>');

              return `
                <tr>
                  <td class="mono-code">#${escapeHtml(mat.id)}</td>
                  <td><strong>${escapeHtml(mat.name)}</strong></td>
                  <td><strong class="mono-code" style="font-size: 14px;">${qty}</strong> <span style="color: var(--text-muted);">${escapeHtml(mat.unit)}</span></td>
                  <td class="mono-code"><strong>${formatINR(mat.price)}</strong> / ${escapeHtml(mat.unit)}</td>
                  <td>${mat.active !== false ? '<span class="badge badge-approved">Active</span>' : '<span class="badge badge-cancelled">Inactive</span>'}</td>
                  <td>${statusBadge}</td>
                  <td>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                      <button class="btn btn-outline btn-sm" onclick="persistStaffStockAdjust('${escapeHtml(mat.id)}', ${step})">+${step}</button>
                      <button class="btn btn-outline btn-sm" ${qty <= 0 ? 'disabled' : ''} onclick="persistStaffStockAdjust('${escapeHtml(mat.id)}', -${step})">-${step}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function persistStaffStockAdjust(matId, delta) {
  if (state.currentRole !== 'staff' && state.currentRole !== 'admin') {
    showToast('Unauthorized: Only approved Staff or Admins can adjust material stock.', 'error');
    return;
  }

  const mat = state.materialsById && state.materialsById[String(matId)];
  if (!mat) {
    adjustStock(matId, delta);
    return;
  }

  const nextQty = Math.max(0, Number(mat.stock_quantity || 0) + Number(delta));

  if (window.supabaseClient && !isNaN(parseInt(matId, 10))) {
    try {
      const { data, error } = await window.supabaseClient
        .from('materials')
        .update({ stock_quantity: nextQty })
        .eq('id', parseInt(matId, 10))
        .select('id, stock_quantity');

      if (!error && data && data.length > 0) {
        mat.stock_quantity = nextQty;
        await fetchSupabaseMachinesAndMaterials();
        showToast(`Updated ${mat.name} stock to ${nextQty} ${mat.unit} in Supabase.`);
        renderView();
        return;
      }
      console.warn('⚠️ [FabLab Hub] Direct materials update blocked or empty:', error?.message);
    } catch (err) {
      console.warn('⚠️ [FabLab Hub] Material stock update exception:', err);
    }
  }

  mat.stock_quantity = nextQty;
  showToast(`Adjusted ${mat.name} to ${nextQty} ${mat.unit} for this session (DB persistence requires a Staff UPDATE policy on public.materials).`, 'info');
  renderView();
}
