/**
 * WhatsApp da casa, com DDD, só números.
 * Exemplo: "11988887777". Deixe vazio até o número real estar definido.
 * Não invente um número: um WhatsApp falso pode ser de outra pessoa.
 */
export const WHATSAPP = "";

export function linkWhatsapp(digitos: string, texto: string): string | null {
  const numero = digitos.replace(/\D/g, "");
  if (numero.length < 10 || numero.length > 13) return null;
  const comPais = numero.length <= 11 ? `55${numero}` : numero;
  return `https://wa.me/${comPais}?text=${encodeURIComponent(texto)}`;
}
