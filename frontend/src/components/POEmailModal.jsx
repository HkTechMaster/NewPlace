import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const RECIPIENT_OPTIONS = [
  { value: 'all',        label: '👥 All Participants' },
  { value: 'in_process', label: '🔄 In Process Only' },
  { value: 'selected',   label: '✅ Selected Only' },
  { value: 'rejected',   label: '❌ Not Selected Only' },
];

export default function POEmailModal({ drive, onClose }) {
  const [subject,       setSubject]       = useState('');
  const [message,       setMessage]       = useState('');
  const [recipientType, setRecipientType] = useState('all');
  const [sending,       setSending]       = useState(false);

  const recipientCount = () => {
    if (!drive?.participants) return 0;
    if (recipientType === 'all')        return drive.participants.length;
    if (recipientType === 'in_process') return drive.participants.filter(p => p.finalStatus === 'in_process').length;
    if (recipientType === 'selected')   return drive.participants.filter(p => p.finalStatus === 'selected').length;
    if (recipientType === 'rejected')   return drive.participants.filter(p => p.finalStatus === 'rejected').length;
    return 0;
  };

  const handleSend = async () => {
    if (!subject.trim()) return toast.error('Subject required');
    if (!message.trim()) return toast.error('Message required');
    if (recipientCount() === 0) return toast.error('No recipients match this filter');

    setSending(true);
    try {
      const res = await axios.post(`/drives/${drive._id}/send-email`, {
        subject:       subject.trim(),
        message:       message.trim(),
        recipientType,
      });
      toast.success(res.data.message || 'Emails sent!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send emails');
    } finally {
      setSending(false);
    }
  };

  const s = {
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
    modal:   { width: '100%', maxWidth: 520, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 28, boxShadow: '0 24px 60px rgba(0,0,0,0.5)' },
    header:  { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
    title:   { fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 },
    closeBtn:{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18, cursor: 'pointer' },
    label:   { display: 'block', fontSize: '0.73rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, marginTop: 16 },
    input:   { width: '100%', padding: '9px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', fontFamily: 'var(--font-body)' },
    textarea:{ width: '100%', padding: '9px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--text-primary)', outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: 130, fontFamily: 'var(--font-body)', lineHeight: 1.6 },
    recipientGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 },
    recipientBtn:  (active) => ({ padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: `1px solid ${active ? '#3b82f6' : 'var(--border)'}`, background: active ? 'rgba(59,130,246,0.12)' : 'var(--bg-secondary)', color: active ? '#3b82f6' : 'var(--text-muted)', fontSize: '0.78rem', fontWeight: active ? 700 : 400, cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-body)' }),
    footer:  { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 },
    cancelBtn: { padding: '9px 18px', background: 'none', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '0.875rem', fontFamily: 'var(--font-body)', cursor: 'pointer' },
    sendBtn:   { padding: '9px 22px', background: '#3b82f6', border: 'none', borderRadius: 'var(--radius-sm)', color: '#fff', fontSize: '0.875rem', fontWeight: 700, fontFamily: 'var(--font-body)', cursor: sending ? 'not-allowed' : 'pointer', opacity: sending ? 0.7 : 1 },
  };

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.header}>
          <span style={s.title}>📧 Send Email to Participants</span>
          <button style={s.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* Drive info */}
        <div style={{ padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>
          Drive: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{drive?.company} — {drive?.title}</span>
          <span style={{ marginLeft: 12 }}>({drive?.participants?.length || 0} total participants)</span>
        </div>

        {/* Recipient filter */}
        <label style={s.label}>Send To</label>
        <div style={s.recipientGrid}>
          {RECIPIENT_OPTIONS.map(opt => (
            <button key={opt.value} style={s.recipientBtn(recipientType === opt.value)} onClick={() => setRecipientType(opt.value)}>
              {opt.label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.72rem', color: '#3b82f6', marginTop: 6, fontWeight: 600 }}>
          → {recipientCount()} recipient{recipientCount() !== 1 ? 's' : ''} will receive this email
        </div>

        {/* Subject */}
        <label style={s.label}>Subject *</label>
        <input style={s.input} placeholder="e.g. Next Round Schedule — TCS Drive" value={subject} onChange={e => setSubject(e.target.value)} maxLength={200} />

        {/* Message */}
        <label style={s.label}>Message *</label>
        <textarea style={s.textarea} placeholder="Write your message here..." value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} />
        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>{message.length}/2000</div>

        {/* Footer */}
        <div style={s.footer}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.sendBtn} onClick={handleSend} disabled={sending}>
            {sending ? 'Sending...' : `📧 Send to ${recipientCount()} Students`}
          </button>
        </div>
      </div>
    </div>
  );
}
