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
    // Save request record
    await base44.entities.ConsultantRequest.create({
      consultant_id: consultant.id,
      consultant_name: consultant.full_name,
      consultant_email: consultant.email,
      ...form,
      status: 'new'
    });
    // Send email to consultant
    await base44.functions.invoke('notifyConsultant', {
      consultantEmail: consultant.email,
      consultantName: consultant.full_name,
      userName: form.user_name,
      userEmail: form.user_email,
      userPhone: form.user_phone,
      message: form.message
    });
    setSent(true);
    setLoading(false);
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
              <Input required type="email" value={form.user_email} onChange={e => setForm(p => ({ ...p, user_email: e.target.value }))} placeholder="your@email.com" />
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