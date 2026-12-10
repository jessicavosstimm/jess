import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaqAccordion } from "../componentes/blocos/FaqAccordion";
import { MagneticLetters } from "../componentes/blocos/MagneticLetters";
import { PorteChips } from "../componentes/blocos/PorteChips";
import { Sweep } from "../componentes/blocos/Sweep";
import { TextReveal } from "../componentes/blocos/TextReveal";
import { WHATSAPP, linkWhatsapp } from "../contato";
import { mensagemWhatsapp, textoDoPorte, type Porte } from "../portes";

const PERGUNTAS = [
  {
    q: "Como peço a vaga?",
    a: "Pelo WhatsApp. Diga o porte do cão e as datas. Esta página não reserva vaga e não tem cadastro de tutor.",
  },
  {
    q: "Quando a vaga entra na agenda?",
    a: "Quando a casa confirma. Cabem 60 cães ao mesmo tempo. Antes da confirmação, a estadia fica de fora da agenda.",
  },
  {
    q: "O que conta como diária?",
    a: "Cada dia em que o cão está na casa. O dia da saída não conta. Entrada na sexta e saída no domingo são duas diárias: sexta e sábado.",
  },
  {
    q: "Como é o pagamento?",
    a: "Por Pix, combinado na conversa. O valor depende do porte. Esta página não cobra sozinha.",
  },
];

export function Publica() {
  const [porte, setPorte] = useState<Porte | null>(null);
  const mensagem = mensagemWhatsapp(porte);
  const link = linkWhatsapp(WHATSAPP, mensagem);

  useEffect(() => {
    document.title = "Hospedagem de cães";
  }, []);

  return (
    <div className="pagina">
      <header className="topo">
        <p className="olho">Hotel de cães</p>
        <h1><MagneticLetters text="Hospedagem de cães" /></h1>
        <TextReveal text="A casa fica com o cão por alguns dias. A conversa é no WhatsApp. Esta página explica como funciona. Ela não reserva vaga e não pede cadastro." />
        {link && <BotaoWhatsapp link={link} />}
      </header>

      <main>
        <section>
          <h2>Como funciona</h2>
          <FaqAccordion items={PERGUNTAS} />
        </section>

        <section>
          <h2>Porte do cão</h2>
          <p>
            A diária muda conforme o porte. Escolha um. A mensagem do WhatsApp já sai com ele.
          </p>
          <PorteChips value={porte} onChange={setPorte} />
          <p className="nota" role="status">
            {porte ? textoDoPorte(porte) : "Nenhum porte escolhido ainda. Os três têm diárias diferentes."}
          </p>
          <p className="recado">{mensagem}</p>
        </section>

        <section className="fecho" id="whatsapp">
          <h2>Contato</h2>
          <p>O único contato é o WhatsApp. Não há login de tutor.</p>
          {link ? (
            <BotaoWhatsapp link={link} />
          ) : (
            <p className="nota chamada">O número da casa ainda não está publicado nesta página.</p>
          )}
        </section>
      </main>

      <footer className="rodape">
        <Link to="/casa">Área da casa</Link>
        <span> para quem cuida da hospedagem. Não é cadastro de tutor.</span>
      </footer>
    </div>
  );
}

function BotaoWhatsapp({ link }: { link: string }) {
  return (
    <p className="chamada">
      <Sweep href={link}>Chamar no WhatsApp</Sweep>
    </p>
  );
}
