const ANO_MIN = 1;
const ANO_MAX = 590;
const PX_POR_ANO = 30;

export function criarTimeline({ eventos, destacarLugares, abrirEvento, fecharPainel }) {
    const eventosOrdenados = Object.entries(eventos)
        .map(([id, e]) => ({ id, ...e }))
        .sort((a, b) => a.ano - b.ano);

    const raiz = document.createElement("section");
    raiz.id = "timeline";
    raiz.className = "timeline";
    raiz.innerHTML = `
        <div id="tl-cartao" class="tl-cartao" role="dialog" aria-label="Evento">
            <button type="button" class="tl-cartao-fechar" title="Fechar">✕</button>
            <div class="tl-cartao-imagem" hidden></div>
            <h2 class="tl-cartao-nome"></h2>
            <p class="tl-cartao-ano"></p>
            <p class="tl-cartao-texto">
                <span class="tl-cartao-resumo"></span>
                <a href="#" class="tl-cartao-mais">Mais…</a>
            </p>
            <div class="tl-cartao-nav" hidden>
                <button type="button" class="tl-cartao-seta tl-cartao-anterior" title="Evento anterior do mesmo ano">‹</button>
                <span class="tl-cartao-contador"></span>
                <button type="button" class="tl-cartao-seta tl-cartao-proximo" title="Próximo evento do mesmo ano">›</button>
            </div>
        </div>
        <div class="tl-indicador">
            <button type="button" class="tl-seta tl-seta-anterior" title="Evento anterior">‹</button>
            <span class="tl-indicador-ano" id="tl-ano-atual">${ANO_MIN}</span>
            <button type="button" class="tl-seta tl-seta-proximo" title="Próximo evento">›</button>
        </div>
        <div class="tl-trilho" id="tl-trilho">
            <div class="tl-conteudo" id="tl-conteudo"></div>
        </div>
    `;
    document.body.appendChild(raiz);

    const trilho    = raiz.querySelector("#tl-trilho");
    const conteudo  = raiz.querySelector("#tl-conteudo");
    const rotuloAno = raiz.querySelector("#tl-ano-atual");
    const cartao    = raiz.querySelector("#tl-cartao");

    let eventoAtivo = null;
    let eventosDoAnoAtual = [];
    let indiceNoAno = 0;

    function criar(classe, tag = "div") {
        const el = document.createElement(tag);
        el.className = classe;
        return el;
    }

    function obterEventosDoAno(ano) {
        return eventosOrdenados.filter(e => e.ano === ano);
    }

    function eventoAtualDoCartao() {
        return eventosDoAnoAtual[indiceNoAno] || eventoAtivo;
    }

    function montarEscala() {
        const metade = trilho.clientWidth / 2;
        const largura = (ANO_MAX - ANO_MIN) * PX_POR_ANO;
        const x = ano => metade + (ano - ANO_MIN) * PX_POR_ANO;

        conteudo.innerHTML = "";
        conteudo.style.width = (largura + trilho.clientWidth) + "px";

        const barra = criar("tl-barra");
        barra.style.left = metade + "px";
        barra.style.width = largura + "px";
        conteudo.appendChild(barra);

        for (let ano = ANO_MIN; ano <= ANO_MAX; ano++) {
            if (ano === ANO_MIN || ano % 10 === 0) {
                const marca = criar("tl-ano", "span");
                marca.textContent = ano;
                marca.style.left = x(ano) + "px";
                conteudo.appendChild(marca);
            } else {
                const marca = criar("tl-marca", "span");
                marca.style.left = x(ano) + "px";
                conteudo.appendChild(marca);
            }
        }

        eventosOrdenados.forEach(ev => {
            const botao = criar("tl-evento", "button");
            botao.type = "button";
            botao.dataset.id = ev.id;
            botao.title = `${ev.nome} (${ev.ano})`;
            botao.style.left = x(ev.ano) + "px";
            botao.addEventListener("click", () => selecionarEvento(ev));
            conteudo.appendChild(botao);
        });

        marcarAtivo();
    }

    function marcarAtivo() {
        conteudo.querySelectorAll(".tl-evento").forEach(b => {
            b.classList.toggle("ativo", !!eventoAtivo && b.dataset.id === eventoAtivo.id);
        });
    }

    function posicaoAno() {
        return trilho.scrollLeft / PX_POR_ANO + ANO_MIN;
    }

    function atualizarAno() {
        rotuloAno.textContent = Math.round(posicaoAno());
    }

    function irParaAno(ano) {
        trilho.scrollTo({ left: (ano - ANO_MIN) * PX_POR_ANO, behavior: "smooth" });
    }

    trilho.addEventListener("scroll", atualizarAno, { passive: true });

    let arrastando = false;
    let inicioX = 0;
    let inicioScroll = 0;

    trilho.addEventListener("pointerdown", e => {
        if (e.pointerType !== "mouse" || e.target.closest(".tl-evento")) return;
        arrastando = true;
        inicioX = e.clientX;
        inicioScroll = trilho.scrollLeft;
        trilho.setPointerCapture(e.pointerId);
    });

    trilho.addEventListener("pointermove", e => {
        if (!arrastando) return;
        const deslocamento = e.clientX - inicioX;
        if (Math.abs(deslocamento) > 3) fecharAoMover();
        trilho.scrollLeft = inicioScroll - deslocamento;
    });

    function soltar() {
        arrastando = false;
    }
    trilho.addEventListener("pointerup", soltar);
    trilho.addEventListener("pointercancel", soltar);

    trilho.addEventListener("wheel", e => {
        e.preventDefault();
        fecharAoMover();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        trilho.scrollLeft += delta * VELOCIDADE_RODA;
    }, { passive: false });

    trilho.addEventListener("touchmove", fecharAoMover, { passive: true });

    function atualizarNavegacaoAno() {
        const nav = cartao.querySelector(".tl-cartao-nav");
        const contador = cartao.querySelector(".tl-cartao-contador");

        if (eventosDoAnoAtual.length > 1) {
            contador.textContent = `${indiceNoAno + 1} / ${eventosDoAnoAtual.length}`;
            nav.hidden = false;
        } else {
            nav.hidden = true;
        }
    }

    function preencherCartao(ev) {
        cartao.querySelector(".tl-cartao-nome").textContent = ev.nome;
        cartao.querySelector(".tl-cartao-ano").textContent = `Ano ${ev.ano} da Primeira Era`;
        cartao.querySelector(".tl-cartao-resumo").textContent = ev.resumo || ev.descricao || "";
        atualizarNavegacaoAno();

        const circulo = cartao.querySelector(".tl-cartao-imagem");
        circulo.hidden = true;
        cartao.classList.remove("com-imagem");

        if (ev.imagem) {
            const src = `assets/images/events/${ev.imagem}`;
            const teste = new Image();
            teste.onload = () => {
                const atual = eventoAtualDoCartao();
                if (atual && atual.id === ev.id) {
                    circulo.style.backgroundImage = `url("${src}")`;
                    circulo.hidden = false;
                    cartao.classList.add("com-imagem");
                }
            };
            teste.src = src;
        }
    }

    function mudarEventoNoAno(delta) {
        if (eventosDoAnoAtual.length <= 1) return;
        indiceNoAno = (indiceNoAno + delta + eventosDoAnoAtual.length) % eventosDoAnoAtual.length;
        eventoAtivo = eventosDoAnoAtual[indiceNoAno];
        marcarAtivo();
        destacarLugares(eventoAtivo.lugares);
        preencherCartao(eventoAtivo);
    }

    function selecionarEvento(ev) {
        fecharPainel();

        eventosDoAnoAtual = obterEventosDoAno(ev.ano);
        const idx = eventosDoAnoAtual.findIndex(item => item.id === ev.id);
        indiceNoAno = idx >= 0 ? idx : 0;

        eventoAtivo = eventosDoAnoAtual[indiceNoAno];
        marcarAtivo();
        destacarLugares(eventoAtivo.lugares);
        irParaAno(eventoAtivo.ano);

        preencherCartao(eventoAtivo);
        cartao.classList.add("aberto");
    }

    function fecharCartao() {
        eventoAtivo = null;
        eventosDoAnoAtual = [];
        indiceNoAno = 0;
        marcarAtivo();
        destacarLugares([]);
        cartao.classList.remove("aberto");
    }

    function fecharAoMover() {
        if (cartao.classList.contains("aberto"))fecharCartao();
    }

    function irParaVizinho(direcao) {
        const pos = posicaoAno();
        let alvo;

        if (eventoAtivo && Math.abs(eventoAtivo.ano - pos) < 0.5) {
            const i = eventosOrdenados.findIndex(e => e.id === eventoAtivo.id);
            alvo = eventosOrdenados[i + direcao];
        } else if (direcao > 0) {
            alvo = eventosOrdenados.find(e => e.ano > pos + 0.5);
        } else {
            alvo = [...eventosOrdenados].reverse().find(e => e.ano < pos - 0.5);
        }

        if (alvo) selecionarEvento(alvo);
    }

    raiz.querySelector(".tl-seta-anterior").addEventListener("click", () => irParaVizinho(-1));
    raiz.querySelector(".tl-seta-proximo").addEventListener("click", () => irParaVizinho(1));

    cartao.querySelector(".tl-cartao-fechar").addEventListener("click", fecharCartao);
    cartao.querySelector(".tl-cartao-anterior").addEventListener("click", () => mudarEventoNoAno(-1));
    cartao.querySelector(".tl-cartao-proximo").addEventListener("click", () => mudarEventoNoAno(1));

    cartao.querySelector(".tl-cartao-mais").addEventListener("click", e => {
        e.preventDefault();
        const alvo = eventoAtualDoCartao();
        if (alvo) abrirEvento(alvo.id);
    });

    montarEscala();
    atualizarAno();

    window.addEventListener("resize", () => {
        const ano = posicaoAno();
        montarEscala();
        trilho.scrollLeft = (ano - ANO_MIN) * PX_POR_ANO;
    });

    return { fecharCartao };
}