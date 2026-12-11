import { lugares } from "../data/places.js";
import { eventos } from "../data/events.js";
import { personagens } from "../data/characters/index.js";

import { criarMapa } from "./components/map.js";
import { criarPainel } from "./components/panel.js";
import { criarTimeline } from "./components/timeline.js";
import { criarBusca } from "./components/search.js";

const app = document.getElementById("app");

const painel = criarPainel({ app, lugares, personagens, eventos });

const mapa = criarMapa({
    app,
    lugares,
    aoClicar: id => painel.abrirLugar(id)
});

const timeline = criarTimeline({
    eventos,
    destacarLugares: ids => mapa.destacar(ids),
    abrirEvento: id => painel.abrirEvento(id),
    fecharPainel: () => painel.fechar()
});

painel.aoAbrir(() => timeline.fecharCartao());

criarBusca({
    fontes: [
        {
            tipo: "Personagem",
            dados: personagens,
            subtitulo: p => p.raca || "Personagem",
            imagem: p => `assets/images/characters/${p.imagem}`,
            abrir: id => painel.abrirPersonagem(id)
        }
    ]
});