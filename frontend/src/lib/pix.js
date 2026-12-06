// Pix "copia e cola" (padrão BR Code). Dados de demonstração:
// troque PIX pela chave real ou gere o código pelo backend/banco quando integrar.
const PIX = { key: "chave-pix-do-profissional", name: "Marcos Lima", city: "Caruaru" };
const tlv = (id, v) => id + String(v.length).padStart(2, "0") + v;
const ascii = (t, n) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").slice(0, n);
const crc16 = (t) => {
  let c = 0xffff;
  for (let i = 0; i < t.length; i++) {
    c ^= t.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
};
export const pixPayload = (value, txid) => {
  const p =
    tlv("00", "01") + tlv("01", "12") +
    tlv("26", tlv("00", "br.gov.bcb.pix") + tlv("01", PIX.key)) +
    tlv("52", "0000") + tlv("53", "986") + tlv("54", value.toFixed(2)) + tlv("58", "BR") +
    tlv("59", ascii(PIX.name, 25)) + tlv("60", ascii(PIX.city, 15)) + tlv("62", tlv("05", txid)) + "6304";
  return p + crc16(p);
};
