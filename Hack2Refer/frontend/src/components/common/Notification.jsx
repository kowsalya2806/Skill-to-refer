import React, { useState } from 'react';
import { FiBell, FiCheck, FiCheckCircle, FiInfo, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';

const Notification = () => {
  const { notifications, markNotificationRead, clearAllNotifications } = useApp();
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const userNotifs = notifications.filter(
    (n) => n.userId === currentUser?.id || !n.userId
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  return (
    <div style={{ position: 'relative' }}>
      {/* Bell Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'relative',
          padding: '8px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
        }}
      >
        <FiBell size={18} />
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            backgroundColor: 'var(--color-primary)',
            color: '#fff',
            fontSize: '0.65rem',
            fontWeight: 800,
            borderRadius: 'var(--radius-full)',
            width: '18px',
            height: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-glow)',
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Drawer */}
      {isOpen && (
        <>
          <div
            onClick={() => setIsOpen(false)}
            style={{ position: 'fixed', inset: 0, zIndex: 80 }}
          />
          <div style={{
            position: 'absolute',
            top: '46px',
            right: 0,
            width: '340px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 90,
            overflow: 'hidden',
          }}>
            <div style={{
              padding: '14px 18px',
              borderBottom: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                Notifications ({unreadCount} new)
              </span>
              {userNotifs.length > 0 && (
                <button
                  onClick={() => clearAllNotifications(currentUser?.id)}
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                  title="Clear all"
                >
                  <FiTrash2 size={12} /> Clear
                </button>
              )}
            </div>

            <div style={{ maxHeight: '360px', overflowY: 'auto' }}>
              {userNotifs.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  No new notifications.
                </div>
              ) : (
                userNotifs.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => { markNotificationRead(n.id); }}
                    style={{
                      padding: '14px 18px',
                      borderBottom: '1px solid var(--border-color)',
                      backgroundColor: n.read ? 'transparent' : 'rgba(139, 92, 246, 0.05)',
                      cursor: 'pointer',
                      transition: 'background var(--transition-fast)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <div style={{ marginTop: '2px' }}>
                        {n.type === 'success' ? (
                          <FiCheckCircle color="var(--color-success)" size={16} />
                        ) : (
                          <FiInfo color="var(--color-primary)" size={16} />
                        )}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                          {n.message}
                        </div>
                        {n.link && (
                          <Link
                            to={n.link}
                            onClick={() => setIsOpen(false)}
                            style={{ fontSize: '0.78rem', color: 'var(--color-primary)', display: 'inline-block', marginTop: '6px' }}
                          >
                            View Details →
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Notification;
