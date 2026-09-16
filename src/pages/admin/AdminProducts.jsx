import React, { useState } from "react";
import { useProducts } from "@/lib/useBusinessData";
import { base44 } from "@/api/base44Client";
import { Plus, Pencil, Trash2, Star, X, Loader2, Upload } from "lucide-react";
import { Image } from "@/components/ui/image";

const empty = { name: "", description: "", size: "", price: "", image_url: "", tags: "", is_signature: false, is_available: true, sort_order: 0 };

export default function AdminProducts() {
  const { data: products, isLoading, refetch } = useProducts();
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openNew = () => setEditing({ ...empty });
  const openEdit = (p) => setEditing({ ...p, tags: (p.tags || []).join(", ") });

  const save = async () => {
    if (!editing.name.trim() || !editing.price) return alert("Name and price are required.");
    setSaving(true);
    try {
      const payload = {
        name: editing.name.trim(),
        description: editing.description || "",
        size: editing.size || "",
        price: Number(editing.price),
        image_url: editing.image_url || "",
        tags: editing.tags ? String(editing.tags).split(",").map((t) => t.trim()).filter(Boolean) : [],
        is_signature: !!editing.is_signature,
        is_available: editing.is_available !== false,
        sort_order: Number(editing.sort_order) || 0,
      };
      if (editing.id) await base44.entities.Product.update(editing.id, payload);
      else await base44.entities.Product.create(payload);
      setEditing(null);
      refetch();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const del = async (p) => {
    if (confirm(`Delete ${p.name}? This cannot be undone.`)) {
      await base44.entities.Product.delete(p.id);
      refetch();
    }
  };

  const toggleAvail = async (p) => {
    await base44.entities.Product.update(p.id, { is_available: !p.is_available });
    refetch();
  };

  const upload = async (file) => {
    setUploading(true);
    try {
      const r = await base44.integrations.Core.UploadFile({ file });
      setEditing({ ...editing, image_url: r.file_url });
    } catch (e) {
      alert(e.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Products</h1>
        <button onClick={openNew} className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {products?.map((p) => (
            <div key={p.id} className={`rounded-2xl border bg-card/50 p-4 ${p.is_signature ? "border-accent/50" : "border-border"}`}>
              <div className="flex gap-3">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  {p.image_url && <Image src={p.image_url} alt={p.name} fittingType="fill" className="h-full w-full" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold truncate">{p.name}</span>
                    {p.is_signature && <Star className="w-3.5 h-3.5 text-accent fill-accent shrink-0" />}
                  </div>
                  <p className="text-xs text-muted-foreground">{p.size} • ₹{p.price}</p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{p.description}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button onClick={() => toggleAvail(p)} className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.is_available !== false ? "bg-emerald-500/15 text-emerald-400" : "bg-secondary text-muted-foreground"}`}>
                  {p.is_available !== false ? "Available" : "Unavailable"}
                </button>
                <button onClick={() => openEdit(p)} className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs"><Pencil className="w-3 h-3" /> Edit</button>
                <button onClick={() => del(p)} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-destructive"><Trash2 className="w-3 h-3" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-6" onClick={() => setEditing(null)}>
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-border bg-card p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold">{editing.id ? "Edit Product" : "New Product"}</h2>
              <button onClick={() => setEditing(null)} className="rounded-full p-2 hover:bg-secondary"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3">
              <Input label="Name" value={editing.name} onChange={(v) => setEditing({ ...editing, name: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Size" value={editing.size} onChange={(v) => setEditing({ ...editing, size: v })} placeholder="300 ml" />
                <Input label="Price (₹)" value={editing.price} onChange={(v) => setEditing({ ...editing, price: v })} type="number" />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={2} className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <Input label="Tags (comma separated)" value={editing.tags} onChange={(v) => setEditing({ ...editing, tags: v })} placeholder="Smooth, Creamy" />
              <Input label="Sort order" value={editing.sort_order} onChange={(v) => setEditing({ ...editing, sort_order: v })} type="number" />
              <div>
                <label className="text-sm font-medium text-muted-foreground">Image</label>
                <div className="mt-1 flex items-center gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-secondary">
                    {editing.image_url && <Image src={editing.image_url} alt="" fittingType="fill" className="h-full w-full" />}
                  </div>
                  <label className="flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm cursor-pointer hover:bg-secondary">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Upload
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
                  </label>
                </div>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.is_signature} onChange={(e) => setEditing({ ...editing, is_signature: e.target.checked })} className="accent-accent" />
                  Signature
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={editing.is_available} onChange={(e) => setEditing({ ...editing, is_available: e.target.checked })} className="accent-accent" />
                  Available
                </label>
              </div>
              <button onClick={save} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">
                {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm" />
    </div>
  );
}