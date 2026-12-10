export function limparTelefone(valor: string): string | null {
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 13) return null;
  return digitos;
}

export function formatarTelefone(digitos: string): string {
  if (digitos.length === 11) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  }
  if (digitos.length === 10) {
    return `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  }
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55")) {
    return `+55 ${formatarTelefone(digitos.slice(2))}`;
  }
  return digitos;
}
