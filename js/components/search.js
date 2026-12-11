import { normalizar } from "../utils/text.js";

const MAX_RESULTADOS = 30;

export function criarBusca({ fontes }) {
    const busca = document.createElement("div");
    busca.id = "busca";
    busca.className = "busca";
    busca.innerHTML = `
        <div class="busca-barra">
            <input id="busca-campo" class="busca-campo" type="search" autocomplete="off"
                   placeholder="Buscar…" aria-label="Buscar">
            <button id="busca-botao" class="busca-botao" type="button" title="Buscar" aria-label="Buscar">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                </svg>
            </button>
        </div>
        <div id="busca-resultados" class="busca-resultados" hidden>
            <ul id="busca-lista" class="busca-lista"></ul>
        </div>
    `;
    document.body.appendChild(busca);

    const campo = busca.querySelector("#busca-campo");
    const botao = busca.querySelector("#busca-botao");
    const resultados = busca.querySelector("#busca-resultados");
    const lista = busca.querySelector("#busca-lista");

    function pesquisar(consulta) {
        const q = normalizar(consulta);
        if (!q) return [];

        const achados = [];

        fontes.forEach(fonte => {
            Object.entries(fonte.dados).forEach(([id, item]) => {
                const nome = normalizar(item.nome);
                const sub = normalizar(fonte.subtitulo(item));

                let pontos = 0;
                if (nome.startsWith(q)) pontos = 3;
                else if (nome.split(/\s+/).some(parte => parte.startsWith(q))) pontos = 2;
                else if (nome.includes(q)) pontos = 1;
                else if (sub.includes(q)) pontos = 0.5;

                if (pontos > 0) achados.push({ fonte, id, item, pontos });
            });
        });

        return achados
            .sort((a, b) => b.pontos - a.pontos || a.item.nome.localeCompare(b.item.nome, "pt-BR"))
            .slice(0, MAX_RESULTADOS);
    }

    function mostrarAviso(texto) {
        const li = document.createElement("li");
        li.className = "busca-aviso";
        li.textContent = texto;
        lista.appendChild(li);
    }

    function criarItem({ fonte, id, item }) {
        const li = document.createElement("li");

        const itemBotao = document.createElement("button");
        itemBotao.className = "busca-item";
        itemBotao.type = "button";

        const icone = document.createElement("span");
        icone.className = "busca-item-icone";
        const img = document.createElement("img");
        img.src = fonte.imagem(item);
        img.alt = "";
        img.onerror = () => img.remove();
        icone.appendChild(img);

        const nome = document.createElement("span");
        nome.className = "busca-item-nome";
        nome.textContent = item.nome;

        const tipo = document.createElement("small");
        tipo.className = "busca-item-tipo";
        tipo.textContent = `${fonte.tipo} · ${fonte.subtitulo(item)}`;

        itemBotao.append(icone, nome, tipo);
        itemBotao.addEventListener("click", () => {
            fonte.abrir(id);
            fechar();
        });

        li.appendChild(itemBotao);
        return li;
    }

    function renderizar() {
        lista.innerHTML = "";

        if (!campo.value.trim()) {
            mostrarAviso("Digite para buscar.");
            return;
        }

        const achados = pesquisar(campo.value);
        if (achados.length === 0) {
            mostrarAviso("Nenhum resultado.");
            return;
        }

        achados.forEach(achado => lista.appendChild(criarItem(achado)));
    }

    function abrir() {
        busca.classList.add("aberta");
        resultados.hidden = false;
        renderizar();
        campo.focus();
    }

    function fechar() {
        busca.classList.remove("aberta");
        resultados.hidden = true;
        campo.value = "";
        campo.blur();
    }

    botao.addEventListener("click", () => {
        busca.classList.contains("aberta") ? fechar() : abrir();
    });

    campo.addEventListener("input", renderizar);

    campo.addEventListener("keydown", e => {
        if (e.key === "Escape") fechar();
        if (e.key === "Enter") {
            const primeiro = lista.querySelector(".busca-item");
            if (primeiro) primeiro.click();
        }
    });

    document.addEventListener("pointerdown", e => {
        if (busca.classList.contains("aberta") && !busca.contains(e.target)) fechar();
    });
}