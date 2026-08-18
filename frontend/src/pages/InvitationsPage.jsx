import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Send, Printer, Eye, Check, Heart, Mail, MailX, Users } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "../components/common/Modal";
import { Badge } from "../components/common/Badge";
import { PageHeader } from "../components/common/PageHeader";
import { FormField } from "../components/common/FormField";
import { Textarea } from "../components/common/Textarea";
import { Btn } from "../components/common/Btn";
import { invitationService, invitationTemplateService, guestService, weddingService, venueService } from "../services/dataService";

const previewThemes = {
  "Golden Elegance": { gradient: "from-[#7c2d12] via-[#b45309] to-[#fcd34d]", accent: "text-amber-200", icon: "✦", frame: "border-amber-200/40", glow: "shadow-amber-500/30" },
  "Rustic Garden": { gradient: "from-[#14532d] via-[#4d7c0f] to-[#bef264]", accent: "text-lime-200", icon: "🌿", frame: "border-lime-200/40", glow: "shadow-lime-500/30" },
  "Modern Minimal": { gradient: "from-slate-900 via-slate-700 to-slate-400", accent: "text-slate-200", icon: "◇", frame: "border-slate-200/40", glow: "shadow-slate-500/30" },
  "Royal Heritage": { gradient: "from-[#7f1d1d] via-[#dc2626] to-[#fb923c]", accent: "text-orange-200", icon: "👑", frame: "border-orange-200/40", glow: "shadow-red-500/30" },
  "Enchanted Floral": { gradient: "from-[#831843] via-[#db2777] to-[#c084fc]", accent: "text-pink-200", icon: "🌹", frame: "border-pink-200/40", glow: "shadow-pink-500/30" },
  "Vintage Charm": { gradient: "from-[#5b2333] via-[#9d6b53] to-[#e8c4a0]", accent: "text-orange-100", icon: "❦", frame: "border-orange-200/40", glow: "shadow-amber-500/30" },
  "Bohemian Dream": { gradient: "from-[#5b21b6] via-[#a855f7] to-[#fbbf24]", accent: "text-violet-200", icon: "☮", frame: "border-violet-200/40", glow: "shadow-violet-500/30" },
};

function OrnateCorners({ frame }) {
  return (
    <>
      <span className={`absolute top-2 left-2 text-sm ${frame} opacity-80 font-serif pointer-events-none`}>❝</span>
      <span className={`absolute top-2 right-2 text-sm ${frame} opacity-80 font-serif pointer-events-none`}>❞</span>
      <span className={`absolute bottom-2 left-2 text-sm ${frame} opacity-80 font-serif pointer-events-none`}>❝</span>
      <span className={`absolute bottom-2 right-2 text-sm ${frame} opacity-80 font-serif pointer-events-none`}>❞</span>
    </>
  );
}

function TemplatePreview({ template }) {
  if (template.preview) {
    return <img src={template.preview} alt={template.name} className="w-full h-full object-cover" />;
  }
  const theme = previewThemes[template.name] || { gradient: "from-primary via-accent to-primary", accent: "text-white", icon: "♥", frame: "border-white/40", glow: "shadow-primary/30" };
  return (
    <div className={`relative w-full h-full bg-gradient-to-br ${theme.gradient} flex items-center justify-center overflow-hidden`}>
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 25% 25%, white 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(0,0,0,0.35))]" />
      <div className={`absolute inset-2.5 rounded-xl border ${theme.frame} pointer-events-none`} />
      <OrnateCorners frame={theme.frame} />
      <div className="text-center z-10 px-3">
        <div className="w-12 h-12 mx-auto mb-2.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-lg">
          <span className={`text-2xl ${theme.accent} drop-shadow`}>{theme.icon}</span>
        </div>
        <p className={`text-white font-bold text-sm tracking-[0.18em] uppercase drop-shadow-md`} style={{ fontFamily: "Playfair Display, serif" }}>{template.name}</p>
        <div className="flex items-center justify-center gap-1.5 mt-2 text-white/60">
          <span className="h-px w-5 bg-gradient-to-r from-transparent to-white/60" />
          <span className="text-[9px] tracking-widest uppercase">{template.category}</span>
          <span className="h-px w-5 bg-gradient-to-l from-transparent to-white/60" />
        </div>
      </div>
    </div>
  );
}

const mapTemplate = (t) => ({
  ...t,
  name: t.templateName ?? t.name,
  preview: t.previewImage ?? t.preview,
  category: t.category ?? "",
});

const customTextPlaceholder = `With great joy, we invite you to the wedding of...

[Your Names]
[Date] | [Time]
[Venue Name]
[Address]

Reception to follow.

Kindly RSVP by [Date]`;

export default function InvitationsPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customText, setCustomText] = useState(customTextPlaceholder);
  const [showPreview, setShowPreview] = useState(false);

  const [guests, setGuests] = useState([]);
  const [weddingInfo, setWeddingInfo] = useState({});
  const [venueMap, setVenueMap] = useState({});
  const [selectedGuestIds, setSelectedGuestIds] = useState(() => new Set());
  const [invitationType, setInvitationType] = useState("DIGITAL");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tRes, gRes, wRes, vRes] = await Promise.all([
          invitationTemplateService.list(),
          guestService.list({ limit: 200 }),
          weddingService.list({ limit: 20 }),
          venueService.listPublic({ limit: 100 }),
        ]);
        setTemplates((tRes.data.data || []).map(mapTemplate));
        setGuests(gRes.data.data || []);
        const info = {};
        (wRes.data.data || []).forEach(w => { info[w.id] = w; });
        setWeddingInfo(info);
        setVenueMap(Object.fromEntries((vRes.data.data || []).map(v => [v.id, v.venueName])));
      } catch {
        setTemplates([]);
        setGuests([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const groupedGuests = Object.entries(
    guests.reduce((acc, g) => {
      const wid = g.weddingId || "unknown";
      (acc[wid] = acc[wid] || []).push(g);
      return acc;
    }, {})
  );

  const toggleGuest = (id) => {
    setSelectedGuestIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleWedding = (wid, list) => {
    setSelectedGuestIds((prev) => {
      const next = new Set(prev);
      const allSelected = list.every(g => next.has(g.id));
      list.forEach(g => allSelected ? next.delete(g.id) : next.add(g.id));
      return next;
    });
  };

  const selectedGuests = guests.filter(g => selectedGuestIds.has(g.id));
  const selectedWithoutEmail = selectedGuests.filter(g => !g.email || !String(g.email).trim());
  const missingEmail = selectedWithoutEmail.length > 0;

  const handleSend = async () => {
    if (!selectedTemplate) { toast.error("Please choose a template first"); return; }
    if (selectedGuests.length === 0) { toast.error("Select at least one guest to send an invitation to"); return; }
    if (invitationType === "DIGITAL" && missingEmail) { toast.error("Selected guests without an email cannot receive digital invitations"); return; }
    setSending(true);
    let ok = 0, failed = 0;
    await Promise.all(selectedGuests.map(async (g) => {
      try {
        await invitationService.create({ weddingId: g.weddingId, guestId: g.id, templateId: selectedTemplate?.id, message: customText, invitationType });
        ok++;
      } catch {
        failed++;
      }
    }));
    setSending(false);
    if (ok > 0) toast.success(`${ok} invitation${ok > 1 ? "s" : ""} sent successfully`);
    if (failed > 0) toast.error(`${failed} invitation${failed > 1 ? "s" : ""} failed — check guest emails`);
  };

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="size-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Invitations" sub="Choose a template, pick your guests, and send beautiful invitations">
        <div className="flex gap-2 no-print">
          <Btn variant="secondary" onClick={() => setShowPreview(true)}><Eye size={14} /> Preview</Btn>
          <Btn variant="primary" onClick={handleSend} disabled={sending}>
            <Send size={14} /> {sending ? "Sending..." : `Send ${selectedGuests.length ? `(${selectedGuests.length})` : ""}`}
          </Btn>
          <Btn variant="secondary" onClick={handlePrint}><Printer size={14} /> Print</Btn>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
        <div className="space-y-4">
          <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Choose a Template</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {templates.map(t => {
              const theme = previewThemes[t.name] || previewThemes["Golden Elegance"];
              const active = selectedTemplate?.id === t.id;
              return (
                <div
                  key={t.id}
                  className={`group relative bg-card rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 border-2 hover:-translate-y-1.5 hover:shadow-xl ${theme.glow} ${active ? "border-primary shadow-lg ring-2 ring-primary/40 scale-[1.02]" : "border-border hover:border-primary/60 hover:shadow-lg"}`}
                  onClick={() => setSelectedTemplate(t)}
                >
                  <div className="relative h-44 overflow-hidden">
                    <TemplatePreview template={t} />
                    {active && (
                      <div className="absolute top-2.5 right-2.5 size-7 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/40 ring-2 ring-white/60">
                        <Check size={15} className="text-white" strokeWidth={3} />
                      </div>
                    )}
                    {!active && (
                      <div className="absolute top-2.5 right-2.5 size-7 rounded-full bg-black/30 backdrop-blur-sm border border-white/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Eye size={14} className="text-white" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                  <div className="p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-foreground truncate" style={{ fontFamily: "Playfair Display, serif" }}>{t.name}</p>
                      <span className="text-xs text-muted-foreground">{t.category}</span>
                    </div>
                    <span className={`text-lg ${active ? "text-primary" : "text-muted-foreground/40 group-hover:text-primary/70 transition-colors"}`}>✦</span>
                  </div>
                </div>
              );
            })}
            {templates.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No templates found</div>}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Send to Guests</h3>
          <div className="bg-card rounded-2xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2 text-sm">
                <Users size={15} className="text-primary" />
                <span className="font-medium">{selectedGuests.length} guest{selectedGuests.length === 1 ? "" : "s"} selected</span>
                {selectedGuests.length > 0 && (
                  <button onClick={() => setSelectedGuestIds(new Set())} className="text-xs text-primary hover:underline">Clear</button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Type:</span>
                <button
                  onClick={() => setInvitationType("DIGITAL")}
                  className={"px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors " + (invitationType === "DIGITAL" ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50")}
                >
                  <Mail size={12} className="inline mr-1 -mt-0.5" />Email
                </button>
                <button
                  onClick={() => setInvitationType("PRINTED")}
                  className={"px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors " + (invitationType === "PRINTED" ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50")}
                >
                  <Printer size={12} className="inline mr-1 -mt-0.5" />Printed
                </button>
              </div>
            </div>
            {missingEmail && (
              <p className="mb-3 flex items-center gap-1.5 text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <MailX size={13} /> {selectedWithoutEmail.length} selected guest(s) have no email — remove them or choose "Printed" to continue.
              </p>
            )}
            {guests.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No guests found — add guests first to send invitations.</p>
            ) : (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {groupedGuests.map(([wid, list]) => {
                  const info = weddingInfo[wid];
                  const allSelected = list.every(g => selectedGuestIds.has(g.id));
                  return (
                    <div key={wid} className="rounded-xl border border-border overflow-hidden">
                      <button
                        onClick={() => toggleWedding(wid, list)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-muted/40 text-left"
                      >
                        <span className="text-xs font-semibold text-foreground truncate">
                          {info?.groomName ? `${info.groomName} & ${info.brideName}` : info?.title || "Wedding"}
                        </span>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="text-[11px] text-muted-foreground">{list.length} guests</span>
                          <Check size={14} className={allSelected ? "text-primary" : "text-muted-foreground/40"} />
                        </span>
                      </button>
                      <div className="divide-y divide-border">
                        {list.map(g => {
                          const sel = selectedGuestIds.has(g.id);
                          const hasEmail = g.email && String(g.email).trim();
                          return (
                            <button
                              key={g.id}
                              onClick={() => toggleGuest(g.id)}
                              className={"w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors " + (sel ? "bg-primary/5" : "hover:bg-muted/30")}
                            >
                              <span className={"text-sm truncate " + (sel ? "font-medium text-foreground" : "text-muted-foreground")}>
                                {g.fullName}
                                <span className="block text-[11px] text-muted-foreground">{g.email || "No email"}</span>
                              </span>
                              {hasEmail ? (
                                <Mail size={14} className={"shrink-0 " + (sel ? "text-primary" : "text-muted-foreground/50")} />
                              ) : (
                                <MailX size={14} className="shrink-0 text-red-400" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <h3 className="font-semibold text-foreground" style={{ fontFamily: "Playfair Display, serif" }}>Custom Message</h3>
          <div className="bg-card rounded-2xl border border-border p-4">
            <FormField label="Invitation Text">
              <Textarea
                rows={14}
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder="Write your invitation message..."
              />
            </FormField>
          </div>
        </div>
      </div>

      {showPreview && (
        <Modal title="Live Preview" onClose={() => setShowPreview(false)}>
          {selectedTemplate ? (
            (() => {
              const theme = previewThemes[selectedTemplate.name] || previewThemes["Golden Elegance"];
              return (
                <div className={`rounded-3xl bg-gradient-to-br ${theme.gradient} p-1.5 shadow-2xl ${theme.glow}`}>
                  <div className={`relative rounded-[1.15rem] bg-gradient-to-br ${theme.gradient} overflow-hidden`}>
                    <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 25% 25%, white 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(0,0,0,0.4))]" />
                    <div className="relative m-3 rounded-2xl bg-[#fffdf8]/[0.97] shadow-inner overflow-hidden">
                      <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(circle at 50% 0%, #f5efe0 0%, transparent 60%)" }} />
                      <div className="absolute inset-2.5 rounded-xl border-2 border-double border-amber-900/20 pointer-events-none" />
                      <div className="absolute inset-4 rounded-lg border border-amber-900/10 pointer-events-none" />
                      <div className="relative px-8 py-9 text-center">
                        <div className="text-2xl text-amber-700/80 tracking-[0.35em]">❦</div>
                        <p className="mt-2 text-[11px] uppercase tracking-[0.3em] text-amber-800/70 font-medium">Together with their families</p>
                        <div className="flex items-center justify-center gap-2 mt-4 text-amber-700/50">
                          <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-700/50" />
                          <Heart size={13} className="fill-amber-700/60 text-amber-700/60" />
                          <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-700/50" />
                        </div>
                        <pre className="mt-4 text-sm text-stone-700 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">{customText}</pre>
                        <div className="flex items-center justify-center gap-2 mt-5 text-amber-700/50">
                          <span className="h-px w-16 bg-gradient-to-r from-transparent to-amber-700/50" />
                          <span className="text-[10px] uppercase tracking-[0.3em] text-amber-800/70 font-medium">Kindly RSVP</span>
                          <span className="h-px w-16 bg-gradient-to-l from-transparent to-amber-700/50" />
                        </div>
                        <div className="mt-4 text-[11px] uppercase tracking-[0.35em] text-amber-800/60">{selectedTemplate.name}</div>
                      </div>
                    </div>
                    <OrnateCorners frame={theme.frame} />
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="bg-card rounded-2xl border border-border p-8 text-center text-muted-foreground">Select a template to preview</div>
          )}
          <div className="flex justify-end gap-3 mt-4">
            <Btn variant="secondary" onClick={() => setShowPreview(false)}>Close</Btn>
            <Btn variant="primary" onClick={() => { setShowPreview(false); handleSend(); }} disabled={sending}>
              <Send size={14} /> {sending ? "Sending..." : `Send${selectedGuests.length ? ` (${selectedGuests.length})` : ""}`}
            </Btn>
          </div>
        </Modal>
      )}

      <div className="print-area hidden print:block" aria-hidden="true">
        {(() => {
          const keys = Object.keys(weddingInfo);
          const targets = selectedGuests.length
            ? selectedGuests
            : [{ id: "sample", fullName: "", weddingId: keys[0] || null }];
          const printThemes = {
            "Golden Elegance": { band: "linear-gradient(135deg,#7c2d12 0%,#b45309 55%,#f59e0b)", deep: "#7c2d12", accent: "#b45309", soft: "#fffaf0", icon: "✦" },
            "Rustic Garden": { band: "linear-gradient(135deg,#14532d 0%,#4d7c0f 55%,#bef264)", deep: "#14532d", accent: "#3f6212", soft: "#fbfdf4", icon: "🌿" },
            "Modern Minimal": { band: "linear-gradient(135deg,#0f172a 0%,#334155 55%,#64748b)", deep: "#1e293b", accent: "#475569", soft: "#f8fafc", icon: "◇" },
            "Royal Heritage": { band: "linear-gradient(135deg,#7f1d1d 0%,#dc2626 55%,#fb923c)", deep: "#7f1d1d", accent: "#b91c1c", soft: "#fef6f3", icon: "👑" },
            "Enchanted Floral": { band: "linear-gradient(135deg,#831843 0%,#db2777 55%,#c084fc)", deep: "#831843", accent: "#be185d", soft: "#fdf5fa", icon: "🌹" },
            "Vintage Charm": { band: "linear-gradient(135deg,#5b2333 0%,#9d6b53 55%,#e8c4a0)", deep: "#5b2333", accent: "#9d6b53", soft: "#fdf7f1", icon: "❦" },
            "Bohemian Dream": { band: "linear-gradient(135deg,#5b21b6 0%,#a855f7 55%,#fbbf24)", deep: "#5b21b6", accent: "#7c3aed", soft: "#f8f5fd", icon: "☮" },
          };
          const theme = (selectedTemplate && printThemes[selectedTemplate.name]) || printThemes["Golden Elegance"];
          const exact = { WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" };
          return targets.map((g, i) => {
            const info = (g.weddingId && weddingInfo[g.weddingId]) || {};
            const names = info.groomName ? `${info.groomName} & ${info.brideName}` : info.title || "The Wedding";
            const dateStr = info.weddingDate
              ? new Date(info.weddingDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
              : "—";
            const venueName = info.venueId ? venueMap[info.venueId] || "" : "";
            return (
              <div key={g.id} className={"print-invitation " + (i > 0 ? "print-break" : "")}>
                <div className="print-paper" style={{ backgroundColor: theme.soft, ...exact }}>
                  <div className="print-band" style={{ background: theme.band, ...exact }}>
                    <span className="print-band-icon">{theme.icon}</span>
                    <p style={{ color: "#fff" }}>Together with their families</p>
                  </div>
                  <div className="print-inner" style={{ borderColor: theme.accent }}>
                    <div className="print-border-inner" style={{ borderColor: theme.accent, ...exact }}>
                      <p className="print-ornament" style={{ color: theme.accent }}>❦</p>
                      <p className="print-eyebrow" style={{ color: theme.accent }}>request the honour of your presence</p>
                      <h1 className="print-names" style={{ color: theme.deep }}>{names}</h1>
                      {g.fullName && <p className="print-guest" style={{ color: theme.deep }}>~ {g.fullName} ~</p>}
                      <div className="print-divider" style={{ color: theme.accent }}>✦ ❦ ✦</div>
                      {customText.trim() !== customTextPlaceholder && customText.trim() ? (
                        <pre className="print-message" style={{ color: "#4a3b2a" }}>{customText}</pre>
                      ) : (
                        <p className="print-message" style={{ color: "#4a3b2a" }}>With great joy, we invite you to share in our special day — your presence is the greatest gift of all.</p>
                      )}
                      <div className="print-details">
                        <p className="print-detail-line"><span style={{ color: theme.accent }}>Date</span><strong>{dateStr}</strong></p>
                        {venueName && <p className="print-detail-line"><span style={{ color: theme.accent }}>Venue</span><strong>{venueName}</strong></p>}
                      </div>
                      <p className="print-rsvp" style={{ color: theme.accent }}>Kindly RSVP</p>
                      <p className="print-footer" style={{ color: theme.accent }}>✦ {selectedTemplate?.name || "Wedding Invitation"} ✦</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          });
        })()}
      </div>
    </div>
  );
}
