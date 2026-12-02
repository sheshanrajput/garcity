// GarCity Role-Based Access Control Configuration
// Exactly SIX user roles and their permission matrices

const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  BUYER: 'BUYER',
  SELLER: 'SELLER',
  BROKER: 'BROKER',
  DEVELOPER: 'DEVELOPER',
  LEGAL_CONSULTANT: 'LEGAL_CONSULTANT',
};

const ALL_ROLES = Object.values(ROLES);

// Role Permissions Matrix
const ROLE_PERMISSIONS = {
  SUPER_ADMIN: [
    '*', // Full platform access to every module and action
  ],

  BUYER: [
    'properties:read',
    'properties:shortlist',
    'properties:compare',
    'properties:save_search',
    'enquiries:create',
    'enquiries:read:own',
    'site_visits:request',
    'site_visits:read:own',
    'consultations:request',
    'consultations:read:own',
    'consultations:upload_document',
    'bookings:create',
    'bookings:read:own',
    'payments:create',
    'payments:read:own',
    'complaints:create',
    'complaints:read:own',
    'reviews:create',
    'profile:manage:own',
  ],

  SELLER: [
    'properties:read',
    'properties:create',
    'properties:read:own',
    'properties:update:own',
    'properties:delete:own',
    'properties:upload_media',
    'enquiries:read:own_properties',
    'enquiries:respond:own_properties',
    'site_visits:read:own_properties',
    'site_visits:update:own_properties',
    'profile:manage:own',
  ],

  BROKER: [
    'properties:read',
    'properties:create',
    'properties:read:own',
    'properties:update:own',
    'leads:read:assigned',
    'leads:create',
    'leads:update:assigned',
    'leads:add_notes',
    'site_visits:manage:assigned',
    'deals:read:own',
    'deals:manage:own',
    'commissions:read:own',
    'clients:manage:own',
    'profile:manage:own',
  ],

  DEVELOPER: [
    'properties:read',
    'projects:create',
    'projects:read:own',
    'projects:update:own',
    'projects:towers:manage',
    'projects:floors:manage',
    'projects:units:manage',
    'projects:construction_updates:manage',
    'projects:enquiries:read:own',
    'projects:site_visits:manage:own',
    'projects:bookings:read:own',
    'profile:manage:own',
  ],

  LEGAL_CONSULTANT: [
    'consultations:read:assigned',
    'consultations:accept_reject',
    'consultations:manage_appointments',
    'documents:review:assigned',
    'documents:update_status',
    'consultations:fees:read:own',
    'profile:manage:own',
  ],
};

/**
 * Checks if a role has a specific permission
 * @param {string} role 
 * @param {string} permission 
 * @returns {boolean}
 */
function hasPermission(role, permission) {
  if (!role || !ROLE_PERMISSIONS[role]) return false;
  const permissions = ROLE_PERMISSIONS[role];
  if (permissions.includes('*')) return true; // Super Admin has wildcard
  return permissions.includes(permission);
}

module.exports = {
  ROLES,
  ALL_ROLES,
  ROLE_PERMISSIONS,
  hasPermission,
};
