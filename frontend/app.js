// ==========================================
// 🔐 LOGIN
// ==========================================
const API_URL = 'https://projeto-av2-3cia.vercel.app';

function showLoginScreen() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('main-screen').style.display = 'none';
}

function showMainScreen() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('main-screen').style.display = 'block';
    window.scrollTo(0, 0);
    loadLinks(); // ✅ Carrega os links DO USUÁRIO atual
}

function checkLogin() {
    const userEmail = localStorage.getItem('userEmail');
    if (userEmail) {
        showMainScreen();
    } else {
        showLoginScreen();
    }
}

document.getElementById('login-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    if (email) {
        localStorage.setItem('userEmail', email);
        showMainScreen();
        document.getElementById('email').value = '';
    }
});

document.getElementById('logout-btn').addEventListener('click', function() {
    localStorage.removeItem('userEmail');
    links = []; // ✅ Limpa a lista ao sair
    showLoginScreen();
});

// ==========================================
// 🔗 GERENCIAR LINKS — SEPARADO POR USUÁRIO
// ==========================================
let links = [];
let editId = null;

// ✅ SALVA: usa o email para criar uma chave única por usuário
function salvarLinksLocal() {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) return;
    
    const chave = 'meusLinks_' + userEmail;
    localStorage.setItem(chave, JSON.stringify(links));
}

// ✅ CARREGA: carrega SOMENTE os links do email logado
function loadLinks() {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
        links = [];
        renderLinks();
        return;
    }
    
    const chave = 'meusLinks_' + userEmail;
    const saved = localStorage.getItem(chave);
    if (saved) {
        links = JSON.parse(saved);
    } else {
        links = []; // Email novo = lista vazia
    }
    renderLinks();
}

function renderLinks() {
    const container = document.getElementById('links-container');
    
    if (links.length === 0) {
        container.innerHTML = '<p class="empty-message">Nenhum link cadastrado ainda. Adicione o primeiro acima! ✨</p>';
        return;
    }
    
    container.innerHTML = '';
    links.forEach((link, index) => {
        container.innerHTML += `
            <div class="link-card">
                <h3>${link.titulo}</h3>
                <a href="${link.url}" target="_blank">${link.url}</a>
                <p>${link.descricao || ''}</p>
                <div class="btn-group">
                    <button class="btn-edit" onclick="editLink(${index})">✏️ Editar</button>
                    <button class="btn-delete" onclick="deleteLink(${index})">🗑️ Apagar</button>
                </div>
            </div>
        `;
    });
}

document.getElementById('link-form').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const titulo = document.getElementById('titulo').value;
    const url = document.getElementById('url').value;
    const descricao = document.getElementById('descricao').value;
    
    if (editId !== null) {
        links[editId] = { titulo, url, descricao };
        editId = null;
    } else {
        links.unshift({ titulo, url, descricao });
    }
    
    salvarLinksLocal(); // ✅ Salva no email correto!
    
    document.getElementById('titulo').value = '';
    document.getElementById('url').value = '';
    document.getElementById('descricao').value = '';
    
    renderLinks();
    
    // Tenta também salvar no banco
    salvarLinkNoBanco(titulo, url, descricao);
});

function editLink(index) {
    const link = links[index];
    document.getElementById('titulo').value = link.titulo;
    document.getElementById('url').value = link.url;
    document.getElementById('descricao').value = link.descricao || '';
    editId = index;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteLink(index) {
    if (confirm('Tem certeza que deseja apagar este link?')) {
        links.splice(index, 1);
        salvarLinksLocal(); // ✅ Atualiza a lista do usuário
        renderLinks();
    }
}

// ==========================================
// 📅 DATA E HORA
// ==========================================
function atualizarDataHora() {
    const agora = new Date();
    
    const opcoesData = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dataFormatada = agora.toLocaleDateString('pt-BR', opcoesData);
    
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');
    const horaFormatada = `${horas}:${minutos}:${segundos}`;
    
    const elementoData = document.getElementById('data-atual');
    const elementoHora = document.getElementById('hora-atual');
    
    if (elementoData) elementoData.textContent = dataFormatada;
    if (elementoHora) elementoHora.textContent = horaFormatada;
}

atualizarDataHora();
setInterval(atualizarDataHora, 1000);

// ==========================================
// 🎮 JOGO DA MEMÓRIA
// ==========================================
function iniciarJogo() {
  const emojis = ['🐱', '🐶', '🐰', '🦊', '🐻', '🐼', '🦁', '🐯'];
  const pares = [...emojis, ...emojis];
  pares.sort(() => Math.random() - 0.5);

  const tabuleiro = document.getElementById('game-board');
  tabuleiro.innerHTML = '';
  
  let primeiraCarta = null;
  let segundaCarta = null;
  let bloqueado = false;
  let paresEncontrados = 0;

  pares.forEach((emoji, indice) => {
    const carta = document.createElement('div');
    carta.classList.add('carta');
    carta.dataset.emoji = emoji;
    carta.innerHTML = '❓';
    
    carta.addEventListener('click', () => virarCarta(carta));
    tabuleiro.appendChild(carta);
  });

  function virarCarta(carta) {
    if (bloqueado || carta === primeiraCarta || carta.classList.contains('virada')) return;
    
    carta.innerHTML = carta.dataset.emoji;
    carta.classList.add('virada');

    if (!primeiraCarta) {
      primeiraCarta = carta;
      return;
    }

    segundaCarta = carta;
    bloqueado = true;

    verificarPar();
  }

  function verificarPar() {
    if (primeiraCarta.dataset.emoji === segundaCarta.dataset.emoji) {
      paresEncontrados++;
      resetarCartas();
      
      if (paresEncontrados === emojis.length) {
        document.getElementById('game-message').textContent = '🎉 Parabéns! Você encontrou todos os pares!';
      }
    } else {
      setTimeout(() => {
        primeiraCarta.innerHTML = '❓';
        segundaCarta.innerHTML = '❓';
        primeiraCarta.classList.remove('virada');
        segundaCarta.classList.remove('virada');
        resetarCartas();
      }, 1000);
    }
  }

  function resetarCartas() {
    [primeiraCarta, segundaCarta].forEach(c => c?.classList?.remove('virada'));
    primeiraCarta = null;
    segundaCarta = null;
    bloqueado = false;
  }

  document.getElementById('game-message').textContent = '🎯 Encontre os pares iguais!';
}

// ==========================================
// ☁️ SALVAR NO BANCO (Vercel/Supabase)
// ==========================================
async function salvarLinkNoBanco(titulo, url, descricao) {
  try {
    const resposta = await fetch(`${API_URL}/salvar-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, url, descricao })
    });
    const resultado = await resposta.json();
    
    if (resultado.sucesso) {
      console.log('✅ Salvo no banco também!');
    }
  } catch (erro) {
    console.log('⚠️ Apenas salvo localmente:', erro.message);
  }
}

// ==========================================
// 🚀 INICIALIZAÇÃO
// ==========================================
checkLogin();
iniciarJogo();