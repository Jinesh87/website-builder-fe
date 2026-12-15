import { request } from "./http.ts";

export type QrKind = "page" | "product" | "link" | "whatsapp" | "phone";

/** What a QR code opens and how it looks. `target` is what the owner chose; `url` is what the code holds. */
export type QrCodeInput = {
  name: string;
  kind: QrKind;
  target: string;
  url: string;
  color: string;
  withLogo: boolean;
  caption: string | null;
};

export type QrCode = QrCodeInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

/** Saved QR codes of one website: /api/websites/:id/qr-codes. */
export function qrCodesApi(websiteId: string) {
  const base = `/websites/${websiteId}/qr-codes`;
  return {
    list: () => request<{ qrCodes: QrCode[] }>(base).then((data) => data.qrCodes),
    create: (input: QrCodeInput) => request<{ qrCode: QrCode }>(base, { method: "POST", body: input }).then((data) => data.qrCode),
    update: (id: string, input: QrCodeInput) =>
      request<{ qrCode: QrCode }>(`${base}/${id}`, { method: "PUT", body: input }).then((data) => data.qrCode),
    remove: (id: string) => request<void>(`${base}/${id}`, { method: "DELETE" }),
  };
}

export type QrCodesApi = ReturnType<typeof qrCodesApi>;
