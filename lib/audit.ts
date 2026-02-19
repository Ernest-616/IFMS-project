import { AuditLog, AuditAction, User } from '../types';

const AUDIT_STORAGE_KEY = 'intel_faculty_audit_logs';

export const createAuditEntry = (
  user: User,
  action: AuditAction,
  description: string,
  target?: { id: string; name: string },
  metadata?: any
) => {
  const newEntry: AuditLog = {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    userId: user.id,
    userName: user.name,
    action,
    targetId: target?.id,
    targetName: target?.name,
    description,
    metadata
  };

  try {
    const existingLogs = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
    const updatedLogs = [newEntry, ...existingLogs].slice(0, 500); // Keep last 500 entries
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updatedLogs));
  } catch (e) {
    console.error('Audit Engine: Failed to commit log entry', e);
  }
};

export const getAuditLogs = (): AuditLog[] => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) || '[]');
  } catch (e) {
    return [];
  }
};

export const clearAuditLogs = () => {
  localStorage.removeItem(AUDIT_STORAGE_KEY);
};