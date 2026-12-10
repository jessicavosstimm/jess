export const PORTES = ["pequeno", "medio", "grande"] as const;

export type Porte = (typeof PORTES)[number];

export const ROTULO_PORTE: Record<Porte, string> = {
  pequeno: "Pequeno",
  medio: "Médio",
  grande: "Grande",
};

export function ehPorte(valor: unknown): valor is Porte {
  return valor === "pequeno" || valor === "medio" || valor === "grande";
}

export function textoDoPorte(porte: Porte): string {
  const nome = ROTULO_PORTE[porte].toLowerCase();
  return `Porte ${nome}. Este grupo tem a própria diária, diferente dos outros dois. O valor é combinado no WhatsApp.`;
}

export function mensagemWhatsapp(porte: Porte | null): string {
  if (!porte) return "Olá! Quero saber da hospedagem para o meu cão.";
  const nome = ROTULO_PORTE[porte].toLowerCase();
  return `Olá! Quero saber da hospedagem para o meu cão de porte ${nome}.`;
}
