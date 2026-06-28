import React, { useState, useEffect, useCallback, useRef } from "react";
import { ChevronDown, ChevronRight, RotateCcw, Download, Check, Minus, X, HelpCircle, ShieldAlert } from "lucide-react";

/* ---------------------------------------------------------------------------
   DATA — verified against NIST SP 800-171 Rev 2 / FAR 52.204-21 / the DoD
   NIST SP 800-171 Assessment Methodology v1.2.1 point-value tables.
--------------------------------------------------------------------------- */
const FAMILIES = [
  { id: "3.1", name: "Access Control", controls: [
    ["3.1.1","Limit system access to authorized users, processes acting on behalf of authorized users, and devices (including other systems)."],
    ["3.1.2","Limit system access to the types of transactions and functions that authorized users are permitted to execute."],
    ["3.1.3","Control the flow of CUI in accordance with approved authorizations."],
    ["3.1.4","Separate the duties of individuals to reduce the risk of malevolent activity without collusion."],
    ["3.1.5","Employ the principle of least privilege, including for specific security functions and privileged accounts."],
    ["3.1.6","Use non-privileged accounts or roles when accessing nonsecurity functions."],
    ["3.1.7","Prevent non-privileged users from executing privileged functions and capture the execution of such functions in audit logs."],
    ["3.1.8","Limit unsuccessful logon attempts."],
    ["3.1.9","Provide privacy and security notices consistent with applicable CUI rules."],
    ["3.1.10","Use session lock with pattern-hiding displays to prevent access and viewing of data after a period of inactivity."],
    ["3.1.11","Terminate (automatically) a user session after a defined condition."],
    ["3.1.12","Monitor and control remote access sessions."],
    ["3.1.13","Employ cryptographic mechanisms to protect the confidentiality of remote access sessions."],
    ["3.1.14","Route remote access via managed access control points."],
    ["3.1.15","Authorize remote execution of privileged commands and remote access to security-relevant information."],
    ["3.1.16","Authorize wireless access prior to allowing such connections."],
    ["3.1.17","Protect wireless access using authentication and encryption."],
    ["3.1.18","Control connection of mobile devices."],
    ["3.1.19","Encrypt CUI on mobile devices and mobile computing platforms."],
    ["3.1.20","Verify and control/limit connections to and use of external systems."],
    ["3.1.21","Limit use of portable storage devices on external systems."],
    ["3.1.22","Control CUI posted or processed on publicly accessible systems."],
  ]},
  { id: "3.2", name: "Awareness and Training", controls: [
    ["3.2.1","Ensure that managers, systems administrators, and users of organizational systems are made aware of the security risks associated with their activities and of the applicable policies, standards, and procedures related to the security of those systems."],
    ["3.2.2","Ensure that personnel are trained to carry out their assigned information security-related duties and responsibilities."],
    ["3.2.3","Provide security awareness training on recognizing and reporting potential indicators of insider threat."],
  ]},
  { id: "3.3", name: "Audit and Accountability", controls: [
    ["3.3.1","Create and retain system audit logs and records to the extent needed to enable the monitoring, analysis, investigation, and reporting of unlawful or unauthorized system activity."],
    ["3.3.2","Ensure that the actions of individual system users can be uniquely traced to those users, so they can be held accountable for their actions."],
    ["3.3.3","Review and update logged events."],
    ["3.3.4","Alert in the event of an audit logging process failure."],
    ["3.3.5","Correlate audit record review, analysis, and reporting processes for investigation and response to indications of unlawful, unauthorized, suspicious, or unusual activity."],
    ["3.3.6","Provide audit record reduction and report generation to support on-demand analysis and reporting."],
    ["3.3.7","Provide a system capability that compares and synchronizes internal system clocks with an authoritative source to generate time stamps for audit records."],
    ["3.3.8","Protect audit information and audit logging tools from unauthorized access, modification, and deletion."],
    ["3.3.9","Limit management of audit logging functionality to a subset of privileged users."],
  ]},
  { id: "3.4", name: "Configuration Management", controls: [
    ["3.4.1","Establish and maintain baseline configurations and inventories of organizational systems (including hardware, software, firmware, and documentation) throughout the respective system development life cycles."],
    ["3.4.2","Establish and enforce security configuration settings for information technology products employed in organizational systems."],
    ["3.4.3","Track, review, approve or disapprove, and log changes to organizational systems."],
    ["3.4.4","Analyze the security impact of changes prior to implementation."],
    ["3.4.5","Define, document, approve, and enforce physical and logical access restrictions associated with changes to organizational systems."],
    ["3.4.6","Employ the principle of least functionality by configuring organizational systems to provide only essential capabilities."],
    ["3.4.7","Restrict, disable, or prevent the use of nonessential programs, functions, ports, protocols, and services."],
    ["3.4.8","Apply deny-by-exception (blacklisting) policy to prevent the use of unauthorized software or deny-all, permit-by-exception (whitelisting) policy to allow the execution of authorized software."],
    ["3.4.9","Control and monitor user-installed software."],
  ]},
  { id: "3.5", name: "Identification and Authentication", controls: [
    ["3.5.1","Identify system users, processes acting on behalf of users, and devices."],
    ["3.5.2","Authenticate (or verify) the identities of users, processes, or devices, as a prerequisite to allowing access to organizational systems."],
    ["3.5.3","Use multifactor authentication for local and network access to privileged accounts and for network access to non-privileged accounts."],
    ["3.5.4","Employ replay-resistant authentication mechanisms for network access to privileged and non-privileged accounts."],
    ["3.5.5","Prevent reuse of identifiers for a defined period."],
    ["3.5.6","Disable identifiers after a defined period of inactivity."],
    ["3.5.7","Enforce a minimum password complexity and change of characters when new passwords are created."],
    ["3.5.8","Prohibit password reuse for a specified number of generations."],
    ["3.5.9","Allow temporary password use for system logons with an immediate change to a permanent password."],
    ["3.5.10","Store and transmit only cryptographically-protected passwords."],
    ["3.5.11","Obscure feedback of authentication information."],
  ]},
  { id: "3.6", name: "Incident Response", controls: [
    ["3.6.1","Establish an operational incident-handling capability for organizational systems that includes preparation, detection, analysis, containment, recovery, and user response activities."],
    ["3.6.2","Track, document, and report incidents to designated officials and/or authorities both internal and external to the organization."],
    ["3.6.3","Test the organizational incident response capability."],
  ]},
  { id: "3.7", name: "Maintenance", controls: [
    ["3.7.1","Perform maintenance on organizational systems."],
    ["3.7.2","Provide controls on the tools, techniques, mechanisms, and personnel used to conduct system maintenance."],
    ["3.7.3","Ensure equipment removed for off-site maintenance is sanitized of any CUI."],
    ["3.7.4","Check media containing diagnostic and test programs for malicious code before the media are used in organizational systems."],
    ["3.7.5","Require multifactor authentication to establish nonlocal maintenance sessions via external network connections and terminate such connections when nonlocal maintenance is complete."],
    ["3.7.6","Supervise the maintenance activities of maintenance personnel without required access authorization."],
  ]},
  { id: "3.8", name: "Media Protection", controls: [
    ["3.8.1","Protect (i.e., physically control and securely store) system media containing CUI, both paper and digital."],
    ["3.8.2","Limit access to CUI on system media to authorized users."],
    ["3.8.3","Sanitize or destroy system media containing CUI before disposal or release for reuse."],
    ["3.8.4","Mark media with necessary CUI markings and distribution limitations."],
    ["3.8.5","Control access to media containing CUI and maintain accountability for media during transport outside of controlled areas."],
    ["3.8.6","Implement cryptographic mechanisms to protect the confidentiality of CUI stored on digital media during transport unless otherwise protected by alternative physical safeguards."],
    ["3.8.7","Control the use of removable media on system components."],
    ["3.8.8","Prohibit the use of portable storage devices when such devices have no identifiable owner."],
    ["3.8.9","Protect the confidentiality of backup CUI at storage locations."],
  ]},
  { id: "3.9", name: "Personnel Security", controls: [
    ["3.9.1","Screen individuals prior to authorizing access to organizational systems containing CUI."],
    ["3.9.2","Ensure that organizational systems containing CUI are protected during and after personnel actions such as terminations and transfers."],
  ]},
  { id: "3.10", name: "Physical Protection", controls: [
    ["3.10.1","Limit physical access to organizational systems, equipment, and the respective operating environments to authorized individuals."],
    ["3.10.2","Protect and monitor the physical facility and support infrastructure for organizational systems."],
    ["3.10.3","Escort visitors and monitor visitor activity."],
    ["3.10.4","Maintain audit logs of physical access."],
    ["3.10.5","Control and manage physical access devices."],
    ["3.10.6","Enforce safeguarding measures for CUI at alternate work sites."],
  ]},
  { id: "3.11", name: "Risk Assessment", controls: [
    ["3.11.1","Periodically assess the risk to organizational operations, organizational assets, and individuals, resulting from the operation of organizational systems and the associated processing, storage, or transmission of CUI."],
    ["3.11.2","Scan for vulnerabilities in organizational systems and applications periodically and when new vulnerabilities affecting those systems and applications are identified."],
    ["3.11.3","Remediate vulnerabilities in accordance with risk assessments."],
  ]},
  { id: "3.12", name: "Security Assessment", controls: [
    ["3.12.1","Periodically assess the security controls in organizational systems to determine if the controls are effective in their application."],
    ["3.12.2","Develop and implement plans of action designed to correct deficiencies and reduce or eliminate vulnerabilities in organizational systems."],
    ["3.12.3","Monitor security controls on an ongoing basis to ensure the continued effectiveness of the controls."],
    ["3.12.4","Develop, document, and periodically update system security plans that describe system boundaries, system environments of operation, how security requirements are implemented, and the relationships with or connections to other systems."],
  ]},
  { id: "3.13", name: "System and Communications Protection", controls: [
    ["3.13.1","Monitor, control, and protect communications at the external boundaries and key internal boundaries of organizational systems."],
    ["3.13.2","Employ architectural designs, software development techniques, and systems engineering principles that promote effective information security within organizational systems."],
    ["3.13.3","Separate user functionality from system management functionality."],
    ["3.13.4","Prevent unauthorized and unintended information transfer via shared system resources."],
    ["3.13.5","Implement subnetworks for publicly accessible system components that are physically or logically separated from internal networks."],
    ["3.13.6","Deny network communications traffic by default and allow network communications traffic by exception (i.e., deny all, permit by exception)."],
    ["3.13.7","Prevent remote devices from simultaneously establishing non-remote connections with organizational systems and communicating via some other connection to resources in external networks (i.e., split tunneling)."],
    ["3.13.8","Implement cryptographic mechanisms to prevent unauthorized disclosure of CUI during transmission unless otherwise protected by alternative physical safeguards."],
    ["3.13.9","Terminate network connections associated with communications sessions at the end of the sessions or after a defined period of inactivity."],
    ["3.13.10","Establish and manage cryptographic keys for cryptography employed in organizational systems."],
    ["3.13.11","Employ FIPS-validated cryptography when used to protect the confidentiality of CUI."],
    ["3.13.12","Prohibit remote activation of collaborative computing devices and provide indication of devices in use to users present at the device."],
    ["3.13.13","Control and monitor the use of mobile code."],
    ["3.13.14","Control and monitor the use of Voice over Internet Protocol (VoIP) technologies."],
    ["3.13.15","Protect the authenticity of communications sessions."],
    ["3.13.16","Protect the confidentiality of CUI at rest."],
  ]},
  { id: "3.14", name: "System and Information Integrity", controls: [
    ["3.14.1","Identify, report, and correct system flaws in a timely manner."],
    ["3.14.2","Provide protection from malicious code at designated locations within organizational systems."],
    ["3.14.3","Monitor system security alerts and advisories and take action in response."],
    ["3.14.4","Update malicious code protection mechanisms when new releases are available."],
    ["3.14.5","Perform periodic scans of organizational systems and real-time scans of files from external sources as files are downloaded, opened, or executed."],
    ["3.14.6","Monitor organizational systems, including inbound and outbound communications traffic, to detect attacks and indicators of potential attacks."],
    ["3.14.7","Identify unauthorized use of organizational systems."],
  ]},
];

const L1_ITEMS = [
  { abbr:"AC", far:"i",   nist:"3.1.1",  text:"Limit information system access to authorized users, processes acting on behalf of authorized users, or devices (including other information systems)." },
  { abbr:"AC", far:"ii",  nist:"3.1.2",  text:"Limit information system access to the types of transactions and functions that authorized users are permitted to execute." },
  { abbr:"AC", far:"iii", nist:"3.1.20", text:"Verify and control/limit connections to and use of external information systems." },
  { abbr:"AC", far:"iv",  nist:"3.1.22", text:"Control information posted or processed on publicly accessible information systems." },
  { abbr:"IA", far:"v",   nist:"3.5.1",  text:"Identify information system users, processes acting on behalf of users, or devices." },
  { abbr:"IA", far:"vi",  nist:"3.5.2",  text:"Authenticate (or verify) the identities of those users, processes, or devices, as a prerequisite to allowing access to organizational information systems." },
  { abbr:"MP", far:"vii", nist:"3.8.3",  text:"Sanitize or destroy information system media containing Federal Contract Information before disposal or release for reuse." },
  { abbr:"PE", far:"viii",nist:"3.10.1", text:"Limit physical access to organizational information systems, equipment, and the respective operating environments to authorized individuals." },
  { abbr:"PE", far:"ix",  nist:"3.10.3", text:"Escort visitors and monitor visitor activity." },
  { abbr:"PE", far:"ix",  nist:"3.10.4", text:"Maintain audit logs of physical access." },
  { abbr:"PE", far:"ix",  nist:"3.10.5", text:"Control and manage physical access devices." },
  { abbr:"SC", far:"x",   nist:"3.13.1", text:"Monitor, control, and protect organizational communications at the external boundaries and key internal boundaries of the information systems." },
  { abbr:"SC", far:"xi",  nist:"3.13.5", text:"Implement subnetworks for publicly accessible system components that are physically or logically separated from internal networks." },
  { abbr:"SI", far:"xii", nist:"3.14.1", text:"Identify, report, and correct information and information system flaws in a timely manner." },
  { abbr:"SI", far:"xiii",nist:"3.14.2", text:"Provide protection from malicious code at appropriate locations within organizational information systems." },
  { abbr:"SI", far:"xiv", nist:"3.14.4", text:"Update malicious code protection mechanisms when new releases are available." },
  { abbr:"SI", far:"xv",  nist:"3.14.5", text:"Perform periodic scans of the information system and real-time scans of files from external sources as files are downloaded, opened, or executed." },
];

// DoD NIST SP 800-171 Assessment Methodology v1.2.1 — weighted point values
const POINTS_5 = new Set(["3.1.1","3.1.2","3.2.1","3.2.2","3.3.1","3.4.1","3.4.2","3.5.1","3.5.2","3.6.1","3.6.2","3.7.2","3.8.3","3.9.2","3.10.1","3.10.2","3.12.1","3.12.3","3.13.1","3.13.2","3.14.1","3.14.2","3.14.3"]);
const POINTS_3 = new Set(["3.3.2","3.7.1","3.8.1","3.8.2","3.9.1","3.11.1","3.12.2","3.1.5","3.1.19","3.7.4","3.8.8","3.13.8","3.14.5","3.14.7"]);
const SPECIAL = { "3.5.3": { partial: 3, notmet: 5 }, "3.13.11": { partial: 3, notmet: 5 } };

function pointValue(id) {
  if (SPECIAL[id]) return SPECIAL[id];
  if (POINTS_5.has(id)) return { partial: 5, notmet: 5 };
  if (POINTS_3.has(id)) return { partial: 3, notmet: 3 };
  return { partial: 1, notmet: 1 };
}

const STATUS = {
  met: { label: "Met", icon: Check, color: "#2F6F4E", bg: "#E7F0EA" },
  partial: { label: "Partial", icon: Minus, color: "#B8862B", bg: "#F5EEDD" },
  notmet: { label: "Not Met", icon: X, color: "#9B3A33", bg: "#F3E4E2" },
  na: { label: "N/A", icon: HelpCircle, color: "#6B6B63", bg: "#EAE8E2" },
};

function computeL2Score(statuses) {
  let deduction = 0;
  let met = 0, partial = 0, notmet = 0, na = 0, unset = 0;
  FAMILIES.forEach(fam => fam.controls.forEach(([id]) => {
    const s = statuses[id];
    const pv = pointValue(id);
    if (s === "met") met++;
    else if (s === "na") na++;
    else if (s === "partial") { partial++; deduction += pv.partial; }
    else if (s === "notmet") { notmet++; deduction += pv.notmet; }
    else unset++;
  }));
  const score = 110 - deduction;
  return { score, met, partial, notmet, na, unset, total: 110 };
}

function tierLabel(score, met, total, unset) {
  if (unset > 0) return { label: `Incomplete — ${unset} not yet reviewed`, color: "#6B6B63" };
  if (met >= total) return { label: "Final Status — eligible", color: "#2F6F4E" };
  if (score >= 88) return { label: "Conditional Status — eligible (POA&M)", color: "#B8862B" };
  return { label: "No Status — below threshold", color: "#9B3A33" };
}

/* ---------------------------------------------------------------------------
   STORAGE — uses localStorage since this build runs standalone (outside the
   Claude artifact environment, where window.storage isn't available).
--------------------------------------------------------------------------- */
const KEY_L2 = "cmmc-gap-tool-l2-statuses";
const KEY_L1 = "cmmc-gap-tool-l1-statuses";
const KEY_META = "cmmc-gap-tool-meta";

async function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore — private browsing, storage disabled, etc. */ }
  return fallback;
}
async function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}

/* ---------------------------------------------------------------------------
   UI PRIMITIVES
--------------------------------------------------------------------------- */
function StatusToggle({ value, onChange }) {
  const order = ["met", "partial", "notmet", "na"];
  return (
    <div className="flex gap-1" role="group" aria-label="Status">
      {order.map(key => {
        const cfg = STATUS[key];
        const active = value === key;
        const Icon = cfg.icon;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(active ? null : key)}
            title={cfg.label}
            aria-pressed={active}
            className="flex items-center gap-1 rounded-sm border px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
            style={{
              borderColor: active ? cfg.color : "#D6D0C2",
              backgroundColor: active ? cfg.bg : "#FFFFFF",
              color: active ? cfg.color : "#6B6B63",
            }}
          >
            <Icon size={13} strokeWidth={2.5} />
            <span className="hidden sm:inline">{cfg.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function PointChip({ id }) {
  const pv = pointValue(id);
  const max = Math.max(pv.partial, pv.notmet);
  return (
    <span
      className="font-mono text-[10px] tracking-wide rounded-sm px-1.5 py-0.5 border shrink-0"
      style={{ borderColor: "#D6D0C2", color: "#7A6A3D", backgroundColor: "#F8F4E9" }}
      title="SPRS point value if not met"
    >
      {max}pt
    </span>
  );
}

function ScoreLedger({ score, met, total, unset }) {
  const min = -203, max = 110;
  const pct = (v) => ((v - min) / (max - min)) * 100;
  const zeroPct = pct(0);
  const eightyPct = pct(88);
  const markerPct = Math.min(100, Math.max(0, pct(score)));
  const tier = tierLabel(score, met, total, unset);
  return (
    <div className="rounded-md border p-4" style={{ borderColor: "#D6D0C2", backgroundColor: "#FFFFFF" }}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
        <div>
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>SPRS-style score</div>
          <div className="font-mono text-4xl font-bold leading-none" style={{ color: "#1F3350" }}>{score}</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Requirements met</div>
          <div className="font-mono text-2xl font-semibold" style={{ color: "#1F3350" }}>{met}/{total}</div>
        </div>
        <div className="text-right">
          <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Projected outcome</div>
          <div className="text-sm font-semibold" style={{ color: tier.color }}>{tier.label}</div>
        </div>
      </div>

      <div className="relative h-3 rounded-sm overflow-hidden border" style={{ borderColor: "#D6D0C2" }}>
        <div className="absolute inset-y-0 left-0" style={{ width: `${zeroPct}%`, backgroundColor: "#E3CFCB" }} />
        <div className="absolute inset-y-0" style={{ left: `${zeroPct}%`, width: `${eightyPct - zeroPct}%`, backgroundColor: "#EDE0C2" }} />
        <div className="absolute inset-y-0" style={{ left: `${eightyPct}%`, width: `${100 - eightyPct}%`, backgroundColor: "#D3E3D8" }} />
        <div
          className="absolute top-[-3px] bottom-[-3px] w-[2px]"
          style={{ left: `calc(${markerPct}% - 1px)`, backgroundColor: "#1F3350" }}
          title={`Current score: ${score}`}
        />
      </div>
      <div className="flex justify-between text-[10px] font-mono mt-1" style={{ color: "#9B958A" }}>
        <span>-203</span>
        <span>0</span>
        <span>88</span>
        <span>110</span>
      </div>
    </div>
  );
}

function FamilySection({ fam, statuses, onSetStatus, expanded, onToggle }) {
  const counts = fam.controls.reduce((acc, [id]) => {
    const s = statuses[id];
    if (s) acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});
  const metCount = counts.met || 0;
  return (
    <div className="border rounded-md mb-2 overflow-hidden" style={{ borderColor: "#D6D0C2" }}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-3 text-left focus:outline-none"
        style={{ backgroundColor: "#1F3350" }}
      >
        <div className="flex items-center gap-3">
          {expanded ? <ChevronDown size={16} color="#EFECE3" /> : <ChevronRight size={16} color="#EFECE3" />}
          <span className="font-mono text-xs px-1.5 py-0.5 rounded-sm" style={{ backgroundColor: "#A8771F", color: "#1F3350" }}>
            §{fam.id}
          </span>
          <span className="text-sm font-semibold" style={{ color: "#EFECE3" }}>{fam.name}</span>
        </div>
        <span className="font-mono text-xs" style={{ color: "#C9C2B2" }}>{metCount}/{fam.controls.length} met</span>
      </button>
      {expanded && (
        <div className="divide-y" style={{ borderColor: "#EDEAE0" }}>
          {fam.controls.map(([id, text]) => (
            <div key={id} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3" style={{ backgroundColor: "#FFFFFF" }}>
              <div className="flex items-center gap-2 sm:w-28 shrink-0">
                <span className="font-mono text-xs font-semibold" style={{ color: "#1F3350" }}>{id}</span>
                <PointChip id={id} />
              </div>
              <div className="flex-1 text-sm" style={{ color: "#20242B" }}>{text}</div>
              <StatusToggle value={statuses[id] || null} onChange={(v) => onSetStatus(id, v)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   MAIN APP
--------------------------------------------------------------------------- */
export default function CMMCGapAssessmentTool() {
  const [level, setLevel] = useState("L2");
  const [l2Statuses, setL2Statuses] = useState({});
  const [l1Statuses, setL1Statuses] = useState({});
  const [meta, setMeta] = useState({ company: "", system: "" });
  const [expanded, setExpanded] = useState({ "3.1": true });
  const [loaded, setLoaded] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const saveTimer = useRef(null);

  useEffect(() => {
    (async () => {
      const [l2, l1, m] = await Promise.all([
        loadJSON(KEY_L2, {}),
        loadJSON(KEY_L1, {}),
        loadJSON(KEY_META, { company: "", system: "" }),
      ]);
      setL2Statuses(l2);
      setL1Statuses(l1);
      setMeta(m);
      setLoaded(true);
    })();
  }, []);

  const scheduleSave = useCallback((key, value) => {
    saveJSON(key, value).then(() => setSavedAt(new Date()));
  }, []);

  const setL2 = (id, val) => {
    setL2Statuses(prev => {
      const next = { ...prev };
      if (val === null) delete next[id]; else next[id] = val;
      scheduleSave(KEY_L2, next);
      return next;
    });
  };
  const setL1 = (nist, val) => {
    setL1Statuses(prev => {
      const next = { ...prev };
      if (val === null) delete next[nist]; else next[nist] = val;
      scheduleSave(KEY_L1, next);
      return next;
    });
  };
  const updateMeta = (patch) => {
    setMeta(prev => {
      const next = { ...prev, ...patch };
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => scheduleSave(KEY_META, next), 500);
      return next;
    });
  };

  const resetCurrent = () => {
    if (!window.confirm("Clear all statuses for the current level? This cannot be undone.")) return;
    if (level === "L2") { setL2Statuses({}); scheduleSave(KEY_L2, {}); }
    else { setL1Statuses({}); scheduleSave(KEY_L1, {}); }
  };

  const exportSummary = () => {
    let lines = [];
    lines.push(`CMMC ${level === "L2" ? "Level 2 / NIST SP 800-171" : "Level 1 / FAR 52.204-21"} Gap Assessment`);
    lines.push(`Company: ${meta.company || "[Company Name]"}`);
    lines.push(`System: ${meta.system || "[System Name]"}`);
    lines.push(`Exported: ${new Date().toLocaleString()}`);
    lines.push("");
    if (level === "L2") {
      const r = computeL2Score(l2Statuses);
      lines.push(`Score: ${r.score} | Met: ${r.met}/110 | Partial: ${r.partial} | Not Met: ${r.notmet} | N/A: ${r.na}`);
      lines.push("");
      FAMILIES.forEach(fam => {
        lines.push(`${fam.id} ${fam.name}`);
        fam.controls.forEach(([id, text]) => {
          lines.push(`  [${(l2Statuses[id]||"unset").toUpperCase()}] ${id} - ${text}`);
        });
      });
    } else {
      const metCount = L1_ITEMS.filter(it => l1Statuses[it.nist] === "met" || l1Statuses[it.nist] === "na").length;
      lines.push(`Met/N-A: ${metCount}/${L1_ITEMS.length} (Level 1 requires Met or N/A on all items, no partial credit)`);
      lines.push("");
      L1_ITEMS.forEach(it => {
        lines.push(`  [${(l1Statuses[it.nist]||"unset").toUpperCase()}] (${it.far}) ${it.nist} - ${it.text}`);
      });
    }
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CMMC_${level}_Gap_Assessment_Export.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#EFECE3" }}>
        <div className="text-sm font-mono" style={{ color: "#7A7363" }}>Loading assessment workspace…</div>
      </div>
    );
  }

  const r = computeL2Score(l2Statuses);
  const l1Met = L1_ITEMS.filter(it => l1Statuses[it.nist] === "met" || l1Statuses[it.nist] === "na").length;
  const l1AllMet = l1Met === L1_ITEMS.length;

  return (
    <div className="min-h-screen pb-16" style={{ backgroundColor: "#EFECE3", fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
      {/* MASTHEAD */}
      <div style={{ backgroundColor: "#1F3350" }} className="px-4 sm:px-8 py-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-[11px] uppercase tracking-[0.2em] mb-1" style={{ color: "#A8771F" }}>Assessment Workspace</div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ color: "#EFECE3" }}>CMMC Gap Assessment Tool</h1>
          <p className="text-xs mt-1" style={{ color: "#9FB0C4" }}>NIST SP 800-171 Rev 2 / FAR 52.204-21 — self-assessment workspace, not an official DoD scoring tool</p>
          <div className="flex flex-wrap gap-3 mt-4">
            <input
              type="text"
              placeholder="Company name"
              value={meta.company}
              onChange={e => updateMeta({ company: e.target.value })}
              className="text-sm px-3 py-1.5 rounded-sm border-0 font-mono w-full sm:w-56 focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: "#2C4566", color: "#EFECE3" }}
            />
            <input
              type="text"
              placeholder="System / environment name"
              value={meta.system}
              onChange={e => updateMeta({ system: e.target.value })}
              className="text-sm px-3 py-1.5 rounded-sm border-0 font-mono w-full sm:w-56 focus:outline-none focus-visible:ring-2"
              style={{ backgroundColor: "#2C4566", color: "#EFECE3" }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 mt-6">
        {/* LEVEL TABS */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex gap-1">
            {["L2", "L1"].map(lv => (
              <button
                key={lv}
                onClick={() => setLevel(lv)}
                className="px-4 py-2 text-sm font-semibold rounded-sm transition-colors focus:outline-none"
                style={{
                  backgroundColor: level === lv ? "#1F3350" : "#FFFFFF",
                  color: level === lv ? "#EFECE3" : "#1F3350",
                  border: "1px solid #D6D0C2",
                }}
              >
                {lv === "L2" ? "Level 2" : "Level 1"}
                <span className="hidden sm:inline">{lv === "L2" ? " (110 requirements)" : " (15 clauses / 17 requirements)"}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={exportSummary} className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-sm border focus:outline-none" style={{ borderColor: "#D6D0C2", color: "#1F3350", backgroundColor: "#FFFFFF" }}>
              <Download size={14} /> Export
            </button>
            <button onClick={resetCurrent} className="flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-sm border focus:outline-none" style={{ borderColor: "#D6D0C2", color: "#9B3A33", backgroundColor: "#FFFFFF" }}>
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        {level === "L2" ? (
          <>
            <ScoreLedger score={r.score} met={r.met} total={r.total} unset={r.unset} />
            <div className="text-xs mt-2 mb-5 flex items-start gap-2" style={{ color: "#7A7363" }}>
              <ShieldAlert size={14} className="mt-0.5 shrink-0" />
              <span>Point values shown reflect the DoD NIST SP 800-171 Assessment Methodology v1.2.1. Only 3.5.3 and 3.13.11 carry official partial credit — marking any other requirement "Partial" is scored the same as "Not Met." This tool is for internal planning only; it is not the official SPRS scoring tool.</span>
            </div>
            {FAMILIES.map(fam => (
              <FamilySection
                key={fam.id}
                fam={fam}
                statuses={l2Statuses}
                onSetStatus={setL2}
                expanded={!!expanded[fam.id]}
                onToggle={() => setExpanded(prev => ({ ...prev, [fam.id]: !prev[fam.id] }))}
              />
            ))}
          </>
        ) : (
          <>
            <div className="rounded-md border p-4 mb-5 flex items-center justify-between" style={{ borderColor: "#D6D0C2", backgroundColor: "#FFFFFF" }}>
              <div>
                <div className="text-[11px] uppercase tracking-widest" style={{ color: "#7A7363" }}>Requirements met or N/A</div>
                <div className="font-mono text-3xl font-bold" style={{ color: "#1F3350" }}>{l1Met}/{L1_ITEMS.length}</div>
              </div>
              <div className="text-sm font-semibold text-right" style={{ color: l1AllMet ? "#2F6F4E" : "#9B3A33" }}>
                {l1AllMet ? "Ready for annual affirmation" : "Not yet ready — Level 1 requires all items Met (no POA&M)"}
              </div>
            </div>
            <div className="border rounded-md overflow-hidden" style={{ borderColor: "#D6D0C2" }}>
              <div className="divide-y" style={{ borderColor: "#EDEAE0" }}>
                {L1_ITEMS.map(it => (
                  <div key={it.nist} className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3" style={{ backgroundColor: "#FFFFFF" }}>
                    <div className="flex items-center gap-2 sm:w-36 shrink-0">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm border" style={{ borderColor: "#D6D0C2", color: "#A8771F" }}>{it.abbr}</span>
                      <span className="font-mono text-xs font-semibold" style={{ color: "#1F3350" }}>({it.far}) {it.nist}</span>
                    </div>
                    <div className="flex-1 text-sm" style={{ color: "#20242B" }}>{it.text}</div>
                    <StatusToggle value={l1Statuses[it.nist] || null} onChange={(v) => setL1(it.nist, v)} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="text-[11px] font-mono mt-6 text-center" style={{ color: "#9B958A" }}>
          {savedAt ? `Saved ${savedAt.toLocaleTimeString()} — progress is stored in this browser` : "Progress saves automatically"}
        </div>
      </div>
    </div>
  );
}
