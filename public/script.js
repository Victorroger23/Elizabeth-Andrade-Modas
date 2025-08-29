// Configuração dos tiers
const TIERS = [
  { rotulo: "Comum", valor: 5, chance: 50, expiraHoras: 24 },
  { rotulo: "Raro", valor: 10, chance: 25, expiraHoras: 24 },
  { rotulo: "Épico", valor: 15, chance: 15, expiraHoras: 12 },
  { rotulo: "Lendário", valor: 20, chance: 10, expiraHoras: 12 },
];

const STORAGE_KEY = "resultado-desconto-v2";

let resultadoDiv, raridadeDiv, contadorDiv, botaoSortear, confeteContainer;
let segRest = 0;
let timerId = null;

// Espera o DOM carregar
window.addEventListener("DOMContentLoaded", () => {
  resultadoDiv = document.getElementById("resultado");
  raridadeDiv = document.getElementById("raridade");
  contadorDiv = document.getElementById("contador");
  botaoSortear = document.getElementById("sortear");
  confeteContainer = document.getElementById("confete-container");

  botaoSortear.addEventListener("click", handleSortear);

  // Carregar desconto existente se não expirou
  const salvo = localStorage.getItem(STORAGE_KEY);
  if (salvo) {
    try {
      const obj = JSON.parse(salvo);
      const rest = segundosRestantes(obj.criadoEm, obj.expiraHoras);
      if (rest > 0) {
        mostrarResultado(obj);
        atualizarContador(obj);
        timerId = setInterval(() => atualizarContador(obj), 1000);
      }
    } catch {}
  }
});

// Função para escolher baseado em chance
function weightedPick(items) {
  const total = items.reduce((s, it) => s + it.chance, 0);
  const r = Math.random() * total;
  let acc = 0;
  for (const it of items) {
    acc += it.chance;
    if (r < acc) return it;
  }
  return items[0];
}

// Formatar tempo
function formatarSegundos(total) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

// Calcular segundos restantes
function segundosRestantes(criadoEmISO, expiraHoras) {
  const criado = new Date(criadoEmISO).getTime();
  const expiraEm = criado + expiraHoras * 60 * 60 * 1000;
  return Math.max(0, Math.floor((expiraEm - Date.now()) / 1000));
}

// Atualizar contador
function atualizarContador(registro) {
  segRest = segundosRestantes(registro.criadoEm, registro.expiraHoras);
  if (segRest <= 0) {
    contadorDiv.textContent = "Cupom expirado!";
    clearInterval(timerId);
    return;
  }
  contadorDiv.textContent = `Expira em: ${formatarSegundos(segRest)}`;
}

// Mostrar resultado
function mostrarResultado(registro) {
  resultadoDiv.textContent = `Você ganhou ${registro.valor}% de desconto!`;
  raridadeDiv.textContent = `Raridade: ${registro.rotulo}`;
  dispararConfete();
}

// Sortear desconto
function handleSortear() {
  const premio = weightedPick(TIERS);
  const agora = new Date();
  const registro = {
    ...premio,
    criadoEm: agora.toISOString(),
    timestamp: agora.toLocaleString("pt-BR"),
  };

  // Salvar no localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registro));

  mostrarResultado(registro);

  // Iniciar contador
  clearInterval(timerId);
  atualizarContador(registro);
  timerId = setInterval(() => atualizarContador(registro), 1000);
}

// Função simples de confete
function dispararConfete() {
  for (let i = 0; i < 30; i++) {
    const confete = document.createElement("div");
    confete.textContent = "🎉";
    confete.className = "confete";
    confete.style.left = Math.random() * 100 + "%";
    confete.style.fontSize = Math.random() * 24 + 16 + "px";
    confeteContainer.appendChild(confete);
    setTimeout(() => confete.remove(), 2000);
  }
}
