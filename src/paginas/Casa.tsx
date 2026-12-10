import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  criarCao,
  criarTutor,
  listarTutores,
  mudarPorte,
  removerCao,
  removerTutor,
  type Tutor,
} from "../api";
import { LabelInput } from "../componentes/blocos/LabelInput";
import { MagneticLetters } from "../componentes/blocos/MagneticLetters";
import { PorteChips } from "../componentes/blocos/PorteChips";
import { Sweep } from "../componentes/blocos/Sweep";
import { TextReveal } from "../componentes/blocos/TextReveal";
import { ROTULO_PORTE, type Porte } from "../portes";
import { formatarTelefone } from "../../shared/telefone";

export function Casa() {
  const [tutores, setTutores] = useState<Tutor[] | null>(null);
  const [falha, setFalha] = useState("");
  const [silencio, setSilencio] = useState(0);

  const mudouCartao = (lista: Tutor[]) => {
    setTutores(lista);
    setSilencio((valor) => valor + 1);
  };

  useEffect(() => {
    document.title = "Cadastro · Hospedagem de cães";
    let ativo = true;
    listarTutores()
      .then((lista) => {
        if (ativo) setTutores(lista.tutores);
      })
      .catch((erro: Error) => {
        if (ativo) setFalha(erro.message);
      });
    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="pagina casa">
      <header className="topo">
        <p className="olho">Quem cuida da casa</p>
        <h1><MagneticLetters text="Cadastro" /></h1>
        <TextReveal text="Cadastre o tutor e o cão, com o porte. O tutor não entra aqui sozinho e não há senha." />
      </header>

      <main>
        {falha && <p className="erro" role="alert">{falha}</p>}
        <NovoTutor onMudou={setTutores} silencio={silencio} />
        <section>
          <h2>Tutores</h2>
          {tutores === null && !falha && <p className="nota">Abrindo o cadastro…</p>}
          {tutores?.length === 0 && <p className="nota">Nenhum tutor cadastrado.</p>}
          <div className="lista">
            {tutores?.map((tutor) => (
              <Cartao key={tutor.id} tutor={tutor} onMudou={mudouCartao} />
            ))}
          </div>
        </section>
      </main>

      <footer className="rodape">
        <Link to="/">Voltar à página pública</Link>
      </footer>
    </div>
  );
}

function NovoTutor({ onMudou, silencio }: { onMudou: (tutores: Tutor[]) => void; silencio: number }) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [caoNome, setCaoNome] = useState("");
  const [porte, setPorte] = useState<Porte | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [visto, setVisto] = useState(silencio);
  if (silencio !== visto) {
    setVisto(silencio);
    setErro("");
    setAviso("");
  }

  const limparRecado = () => {
    setErro("");
    setAviso("");
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    setAviso("");
    if (!porte) {
      setErro("Escolha o porte: pequeno, médio ou grande.");
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      const lista = await criarTutor({ nome, telefone, caoNome, porte });
      onMudou(lista.tutores);
      setAviso(`${nome.trim()} e ${caoNome.trim()} foram cadastrados.`);
      setNome("");
      setTelefone("");
      setCaoNome("");
      setPorte(null);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível cadastrar.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section>
      <h2>Novo tutor</h2>
      <form className="pilha" onSubmit={enviar}>
        <LabelInput
          label="Nome do tutor"
          name="nome-tutor"
          value={nome}
          onChange={(valor) => {
            setNome(valor);
            limparRecado();
          }}
          autoComplete="name"
          autoCapitalize="words"
        />
        <LabelInput
          label="WhatsApp com DDD"
          name="telefone"
          type="tel"
          inputMode="tel"
          value={telefone}
          onChange={(valor) => {
            setTelefone(valor);
            limparRecado();
          }}
          autoComplete="tel"
        />
        <LabelInput
          label="Nome do cão"
          name="nome-cao"
          value={caoNome}
          onChange={(valor) => {
            setCaoNome(valor);
            limparRecado();
          }}
          autoCapitalize="words"
        />
        <div>
          <p className="nota">Porte</p>
          <PorteChips
            value={porte}
            onChange={(valor) => {
              setPorte(valor);
              limparRecado();
            }}
          />
        </div>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {aviso && <p className="nota" role="status">{aviso}</p>}
        <Sweep disabled={enviando}>
          {enviando ? "Salvando…" : "Cadastrar tutor e cão"}
        </Sweep>
      </form>
    </section>
  );
}

function Cartao({ tutor, onMudou }: { tutor: Tutor; onMudou: (tutores: Tutor[]) => void }) {
  const [caoNome, setCaoNome] = useState("");
  const [porte, setPorte] = useState<Porte | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [confirmarCao, setConfirmarCao] = useState<number | null>(null);
  const [confirmarTutor, setConfirmarTutor] = useState(false);

  const aplicar = async (acao: () => Promise<{ tutores: Tutor[] }>) => {
    setEnviando(true);
    setErro("");
    setAviso("");
    try {
      const lista = await acao();
      onMudou(lista.tutores);
      return true;
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar.");
      return false;
    } finally {
      setEnviando(false);
    }
  };

  const adicionar = async (evento: FormEvent) => {
    evento.preventDefault();
    if (!porte) {
      setErro("Escolha o porte: pequeno, médio ou grande.");
      setAviso("");
      return;
    }
    const nomeCao = caoNome.trim();
    const ok = await aplicar(() => criarCao(tutor.id, { nome: caoNome, porte }));
    if (ok) {
      setCaoNome("");
      setPorte(null);
      setAviso(`${nomeCao} entrou no cadastro.`);
    }
  };

  return (
    <article className="cartao">
      <header>
        <h3>{tutor.nome}</h3>
        <p className="nota">{formatarTelefone(tutor.telefone)}</p>
      </header>

      {tutor.caes.length === 0 && <p className="nota">Nenhum cão neste tutor.</p>}
      <div className="lista">
        {tutor.caes.map((cao) => (
          <div className="cao" key={cao.id}>
            <p><strong>{cao.nome}</strong> · {ROTULO_PORTE[cao.porte]}</p>
            <PorteChips
              value={cao.porte}
              rotulo={`Porte de ${cao.nome}`}
              onChange={(proximo) => {
                if (proximo === cao.porte) return;
                void aplicar(() => mudarPorte(cao.id, proximo)).then((ok) => {
                  if (ok) setAviso(`Porte de ${cao.nome} agora é ${ROTULO_PORTE[proximo]}.`);
                });
              }}
            />
            {confirmarCao === cao.id ? (
              <div className="acoes">
                <button
                  className="botao perigo"
                  type="button"
                  disabled={enviando}
                  onClick={() => {
                    void aplicar(() => removerCao(cao.id)).then((ok) => {
                      if (ok) setAviso(`${cao.nome} saiu do cadastro.`);
                    });
                  }}
                >
                  Remover {cao.nome}
                </button>
                <button className="botao secundario" type="button" onClick={() => setConfirmarCao(null)}>
                  Cancelar
                </button>
              </div>
            ) : (
              <button className="botao secundario" type="button" onClick={() => setConfirmarCao(cao.id)}>
                Remover cão
              </button>
            )}
          </div>
        ))}
      </div>

      <form className="pilha" onSubmit={adicionar}>
        <h4>Outro cão</h4>
        <LabelInput label="Nome do cão" value={caoNome} onChange={setCaoNome} autoCapitalize="words" />
        <PorteChips value={porte} onChange={setPorte} rotulo={`Porte do novo cão de ${tutor.nome}`} />
        <button className="botao secundario" type="submit" disabled={enviando}>
          Adicionar cão
        </button>
      </form>

      {erro && <p className="erro" role="alert">{erro}</p>}
      {aviso && <p className="nota" role="status">{aviso}</p>}

      {confirmarTutor ? (
        <div className="acoes">
          <button className="botao perigo" type="button" disabled={enviando} onClick={() => void aplicar(() => removerTutor(tutor.id))}>
            Remover {tutor.nome}
          </button>
          <button className="botao secundario" type="button" onClick={() => setConfirmarTutor(false)}>
            Cancelar
          </button>
        </div>
      ) : (
        <button className="botao secundario" type="button" onClick={() => setConfirmarTutor(true)}>
          Remover tutor
        </button>
      )}
    </article>
  );
}
