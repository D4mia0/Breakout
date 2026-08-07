const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Bolinha
let bolaX = canvas.width / 2 - 10;
let bolaY = canvas.height - 80;
let velocidadeX = 4;
let velocidadeY = -4;
let tamanhoBola = 16;

// Barra
let barraX = canvas.width / 2 - 50;
let barraY = canvas.height - 40;
let barraLargura = 100;
let barraAltura = 14;
let velocidadeBarra = 8;
let esquerda = false;
let direita = false;

// Tijolos
const linhas = 6;
const colunas = 10;
const tijoloLargura = 70;
const tijoloAltura = 22;
const margemSuperior = 50;
const margemLateral = 35;
const espacamento = 6;

let tijolos = [];
let pontuacao = 0;
let vidas = 3;
let jogoAtivo = true;
let venceu = false;

const cores = ["#e74c3c", "#e67e22", "#f1c40f", "#2ecc71", "#3498db", "#9b59b6"];

function criarTijolos() {
    tijolos = [];
    for (let l = 0; l < linhas; l++) {
        for (let c = 0; c < colunas; c++) {
            tijolos.push({
                x: margemLateral + c * (tijoloLargura + espacamento),
                y: margemSuperior + l * (tijoloAltura + espacamento),
                largura: tijoloLargura,
                altura: tijoloAltura,
                vivo: true,
                cor: cores[l]
            });
        }
    }
}

criarTijolos();

// Controles
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") esquerda = true;
    if (e.key === "ArrowRight") direita = true;
    if ((e.key === " " || e.key === "r" || e.key === "R") && (!jogoAtivo || venceu)) {
        reiniciar();
    }
});

document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft") esquerda = false;
    if (e.key === "ArrowRight") direita = false;
});

// Mouse (opcional – move a barra)
canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    barraX = mouseX - barraLargura / 2;
    if (barraX < 0) barraX = 0;
    if (barraX + barraLargura > canvas.width) barraX = canvas.width - barraLargura;
});

function colisaoTijolo(bola, tijolo) {
    return (
        bola.x < tijolo.x + tijolo.largura &&
        bola.x + tamanhoBola > tijolo.x &&
        bola.y < tijolo.y + tijolo.altura &&
        bola.y + tamanhoBola > tijolo.y
    );
}

function reiniciar() {
    bolaX = canvas.width / 2 - tamanhoBola / 2;
    bolaY = canvas.height - 80;
    velocidadeX = 4 * (Math.random() > 0.5 ? 1 : -1);
    velocidadeY = -4;
    barraX = canvas.width / 2 - barraLargura / 2;
    pontuacao = 0;
    vidas = 3;
    jogoAtivo = true;
    venceu = false;
    criarTijolos();
    document.getElementById("score").textContent = pontuacao;
    document.getElementById("lives").textContent = vidas;
}

function atualizar() {
    if (!jogoAtivo) return;

    // Movimento da bola
    bolaX += velocidadeX;
    bolaY += velocidadeY;

    // Movimento da barra
    if (esquerda && barraX > 0) barraX -= velocidadeBarra;
    if (direita && barraX + barraLargura < canvas.width) barraX += velocidadeBarra;

    // Paredes laterais e topo
    if (bolaX <= 0 || bolaX + tamanhoBola >= canvas.width) {
        velocidadeX = -velocidadeX;
        bolaX = Math.max(0, Math.min(bolaX, canvas.width - tamanhoBola));
    }
    if (bolaY <= 0) {
        velocidadeY = -velocidadeY;
        bolaY = 0;
    }

    // Colisão com a barra
    if (
        bolaX < barraX + barraLargura &&
        bolaX + tamanhoBola > barraX &&
        bolaY + tamanhoBola >= barraY &&
        bolaY < barraY + barraAltura &&
        velocidadeY > 0
    ) {
        // Ângulo baseado na posição de impacto
        const hitPos = (bolaX + tamanhoBola / 2 - (barraX + barraLargura / 2)) / (barraLargura / 2);
        velocidadeX = hitPos * 5;
        velocidadeY = -Math.abs(velocidadeY);
        bolaY = barraY - tamanhoBola;
    }

    // Colisão com tijolos
    for (let t of tijolos) {
        if (t.vivo && colisaoTijolo({ x: bolaX, y: bolaY }, t)) {
            t.vivo = false;
            pontuacao += 10;
            document.getElementById("score").textContent = pontuacao;

            // Decide o eixo de reflexo
            const overlapX = Math.min(bolaX + tamanhoBola - t.x, t.x + t.largura - bolaX);
            const overlapY = Math.min(bolaY + tamanhoBola - t.y, t.y + t.altura - bolaY);

            if (overlapX < overlapY) {
                velocidadeX = -velocidadeX;
            } else {
                velocidadeY = -velocidadeY;
            }

            // Aumenta um pouco a velocidade
            if (Math.abs(velocidadeX) < 8) velocidadeX *= 1.03;
            if (Math.abs(velocidadeY) < 8) velocidadeY *= 1.03;
            break;
        }
    }

    // Caiu
    if (bolaY > canvas.height) {
        vidas--;
        document.getElementById("lives").textContent = vidas;
        if (vidas <= 0) {
            jogoAtivo = false;
        } else {
            bolaX = canvas.width / 2 - tamanhoBola / 2;
            bolaY = canvas.height - 80;
            velocidadeX = 4 * (Math.random() > 0.5 ? 1 : -1);
            velocidadeY = -4;
            barraX = canvas.width / 2 - barraLargura / 2;
        }
    }

    // Vitória
    if (tijolos.every(t => !t.vivo)) {
        venceu = true;
        jogoAtivo = false;
    }
}

function desenhar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Tijolos
    for (let t of tijolos) {
        if (t.vivo) {
            ctx.fillStyle = t.cor;
            ctx.fillRect(t.x, t.y, t.largura, t.altura);
            // Borda sutil
            ctx.strokeStyle = "rgba(0,0,0,0.3)";
            ctx.strokeRect(t.x, t.y, t.largura, t.altura);
        }
    }

    // Bolinha
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(bolaX + tamanhoBola / 2, bolaY + tamanhoBola / 2, tamanhoBola / 2, 0, Math.PI * 2);
    ctx.fill();

    // Barra
    ctx.fillStyle = "#3498db";
    ctx.fillRect(barraX, barraY, barraLargura, barraAltura);
    // Detalhe na barra
    ctx.fillStyle = "#2980b9";
    ctx.fillRect(barraX, barraY, barraLargura, 4);

    // Telas de fim
    if (!jogoAtivo) {
        ctx.fillStyle = "rgba(0,0,0,0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#fff";
        ctx.font = "48px Arial";
        ctx.textAlign = "center";
        if (venceu) {
            ctx.fillText("VOCÊ VENCEU!", canvas.width / 2, canvas.height / 2 - 20);
        } else {
            ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);
        }
        ctx.font = "24px Arial";
        ctx.fillText("Pontuação: " + pontuacao, canvas.width / 2, canvas.height / 2 + 30);
        ctx.fillText("Pressione ESPAÇO ou R para jogar novamente", canvas.width / 2, canvas.height / 2 + 70);
    }
}

function loopJogo() {
    atualizar();
    desenhar();
    requestAnimationFrame(loopJogo);
}

// Inicia
loopJogo();