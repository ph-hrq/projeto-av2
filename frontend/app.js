// ==========================================
// 🔐 LOGIN
// ==========================================
const API_URL = "https://projeto-av2-3cia.vercel.app";

function showLoginScreen() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('main-screen').style.display = 'none';
}

function showMainScreen() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('main-screen').style.display = 'block';
    window.scrollTo(0, 0);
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
    showLoginScreen();
});

// ==========================================
// 🔗 GERENCIAR LINKS
// ==========================================

let links = [];
let editId = null;

function loadLinks() {
    const saved = localStorage.getItem('meusLinks');
    if (saved) {
        links = JSON.parse(saved);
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
                <p>${link.descricao}</p>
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
    
    localStorage.setItem('meusLinks', JSON.stringify(links));
    
    document.getElementById('titulo').value = '';
    document.getElementById('url').value = '';
    document.getElementById('descricao').value = '';
    
    renderLinks();
});

function editLink(index) {
    const link = links[index];
    document.getElementById('titulo').value = link.titulo;
    document.getElementById('url').value = link.url;
    document.getElementById('descricao').value = link.descricao;
    editId = index;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteLink(index) {
    if (confirm('Tem certeza que deseja apagar este link?')) {
        links.splice(index, 1);
        localStorage.setItem('meusLinks', JSON.stringify(links));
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
// ✅ Salvar link
app.post('/salvar-link', async (req, res) => {
  try {
    const { titulo, url } = req.body;
    const { data, error } = await supabase
      .from('links')
      .insert([{ titulo, url }])
      .select();
    
    if (error) throw error;
    res.json({ sucesso: true, dados: data });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ✅ Buscar todos os links salvos
app.get('/links-salvos', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('links')
      .select('*')
      .order('id', { ascending: false });
    
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});
const API_URL = "https://projeto-av2-3cia.vercel.app";

// ✅ Salvar link
async function salvarLink(titulo, url) {
  try {
    const resposta = await fetch(`${API_URL}/salvar-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, url })
    });
    const resultado = await resposta.json();
    
    if (resultado.sucesso) {
      alert("✅ Link salvo com sucesso!");
      await carregarLinks();
    }
  } catch (erro) {
    alert("❌ Erro ao salvar: " + erro.message);
  }
}

// ✅ Carregar e MOSTRAR os links na tela
async function carregarLinks() {
  try {
    const resposta = await fetch(`${API_URL}/links-salvos`);
    const links = await resposta.json();
    
    const lista = document.querySelector('.empty-message');
    
    if (links.length === 0) {
      lista.innerHTML = 'Nenhum link cadastrado ainda. Adicione o primeiro acima!';
      return;
    }
    
    lista.innerHTML = '';
    links.forEach(link => {
      lista.innerHTML += `
        <div class="item-link">
          <strong>${link.titulo}</strong>
          <a href="${link.url}" target="_blank">${link.url}</a>
        </div>
      `;
    });
    
  } catch (erro) {
    console.log("Erro ao carregar:", erro);
  }
}

// ✅ Conectar o botão Salvar
const botaoSalvar = document.querySelector('button[type="submit"]');
botaoSalvar.addEventListener('click', async function(e) {
  e.preventDefault();
  const descricao = document.querySelector('textarea[name="descricao"]').value;
  const url = document.querySelector('input[name="url"]').value;
  await salvarLink(descricao, url);
  
  // Limpa os campos depois de salvar
  document.querySelector('textarea[name="descricao"]').value = '';
  document.querySelector('input[name="url"]').value = '';
});

// ✅ Carrega os links quando a página abre
carregarLinks();
