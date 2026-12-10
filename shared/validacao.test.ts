import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatarTelefone } from "./telefone";
import { lerNome, lerPorte, lerTelefone } from "./validacao";

describe("cadastro", () => {
  it("aceita tutor, telefone com máscara e porte médio", () => {
    assert.deepEqual(lerNome("  Ana   Lima ", "O nome do tutor"), { ok: true, nome: "Ana Lima" });
    assert.deepEqual(lerTelefone("(11) 98888-7777"), { ok: true, telefone: "11988887777" });
    assert.equal(formatarTelefone("11988887777"), "(11) 98888-7777");
    assert.deepEqual(lerPorte("medio"), { ok: true, porte: "medio" });
  });

  it("recusa porte fora da lista e telefone curto", () => {
    assert.equal(lerPorte("mini").ok, false);
    assert.equal(lerTelefone("123").ok, false);
    assert.equal(lerNome("A", "O nome do cão").ok, false);
  });
});
