/**
 * HTML of the Support portal's ticket list, counts and conversation, shared by the live page and the editor
 * canvas so both look the same: SUPPORT_TICKETS_SCRIPT embeds this factory's source (String(fn)), the
 * editor calls it with sample tickets. The factory must stay self-contained: nothing from outside its body,
 * plain ES5-style code (it runs as-is in visitors' browsers).
 */

export type PortalTicket = {
  reference: string;
  number: number;
  subject: string;
  status: string;
  category: string | null;
  unread: boolean;
  lastMessageAt: string;
  createdAt: string;
  latest?: { fromTeam: boolean; text: string } | null;
};

export type PortalMessage = {
  author: string;
  authorName: string;
  body: string;
  createdAt: string;
  attachments?: { id: string; fileName: string }[];
};

export type PortalTemplates = {
  status: Record<string, string>;
  esc: (value: unknown) => string;
  when: (iso: string) => string;
  /** "open" | "waiting" | "done": the dashboard's counts and filter tabs. */
  group: (status: string) => string;
  stats: (tickets: PortalTicket[]) => string;
  list: (tickets: PortalTicket[], variant: string, active: number | null) => string;
  detail: (ticket: PortalTicket & { messages: PortalMessage[] }, variant: string) => string;
};

export function supportPortalTemplates(): PortalTemplates {
  var STATUS: Record<string, string> = {
    OPEN: "Open",
    IN_PROGRESS: "In progress",
    WAITING_ON_CUSTOMER: "Waiting for your reply",
    RESOLVED: "Resolved",
    CLOSED: "Closed",
  };
  function esc(value: unknown): string {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function when(iso: string): string {
    try {
      return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (_e) {
      return iso;
    }
  }
  function group(status: string): string {
    return status === "RESOLVED" || status === "CLOSED" ? "done" : status === "WAITING_ON_CUSTOMER" ? "waiting" : "open";
  }
  function badge(status: string): string {
    return '<span class="wb-tk-badge is-' + esc(status) + '">' + esc(STATUS[status] || status) + "</span>";
  }
  /** Raised → In progress → Resolved, for the timeline design. */
  function progress(status: string): string {
    var step = status === "RESOLVED" || status === "CLOSED" ? 3 : status === "OPEN" ? 1 : 2;
    var names = ["Raised", "In progress", "Resolved"];
    var html = "";
    for (var i = 0; i < names.length; i++) {
      html += '<span class="wb-tkp-step' + (i < step ? " is-done" : "") + (i === step - 1 ? " is-now" : "") + '">' + names[i] + "</span>";
    }
    return '<div class="wb-tkp-progress" aria-label="Progress: ' + esc(names[step - 1]) + '">' + html + "</div>";
  }
  function latest(t: PortalTicket): string {
    if (!t.latest || !t.latest.text) return "";
    return '<span class="wb-tkp-latest"><b>' + (t.latest.fromTeam ? "Support team" : "You") + ":</b> " + esc(t.latest.text) + "</span>";
  }
  function stats(tickets: PortalTicket[]): string {
    var counts: Record<string, number> = { open: 0, waiting: 0, done: 0 };
    for (var i = 0; i < tickets.length; i++) {
      var key = group(tickets[i]!.status);
      counts[key] = (counts[key] || 0) + 1;
    }
    var boxes = [
      ["open", "Open", counts.open],
      ["waiting", "Waiting for your reply", counts.waiting],
      ["done", "Resolved", counts.done],
    ];
    var html = "";
    for (var j = 0; j < boxes.length; j++) {
      var box = boxes[j]!;
      html += '<div class="wb-tkp-stat is-' + box[0] + '"><strong>' + box[2] + "</strong><span>" + box[1] + "</span></div>";
    }
    return html;
  }
  function list(tickets: PortalTicket[], variant: string, active: number | null): string {
    var html = "";
    for (var i = 0; i < tickets.length; i++) {
      var t = tickets[i]!;
      var meta = esc(t.reference) + (t.category ? " · " + esc(t.category) : "") + " · updated " + esc(when(t.lastMessageAt));
      var rich = variant === "sidebar" || variant === "timeline";
      html +=
        '<li data-group="' + group(t.status) + '"><button type="button" class="wb-tk-item' + (active === t.number ? " is-active" : "") + '" data-open="' + t.number + '">' +
        '<span class="wb-tkp-itemtext"><span class="wb-tk-subject">' + (t.unread ? '<span class="wb-tk-dot" aria-label="New reply"></span>' : "") + esc(t.subject) + "</span>" +
        '<span class="wb-tk-meta">' + meta + "</span>" + (rich ? latest(t) : "") + "</span>" + badge(t.status) +
        (variant === "timeline" ? progress(t.status) : "") +
        "</button></li>";
    }
    return html;
  }
  function detail(t: PortalTicket & { messages: PortalMessage[] }, variant: string): string {
    var thread = "";
    for (var i = 0; i < t.messages.length; i++) {
      var m = t.messages[i]!;
      var team = m.author !== "CUSTOMER";
      var files = "";
      var attachments = m.attachments || [];
      for (var j = 0; j < attachments.length; j++) {
        var f = attachments[j]!;
        files += '<button type="button" class="wb-tk-file" data-file="' + esc(f.id) + '" data-name="' + esc(f.fileName) + '">📎 ' + esc(f.fileName) + "</button>";
      }
      thread +=
        '<li class="wb-tk-msgitem' + (team ? " is-team" : "") + '"><div class="wb-tk-from"><b>' + esc(team ? m.authorName + " (support team)" : "You") + "</b><span>" + esc(when(m.createdAt)) + "</span></div>" +
        '<p class="wb-tk-body">' + esc(m.body) + "</p>" + (files ? '<div class="wb-tk-files">' + files + "</div>" : "") + "</li>";
    }
    var done = t.status === "RESOLVED" || t.status === "CLOSED";
    return (
      '<div class="wb-tk-head" style="margin-top:12px"><div><h2 class="wb-tk-title">' + esc(t.subject) + '</h2><span class="wb-tk-meta">' + esc(t.reference) + " · raised " + esc(when(t.createdAt)) + "</span></div>" + badge(t.status) + "</div>" +
      (variant === "timeline" ? progress(t.status) : "") +
      '<ol class="wb-tk-thread">' + thread + "</ol>" +
      (done ? '<p class="wb-tk-sub">This ticket is ' + esc((STATUS[t.status] || "").toLowerCase()) + ". Replying opens it again.</p>" : "")
    );
  }
  return { status: STATUS, esc: esc, when: when, group: group, stats: stats, list: list, detail: detail };
}
