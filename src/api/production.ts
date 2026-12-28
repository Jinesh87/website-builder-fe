import { request, requestBlob } from "./http.ts";

/** What a scanned label opens: our simple installer page, or the extension's own 3D viewer. */
export type ReleasePage = "installer" | "viewer";

export type ProductionRelease = {
  id: string;
  revision: string;
  note: string | null;
  /** Folder kept in the link, e.g. "QR_Test-R04". */
  folder: string;
  panelCount: number;
  sizeBytes: number;
  /** Off = the link shows "not available"; the files are kept. */
  live: boolean;
  page: ReleasePage;
  /** On the website's own address, e.g. "/production/<secret>/QR_Test-R04/index.html". */
  path: string;
  uploadedBy: string | null;
  createdAt: string;
};

export type ProductionJob = {
  id: string;
  /** From SketchUp, e.g. "QR_Test". */
  project: string;
  /** The owner's own name for it; null = the project name. */
  label: string | null;
  /** Newest first. */
  releases: ProductionRelease[];
  updatedAt: string;
};

type Jobs = { jobs: ProductionJob[] };

/** A code that connects the SketchUp extension to the website. Only its last characters are shown after it is made. */
export type ConnectKey = { id: string; name: string; hint: string; lastUsedAt: string | null; createdAt: string };
type Keys = { keys: ConnectKey[] };

/** Production QR releases of one website: /api/websites/:id/production. Every change returns the whole list. */
export function productionApi(websiteId: string) {
  const base = `/websites/${websiteId}/production`;
  return {
    list: () => request<Jobs>(base).then((data) => data.jobs),
    upload: (file: File, label: string, note: string, page: ReleasePage) => {
      const form = new FormData();
      form.append("label", label);
      form.append("note", note);
      form.append("page", page);
      form.append("file", file);
      return request<Jobs>(`${base}/releases`, { method: "POST", body: form }).then((data) => data.jobs);
    },
    setLabel: (jobId: string, label: string) =>
      request<Jobs>(`${base}/jobs/${jobId}`, { method: "PUT", body: { label } }).then((data) => data.jobs),
    updateRelease: (releaseId: string, change: { note?: string; live?: boolean; page?: ReleasePage }) =>
      request<Jobs>(`${base}/releases/${releaseId}`, { method: "PUT", body: change }).then((data) => data.jobs),
    removeRelease: (releaseId: string) => request<Jobs>(`${base}/releases/${releaseId}`, { method: "DELETE" }).then((data) => data.jobs),
    /** Our SketchUp extension (.rbz) with a new connect code for this website inside. */
    downloadExtension: () => requestBlob(`${base}/extension`, { method: "POST" }),
    connectKeys: () => request<Keys>(`${base}/connect-keys`).then((data) => data.keys),
    createConnectKey: (name: string) => request<Keys & { code: string }>(`${base}/connect-keys`, { method: "POST", body: { name } }),
    removeConnectKey: (keyId: string) => request<Keys>(`${base}/connect-keys/${keyId}`, { method: "DELETE" }).then((data) => data.keys),
  };
}

export type ProductionApi = ReturnType<typeof productionApi>;
