const TEMPO_PAINEL = 750;

const ICONE_LIVRO = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19.5A2 2 0 0 1 6 18h13"/></svg>`;

function htmlFonte(ev) {
    if (!ev || !ev.livro) return "";
    const cap = ev.capitulo ? ` ${ev.capitulo}` : "";
    return `<span class="fonte-item">${ICONE_LIVRO}<em>${ev.livro}</em>${cap}</span>`;
}

export function criarPainel({ lugares, personagens, eventos }) {
    const painel     = document.getElementById("painel");
    const rolagem    = document.getElementById("painel-rolagem");
    const imagem     = document.getElementById("painel-imagem");
    const titulo     = document.getElementById("painel-titulo");
    const tipo       = document.getElementById("painel-tipo");
    const fonte      = document.getElementById("painel-fonte");
    const frase      = document.getElementById("painel-quote");
    const descricao  = document.getElementById("painel-descricao");
    const credito    = document.getElementById("painel-credito");

    let temporizador = null;
    let aoAbrirCallback = () => {};

    function trocarConteudo(preencher) {
        clearTimeout(temporizador);

        if (painel.classList.contains("aberto")) {
            painel.classList.remove("aberto");
            temporizador = setTimeout(() => {
                preencher();
                painel.classList.add("aberto");
            }, TEMPO_PAINEL);
        } else {
            preencher();
            painel.classList.add("aberto");
        }
    }

    function fechar() {
        clearTimeout(temporizador);
        painel.classList.remove("aberto");
    }

    function mostrarImagem(src) {
        if (!src) {
            imagem.hidden = true;
            rolagem.classList.add("sem-imagem");
            return;
        }
        rolagem.classList.remove("sem-imagem");
        imagem.hidden = false;
        imagem.onerror = () => {
            imagem.hidden = true;
            rolagem.classList.add("sem-imagem");
        };
        imagem.src = src;
        rolagem.scrollTop = 0;
    }

    function mostrarFrase(texto) {
        frase.hidden = !texto;
        if (texto) frase.textContent = `“${texto}”`;
    }

    function mostrarFonte(ev) {
        fonte.innerHTML = htmlFonte(ev);
        fonte.hidden = !fonte.innerHTML;
    }

    function mostrarCredito(nome, link) {
        credito.textContent = "";
        if (!nome) {
            credito.hidden = true;
            return;
        }

        credito.append("por ");
        if (link) {
            const a = document.createElement("a");
            a.href = link;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = nome;
            credito.appendChild(a);
        } else {
            credito.append(nome);
        }
        credito.hidden = false;
    }

    function montarRelacionados(secaoId, listaId, ids, dados, caminhoImagem, aoClicar) {
        const secao = document.getElementById(secaoId);
        const lista = document.getElementById(listaId);
        lista.innerHTML = "";

        const validos = (ids || []).filter(id => dados[id]);

        validos.forEach(id => {
            const item = document.createElement("button");
            item.className = "relacionado";
            item.type = "button";
            item.title = dados[id].nome;

            const img = document.createElement("img");
            img.src = caminhoImagem(id, dados[id]);
            img.alt = dados[id].nome;

            const nome = document.createElement("span");
            nome.textContent = dados[id].nome;

            item.append(img, nome);
            item.addEventListener("click", () => aoClicar(id));
            lista.appendChild(item);
        });

        secao.hidden = validos.length === 0;
    }

    function relacionarLugares(ids) {
        montarRelacionados(
            "painel-lugares", "lista-lugares", ids, lugares,
            id => `assets/images/places/${id}.jpg`,
            abrirLugar
        );
    }

    function relacionarPersonagens(ids) {
        montarRelacionados(
            "painel-personagens", "lista-personagens", ids, personagens,
            (id, p) => `assets/images/characters/${p.imagem}`,
            abrirPersonagem
        );
    }

    function abrirLugar(id) {
        aoAbrirCallback();
        fonte.hidden = true;

        trocarConteudo(() => {
            const lugar = lugares[id];
            titulo.textContent = lugar.nome;
            tipo.textContent = lugar.tipo;
            descricao.innerHTML = lugar.descricao;
            mostrarFrase(lugar.quote);
            mostrarImagem(`assets/images/places/${id}.jpg`);
            mostrarCredito(lugar.credito, lugar.creditoLink);

            relacionarPersonagens(lugar.personagens);
            relacionarLugares([]);
        });
    }

    function abrirPersonagem(id) {
        aoAbrirCallback();
        fonte.hidden = true;

        trocarConteudo(() => {
            const p = personagens[id];
            titulo.textContent = p.nome;
            tipo.textContent = p.raca || "Personagem";
            descricao.innerHTML = p.descricao;
            mostrarFrase(p.quote);
            mostrarImagem(`assets/images/characters/${p.imagem}`);
            mostrarCredito(p.credito, p.creditoLink);

            relacionarLugares(p.lugares);
            relacionarPersonagens([]);
        });
    }

    function abrirEvento(id) {
        const ev = eventos[id];
        if (!ev) return;

        trocarConteudo(() => {
            titulo.textContent = ev.nome;
            tipo.textContent = `Evento · Ano ${ev.ano} da Primeira Era`;
            descricao.innerHTML = ev.descricao || ev.resumo || "";
            mostrarFonte(ev);
            mostrarFrase(ev.quote);
            mostrarImagem(ev.imagem ? `assets/images/events/${ev.imagem}` : null);
            mostrarCredito(ev.credito, ev.creditoLink);

            relacionarLugares(ev.lugares);
            relacionarPersonagens(ev.personagens);
        });
    }

    document.getElementById("fechar").addEventListener("click", fechar);

    return {
        abrirLugar,
        abrirPersonagem,
        abrirEvento,
        fechar,
        aoAbrir: callback => { aoAbrirCallback = callback; }
    };
}