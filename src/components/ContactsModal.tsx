import React from 'react';
import { 
  Users, 
  Phone, 
  Mail, 
  Send, 
  CheckCircle, 
  X, 
  ShieldCheck, 
  Bell, 
  Plus 
} from 'lucide-react';
import { EmergencyContact } from '../types';

interface ContactsModalProps {
  contacts: EmergencyContact[];
  onClose: () => void;
  onSendTestNotification: (contact: EmergencyContact) => void;
}

export const ContactsModal: React.FC<ContactsModalProps> = ({
  contacts,
  onClose,
  onSendTestNotification,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05080F]/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-[#0A141E] border border-[#00F0FF]/60 rounded-3xl p-6 shadow-2xl hud-panel">
        <div className="hud-corner-tl" />
        <div className="hud-corner-br" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-hud text-base font-bold uppercase tracking-wider text-white">
                Emergency Contacts & Dispatch Directory
              </h3>
              <p className="text-xs font-mono-hud text-slate-400">
                Automated multi-channel SOS alerts (SMS, Voice, SMTP, CAD).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contact Cards List */}
        <div className="space-y-3 font-mono-hud text-xs max-h-[420px] overflow-y-auto pr-1">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="p-3.5 rounded-xl bg-[#05080F]/90 border border-slate-800 hover:border-[#00F0FF]/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-white text-sm font-bold">{contact.name}</strong>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                      {contact.role}
                    </span>
                  </div>

                  <div className="mt-2 space-y-1 text-slate-300">
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#00FF88]" />
                      <span>{contact.phone}</span>
                      <span className="text-[10px] text-slate-500">(Instant SMS Gateway)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#00F0FF]" />
                      <span>{contact.email}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onSendTestNotification(contact)}
                  className="px-3 py-1.5 rounded-lg bg-[#00F0FF]/15 border border-[#00F0FF]/60 text-[#00F0FF] hover:bg-[#00F0FF]/25 transition font-hud font-bold text-xs uppercase cursor-pointer flex items-center gap-1.5 active:scale-95"
                  title="Simulate SMS/Email dispatch"
                >
                  <Send className="w-3 h-3" />
                  <span>Test Alert</span>
                </button>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 text-[#00FF88]">
                  <CheckCircle className="w-3 h-3" /> Verification Webhook Active
                </span>
                <span>Priority: Tier 1 Auto-Dispatch</span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono-hud text-slate-400">
          <span>Simulation Mode: All SMS/Emails logged client-side</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-white hover:bg-slate-800 transition font-hud text-xs uppercase cursor-pointer"
          >
            Close Directory
          </button>
        </div>

      </div>
    </div>
  );
};
