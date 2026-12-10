/**
 * FabLab Hub – Supabase Client Initialization & Safe Connection Test
 * 
 * ============================================================================
 * SUPABASE CREDENTIALS CONFIGURATION:
 * ============================================================================
 * - Use ONLY your Public Publishable 'anon' key.
 * - NEVER put your 'service_role' or secret key in browser code!
 * ============================================================================
 */

console.log('📦 [FabLab Hub] supabase-client.js loaded successfully.');

const SUPABASE_CONFIG = {
  // Supabase Project Base URL (clean base URL, e.g. https://xyz.supabase.co)
  url: 'https://jovqxtpgqcsipbdfgenk.supabase.co',

  // Supabase Public Publishable Key
  anonKey: 'sb_publishable_w8ig2OT7f60fAYBPC31uhg_pItu8M0R'
};

// Global Supabase client instance reference & early recovery detection flag
window.supabaseClient = null;
window.__fablabRecoveryDetected = false;
window.__fablabClientAuthHooked = false;

// Capture URL recovery indicators BEFORE createClient() parses/strips window.location.hash
(function captureInitialRecoveryState() {
  try {
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    if (hash.includes('type=recovery') || search.includes('type=recovery')) {
      window.__fablabRecoveryDetected = true;
    }
  } catch (err) {
    // Ignore restricted window.location access
  }
})();

// Helper to sanitize base URL
function getCleanSupabaseUrl() {
  if (!SUPABASE_CONFIG.url) return '';
  return SUPABASE_CONFIG.url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
}

// Check if credentials are set and not placeholder
function isSupabaseConfigured() {
  const url = getCleanSupabaseUrl();
  const key = (SUPABASE_CONFIG.anonKey || '').trim();
  return (
    url.length > 0 && 
    !url.includes('YOUR_SUPABASE_PROJECT_URL') &&
    key.length > 0 && 
    !key.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

// Initialize Supabase Client
function initSupabaseClient() {
  if (window.supabaseClient) {
    return window.supabaseClient;
  }

  if (typeof window.supabase === 'undefined') {
    return null;
  }

  if (isSupabaseConfigured()) {
    try {
      const cleanUrl = getCleanSupabaseUrl();
      window.supabaseClient = window.supabase.createClient(cleanUrl, SUPABASE_CONFIG.anonKey.trim());
      console.log('✅ [FabLab Hub] Supabase client initialized successfully (' + cleanUrl + ').');

      // Subscribe immediately before DOMContentLoaded so PASSWORD_RECOVERY is never missed
      if (!window.__fablabClientAuthHooked && window.supabaseClient?.auth?.onAuthStateChange) {
        window.__fablabClientAuthHooked = true;
        window.supabaseClient.auth.onAuthStateChange((event) => {
          if (event === 'PASSWORD_RECOVERY') {
            window.__fablabRecoveryDetected = true;
            if (typeof window.openPasswordResetMode === 'function') {
              window.openPasswordResetMode();
              if (typeof window.showAuthAlert === 'function') {
                window.showAuthAlert('Password recovery session verified. Please enter and confirm your new password below.', 'info');
              }
            }
          } else if (event === 'SIGNED_OUT') {
            window.__fablabRecoveryDetected = false;
          }
        });
      }

      return window.supabaseClient;
    } catch (err) {
      console.error('❌ [FabLab Hub] Error initializing Supabase client:', err.message);
      return null;
    }
  }
  return null;
}

// Attempt initialization immediately on script evaluation
initSupabaseClient();

// Also attempt initialization on DOMContentLoaded if CDN script loaded asynchronously
window.addEventListener('DOMContentLoaded', () => {
  initSupabaseClient();
});

/**
 * Safe Connection Test Function
 * 
 * Available both as a global function `testSupabaseConnection()` 
 * and on `window.testSupabaseConnection()`.
 */
async function testSupabaseConnection() {
  console.log('🔍 [FabLab Hub] Testing Supabase connection...');

  const client = initSupabaseClient();

  if (!client) {
    if (!isSupabaseConfigured()) {
      const msg = '⚠️ Supabase credentials not found or incomplete in supabase-client.js.';
      console.warn(msg);
      if (typeof showToast === 'function') showToast(msg, 'error');
      return { connected: false, message: msg };
    }

    if (typeof window.supabase === 'undefined') {
      const msg = '⚠️ Supabase CDN script has not finished loading. Please check your internet connection.';
      console.warn(msg);
      if (typeof showToast === 'function') showToast(msg, 'error');
      return { connected: false, message: msg };
    }

    const msg = '❌ Could not initialize Supabase client. Please check your URL and Key format in supabase-client.js.';
    console.error(msg);
    if (typeof showToast === 'function') showToast(msg, 'error');
    return { connected: false, message: msg };
  }

  try {
    // Non-intrusive ping to check connectivity & key validity
    const { data, error } = await client.auth.getSession();

    if (error) {
      console.error('❌ [FabLab Hub] Supabase response error:', error.message);
      if (typeof showToast === 'function') showToast(`Connection Error: ${error.message}`, 'error');
      return { connected: false, error: error.message };
    }

    console.log('🎉 [FabLab Hub] Supabase connection test SUCCESSFUL!');
    console.log('Connected to:', getCleanSupabaseUrl());
    console.log('Authentication service responded OK.');
    if (typeof showToast === 'function') showToast('Supabase connected successfully!', 'info');
    return { connected: true, message: 'Successfully connected to Supabase backend.' };
  } catch (err) {
    console.error('❌ [FabLab Hub] Network exception:', err.message);
    if (typeof showToast === 'function') showToast(`Network Error: ${err.message}`, 'error');
    return { connected: false, error: err.message };
  }
}

// Expose globally on window
window.testSupabaseConnection = testSupabaseConnection;
