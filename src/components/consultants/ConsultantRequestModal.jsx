import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ConsultantRequestModal({ consultant, onClose }) {
  const [form, setForm] = useState({ user_name: '', user_email: '', user_phone: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [sharingAcknowledged, setSharingAcknowledged] = useState(false);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user) {
        setForm(prev => ({ ...prev, user_name: user.full_name || '', user_email: user.email || '' }));
      }
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.functions.invoke('createConsultantRequest', {
        consultantId: consultant.id,
        user_name: form.user_name,
        user_phone: form.user_phone,
        message: form.message
      });
      setSent(true);
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || 'Unable to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {sent ? 'Request Sent!' : `Request Consultation — ${consultant.full_name}`}
          </DialogTitle>
        </DialogHeader>

        {sent ? (
          <div className="text-center py-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 mb-4">
              <CheckCircle className="w-7 h-7 text-emerald-600" />
            </div>
            <p className="text-slate-600 mb-4">
              Your request has been sent to <strong>{consultant.full_name}</strong>. They will contact you shortly.
            </p>
            <Button onClick={onClose} className="bg-emerald-600 hover:bg-emerald-700 w-full">Done</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Name *</label>
              <Input required value={form.user_name} onChange={e => setForm(p => ({ ...p, user_name: e.target.value }))} placeholder="Full name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Email *</label>
              <Input required readOnly type="email" value={form.user_email} className="bg-slate-100" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
              <Input value={form.user_phone} onChange={e => setForm(p => ({ ...p, user_phone: e.target.value }))} placeholder="+234 800 000 0000" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Describe your tax issue *</label>
              <Textarea
                required
                value={form.message}
                onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                placeholder="Briefly describe what you need help with..."
                rows={4}
              />
            </div>
            <label className="flex items-start gap-3 rounded-r-xl border-l-4 border-[#ef8354] bg-[#fff1ea] p-3 text-sm">
              <input type="checkbox" required checked={sharingAcknowledged} onChange={e => setSharingAcknowledged(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#1d70b8]" />
              <span>I understand that my contact details and message will be shared with the consultant I selected so they can respond to this request.</span>
            </label>
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
              <Button type="submit" disabled={loading} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                {loading ? 'Sending...' : 'Send Request'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
