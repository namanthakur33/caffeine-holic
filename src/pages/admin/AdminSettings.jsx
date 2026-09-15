import React, { useState, useEffect } from "react";
import { useSettings, useHours, useRecipients } from "@/lib/useBusinessData";
import { base44 } from "@/api/base44Client";
import { Loader2, Save, Upload, Plus, Trash2, UserPlus, Mail } from "lucide-react";
import { Image } from "@/components/ui/image";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AdminSettings() {
  const { data: settings, refetch: refetchSettings } = useSettings();
  const { data: hours, refetch: refetchHours } = useHours();
  const { data: recipients, refetch: refetchRec } = useRecipients();

  const [s, setS] = useState(null);
  const [savingS, setSavingS] = useState(false);
  const [h, setH] = useState([]);
  const [savingH, setSavingH] = useState(false);
  const [rec, setRec] = useState([]);
  const [savingRec, setSavingRec] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [admins, setAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  useEffect(() => { if (settings) setS({ ...settings }); }, [settings]);
  useEffect(() => { if (hours?.length) setH(hours.map((x) => ({ ...x }))); }, [hours]);
  useEffect(() => { if (recipients?.length) setRec(recipients.map((x) => ({ ...x }))); }, [recipients]);

  const loadAdmins = async () => {
    setLoadingAdmins(true);
    try {
      const list = await base44.entities.User.filter({ role: "admin" }, "created_date", 50);
      setAdmins(list || []);
    } catch (e) { /* ignore */ } finally { setLoadingAdmins(false); }
  };
  useEffect(() => { loadAdmins(); }, []);

  const inviteAdmin = async () => {
    const email = inviteEmail.trim();
    if (!email || !/.+@.+\..+/.test(email)) return alert("Enter a valid email address.");
    setInviting(true);
    try {
      await base44.users.inviteUser(email, "admin");
      setInviteEmail("");
      await loadAdmins();
      alert(`Invitation sent to ${email}. They'll get an email to set up their account as an admin.`);
    } catch (e) { alert(e.message); } finally { setInviting(false); }
  };

  const saveSettings = async () => {
    setSavingS(true);
    try {
      if (s.id) await base44.entities.BusinessSettings.update(s.id, {
        brand_name: s.brand_name, tagline: s.tagline,
        whatsapp_customer_number: s.whatsapp_customer_number, upi_id: s.upi_id, upi_qr_image: s.upi_qr_image,
        payment_instructions: s.payment_instructions, delivery_available: s.delivery_available !== false,
      });
      refetchSettings();
    } catch (e) { alert(e.message); } finally { setSavingS(false); }
  };

  const saveHours = async () => {
    setSavingH(true);
    try {
      await base44.entities.BusinessHours.bulkUpdate(h.map((x) => ({ id: x.id, open_time: x.open_time, close_time: x.close_time, is_open: x.is_open })));
      refetchHours();
    } catch (e) { alert(e.message); } finally { setSavingH(false); }
  };

  const saveRec = async () => {
    setSavingRec(true);
    try {
      await base44.entities.NotificationRecipient.bulkUpdate(rec.map((x) => ({ id: x.id, name: x.name, phone: x.phone, is_active: x.is_active })));
      refetchRec();
    } catch (e) { alert(e.message); } finally { setSavingRec(false); }
  };

  const uploadQr = async (file) => {
    setUploading(true);
    try {
      const r = await base44.integrations.Core.UploadPublicFile({ file });
      const next = { ...s, upi_qr_image: r.file_url };
      setS(next);
      if (s.id) await base44.entities.BusinessSettings.update(s.id, { upi_qr_image: r.file_url });
      refetchSettings();
    } catch (e) { alert(e.message); } finally { setUploading(false); }
  };

  if (!s) return <div className="flex justify-center pt-20"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Settings</h1>

      {/* Business settings */}
      <Section title="Business & Branding">
        <Input label="Brand Name" value={s.brand_name} onChange={(v) => setS({ ...s, brand_name: v })} />
        <Input label="Tagline" value={s.tagline} onChange={(v) => setS({ ...s, tagline: v })} />
        <Input label="Customer WhatsApp Number" value={s.whatsapp_customer_number || ""} onChange={(v) => setS({ ...s, whatsapp_customer_number: v })} placeholder="+91 8299378427" />
        <Input label="UPI ID" value={s.upi_id || ""} onChange={(v) => setS({ ...s, upi_id: v })} placeholder="caffeineholic@upi" />
        <div>
          <label className="text-sm font-medium text-muted-foreground">UPI QR Image</label>
          <div className="mt-1 flex items-center gap-3">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
              {s.upi_qr_image && <Image src={s.upi_qr_image} alt="QR" fittingType="fit" className="h-full w-full" />}
            </div>
            <label className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm cursor-pointer hover:bg-secondary">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload QR
              <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && uploadQr(e.target.files[0])} />
            </label>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Upload saves instantly and is shown to customers at checkout.</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Payment Instructions</label>
          <textarea value={s.payment_instructions || ""} onChange={(e) => setS({ ...s, payment_instructions: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.delivery_available !== false} onChange={(e) => setS({ ...s, delivery_available: e.target.checked })} className="accent-accent" />
          Delivery available (turn off to pause all orders)
        </label>
        <SaveBtn onClick={saveSettings} loading={savingS} />
      </Section>

      {/* Business hours */}
      <Section title="Business Hours">
        <p className="text-xs text-muted-foreground">Use 24h format. For overnight close past midnight, use hours above 24 (e.g. 26:00 = 2:00 AM next day).</p>
        {DAYS.map((day) => {
          const row = h.find((x) => x.day === day) || {};
          const idx = h.findIndex((x) => x.day === day);
          if (idx < 0) return null;
          return (
            <div key={day} className="flex items-center gap-2">
              <span className="w-24 text-sm font-medium">{day}</span>
              <input type="checkbox" checked={row.is_open} onChange={(e) => setH(h.map((x, i) => i === idx ? { ...x, is_open: e.target.checked } : x))} className="accent-accent" />
              <input type="text" value={row.open_time || ""} onChange={(e) => setH(h.map((x, i) => i === idx ? { ...x, open_time: e.target.value } : x))} placeholder="16:00" className="w-20 rounded-lg border border-input bg-background px-2 py-1.5 text-sm" />
              <span className="text-muted-foreground">–</span>
              <input type="text" value={row.close_time || ""} onChange={(e) => setH(h.map((x, i) => i === idx ? { ...x, close_time: e.target.value } : x))} placeholder="24:00" className="w-20 rounded-lg border border-input bg-background px-2 py-1.5 text-sm" />
            </div>
          );
        })}
        <SaveBtn onClick={saveHours} loading={savingH} />
      </Section>

      {/* Notification recipients */}
      <Section title="WhatsApp Notification Recipients">
        <p className="text-xs text-muted-foreground">These numbers receive new-order WhatsApp alerts (needs WhatsApp API credentials — see note below). Email alerts to admins are sent automatically.</p>
        {rec.map((r, i) => (
          <div key={r.id || i} className="flex items-center gap-2">
            <input value={r.name} onChange={(e) => setRec(rec.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} placeholder="Name" className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm" />
            <input value={r.phone} onChange={(e) => setRec(rec.map((x, j) => j === i ? { ...x, phone: e.target.value } : x))} placeholder="+91 ..." className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm" />
            <input type="checkbox" checked={r.is_active} onChange={(e) => setRec(rec.map((x, j) => j === i ? { ...x, is_active: e.target.checked } : x))} className="accent-accent" />
          </div>
        ))}
        <SaveBtn onClick={saveRec} loading={savingRec} />
      </Section>

      {/* Admin users */}
      <Section title="Manage Admin Panel Access">
        <p className="text-xs text-muted-foreground">Anyone listed here can log in and open the admin panel. Invite a teammate by email — they'll get a setup link.</p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@email.com"
              className="w-full rounded-lg border border-input bg-background pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <button onClick={inviteAdmin} disabled={inviting} className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:opacity-60">
            {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />} Invite Admin
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {loadingAdmins ? (
            <div className="flex justify-center py-3"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
          ) : admins.length === 0 ? (
            <p className="text-xs text-muted-foreground">No admins found.</p>
          ) : (
            admins.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2">
                <div>
                  <p className="text-sm font-medium">{a.full_name || a.email}</p>
                  <p className="text-xs text-muted-foreground">{a.email}</p>
                </div>
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">Admin</span>
              </div>
            ))
          )}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-5 space-y-3">
      <h2 className="font-display font-bold">{title}</h2>
      {children}
    </div>
  );
}

function Input({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      <input value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
    </div>
  );
}

function SaveBtn({ onClick, loading }) {
  return (
    <button onClick={onClick} disabled={loading} className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
    </button>
  );
}