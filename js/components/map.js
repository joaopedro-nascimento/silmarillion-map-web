export function criarMapa({ app, lugares, aoClicar }) {
    const conteiner = app.querySelector(".mapa-conteiner");
    const pontos = new Map(); 

    function criarPonto(id, lugar) {
        const ponto = document.createElement("a");
        ponto.className = "ponto";
        ponto.dataset.id = id;
        ponto.style.left = lugar.x + "%";
        ponto.style.top = lugar.y + "%";
        ponto.setAttribute("role", "button");
        ponto.tabIndex = 0;

        if (lugar.icone) {
            const img = document.createElement("img");
            img.src = `assets/images/labels/${lugar.icone}`;
            img.alt = lugar.nome;
            img.style.width = lugar.largura + "px";
            if (lugar.rotacao) img.style.rotate = lugar.rotacao + "deg";
            ponto.appendChild(img);
        } else {
            ponto.textContent = lugar.nome;
            ponto.classList.add("ponto-texto");
        }

        ponto.addEventListener("click", () => aoClicar(id));
        ponto.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                aoClicar(id);
            }
        });

        return ponto;
    }

    Object.entries(lugares).forEach(([id, lugar]) => {
        const ponto = criarPonto(id, lugar);
        pontos.set(id, ponto);
        conteiner.appendChild(ponto);
    });

    function destacar(ids = []) {
        pontos.forEach((ponto, id) => {
            ponto.classList.toggle("destaque", ids.includes(id));
        });
    }

    return { destacar };
}