import { formatEta, formatRupiah, getAppUrl, normalizePhone } from "./format";

export interface OrderNotifParams {
  customerName: string;
  customerPhone: string;
  orderCode: string;
  serviceName: string;
  quantity: number;
  unit: string;
  status: string;
  etaAt: Date | string;
  completionNote?: string | null;
  invoiceCode: string;
  grandTotal: number;
  paymentStatus: string;
  tenantName: string;
}

export function buildOrderWhatsAppUrl(params: OrderNotifParams): string {
  const phone = normalizePhone(params.customerPhone);
  const trackUrl = `${getAppUrl()}/track/${params.orderCode}`;
  const payLabel = params.paymentStatus === "paid" ? "Lunas" : "Belum Lunas";

  let text = "";
  if (params.status === "Selesai") {
    const rackLine = params.completionNote ? `\nLokasi/Catatan: ${params.completionNote}` : "";
    text = `Kabar gembira Kak ${params.customerName}! Cucian Anda di *${params.tenantName}* sudah *SELESAI* dan siap diambil.\n\nKode Struk: *${params.orderCode}*\nLayanan: ${params.serviceName} (${params.quantity} ${params.unit})${rackLine}\nTotal Tagihan (${params.invoiceCode}): *${formatRupiah(params.grandTotal)}* (${payLabel})\n\nPantau & cek nota tanpa login di:\n${trackUrl}`;
  } else {
    text = `Halo Kak ${params.customerName}! Cucian Anda di *${params.tenantName}* sedang *Diproses*.\n\nKode Struk: *${params.orderCode}*\nLayanan: ${params.serviceName} (${params.quantity} ${params.unit})\nEstimasi Selesai: *${formatEta(params.etaAt)}*\nTotal Tagihan (${params.invoiceCode}): *${formatRupiah(params.grandTotal)}* (${payLabel})\n\nPantau progres real-time tanpa login di:\n${trackUrl}`;
  }

  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildQrisConfirmWhatsAppUrl(params: {
  adminWhatsapp: string;
  invoiceCode: string;
  orderCode: string;
  grandTotal: number;
  customerName: string;
}): string {
  const phone = normalizePhone(params.adminWhatsapp);
  const text = `Halo Admin, saya *${params.customerName}* sudah melakukan pembayaran via *QRIS* sebesar *${formatRupiah(params.grandTotal)}* untuk transaksi *${params.invoiceCode}* (Struk: ${params.orderCode}). Mohon dicek & ditandai Lunas ya. Terima kasih!`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function buildSupportWhatsAppUrl(params: {
  adminWhatsapp: string;
  orderCode: string;
  tenantName: string;
}): string {
  const phone = normalizePhone(params.adminWhatsapp);
  const text = `Halo Admin *${params.tenantName}*, saya ingin bertanya mengenai cucian dengan kode nota *${params.orderCode}*.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}
