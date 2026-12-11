import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authApi,
  candidateApi,
  referrerApi,
  adminApi,
  getAuthToken,
  setAuthToken,
  extractApiErrorMessage,
} from '../services/api';
import { ROLES, VERIFICATION_STATUS } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [authLoading, setAuthLoading] = useState(true);

  const loadAdminUsers = useCallback(async (role) => {
    if (role !== ROLES.ADMIN) {
      setUsers([]);
      return;
    }
    try {
      const list = await adminApi.getUsers();
      setUsers(Array.isArray(list) ? list : []);
    } catch {
      setUsers([]);
    }
  }, []);

  const hydrateSession = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setCurrentUser(null);
      setUsers([]);
      setAuthLoading(false);
      return;
    }

    try {
      const user = await authApi.me();
      setCurrentUser(user);
      await loadAdminUsers(user?.role);
    } catch {
      setAuthToken(null);
      setCurrentUser(null);
      setUsers([]);
    } finally {
      setAuthLoading(false);
    }
  }, [loadAdminUsers]);

  useEffect(() => {
    hydrateSession();

    const handleUnauthorized = () => {
      setAuthToken(null);
      setCurrentUser(null);
      setUsers([]);
    };

    window.addEventListener('skill2refer:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('skill2refer:unauthorized', handleUnauthorized);
  }, [hydrateSession]);

  const login = async (email, password, expectedRole) => {
    try {
      const data = await authApi.login({ email, password });
      const user = data?.user;
      if (!user || !data?.token) {
        return {
        success: false,
        message: 'Invalid authentication response from server.',
        error: 'Invalid authentication response from server.',
      };
      }

      if (expectedRole && user.role !== expectedRole) {
        const msg = `This account is registered as "${user.role}". Please sign in using the ${user.role} portal tab.`;
        return {
          success: false,
          message: msg,
          error: msg,
        };
      }

      setAuthToken(data.token);
      setCurrentUser(user);
      await loadAdminUsers(user.role);
      return { success: true, user };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Invalid email or password.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const register = async (userData) => {
    try {
      const data = await authApi.register(userData);
      const user = data?.user;
      if (!user || !data?.token) {
        return {
          success: false,
          message: 'Registration failed. Please try again.',
          error: 'Registration failed. Please try again.',
        };
      }

      setAuthToken(data.token);
      setCurrentUser(user);
      setUsers([]);
      return { success: true, user };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to complete registration.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const logout = () => {
    const token = getAuthToken();
    setAuthToken(null);
    setCurrentUser(null);
    setUsers([]);
    if (token) {
      authApi.logout().catch(() => {});
    }
  };

  const forgotPassword = async (email) => {
    try {
      const data = await authApi.forgotPassword({ email });
      return {
        success: true,
        message: data?.message || 'Password reset instructions have been processed.',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiErrorMessage(err, 'Unable to process password reset request.'),
      };
    }
  };

  const toggleUserStatus = async (userId, reason) => {
    try {
      const updated = await adminApi.toggleUserStatus(userId, reason);
      setUsers((prev) => prev.map((u) => (String(u.id) === String(updated.id) ? updated : u)));
      const msg = `Account status updated to ${updated.status}.`;
      return { success: true, user: updated, message: msg };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to update user account status.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const verifyReferrerStatus = async (userId, status, reason = '') => {
    try {
      const updated = await adminApi.verifyReferrer(userId, { status, reason });
      setUsers((prev) => prev.map((u) => (String(u.id) === String(updated.id) ? updated : u)));
      return { success: true, user: updated };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to update referrer verification status.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      let updated;
      if (currentUser?.role === ROLES.CANDIDATE) {
        updated = await candidateApi.updateProfile(updates);
      } else if (currentUser?.role === ROLES.REFERRER) {
        updated = await referrerApi.updateProfile(updates);
      } else if (currentUser?.role === ROLES.ADMIN) {
        updated = await adminApi.updateProfile(updates);
      } else {
        return {
          success: false,
          message: 'No active authenticated user session.',
          error: 'No active authenticated user session.',
        };
      }

      setCurrentUser(updated);
      if (updated?.role === ROLES.ADMIN) {
        setUsers((prev) => prev.map((u) => (String(u.id) === String(updated.id) ? updated : u)));
      }
      return { success: true, user: updated };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to update profile.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const updateAdminProfile = async (updates) => {
    try {
      const updated = await adminApi.updateProfile(updates);
      setCurrentUser(updated);
      setUsers((prev) => prev.map((u) => (String(u.id) === String(updated.id) ? updated : u)));
      return { success: true, user: updated };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Failed to update administrator profile.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const changePassword = async (arg1, arg2, arg3) => {
    // Support both (currentPassword, newPassword) and legacy (userId, currentPassword, newPassword)
    const currentPassword = arg3 !== undefined ? arg2 : arg1;
    const newPassword = arg3 !== undefined ? arg3 : arg2;
    try {
      const data = await authApi.changePassword({ currentPassword, newPassword });
      return {
        success: true,
        message: data?.message || 'Password updated successfully.',
      };
    } catch (err) {
      const msg = extractApiErrorMessage(err, 'Unable to change password.');
      return {
        success: false,
        message: msg,
        error: msg,
      };
    }
  };

  const isAuthenticated = Boolean(currentUser && currentUser.status === 'active');
  const isCandidate = currentUser?.role === ROLES.CANDIDATE;
  const isReferrer = currentUser?.role === ROLES.REFERRER;
  const isAdmin = currentUser?.role === ROLES.ADMIN;
  const isVerifiedReferrer =
    isReferrer && currentUser?.verificationStatus === VERIFICATION_STATUS.APPROVED;

  const value = {
    currentUser,
    setCurrentUser,
    users,
    setUsers,
    authLoading,
    refreshUsers: () => loadAdminUsers(currentUser?.role),
    login,
    register,
    logout,
    forgotPassword,
    toggleUserStatus,
    verifyReferrerStatus,
    updateUserProfile,
    updateAdminProfile,
    changePassword,
    isAuthenticated,
    isCandidate,
    isReferrer,
    isAdmin,
    isVerifiedReferrer,
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center text-slate-300 text-sm">
        Loading Skill2Refer workspace...
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
