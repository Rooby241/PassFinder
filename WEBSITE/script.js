const SUPABASE_URL = 'COLE_AQUI_A_URL';
const SUPABASE_ANON_KEY = 'COLE_AQUI_A_CHAVE_PUBLICA';
const MEU_EMAIL = 'josephroobenseliezerrooby@gmail.com';

const configurado = !SUPABASE_URL.startsWith('COLE') && !SUPABASE_ANON_KEY.startsWith('COLE');
const db = configurado ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const form = document.getElementById('form-contato');
const status = document.getElementById('form-status');

function mostrar(msg, tipo) {
    status.textContent = msg;
    status.className = tipo;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(form));

    if (!db) {
        const corpo = encodeURIComponent(`${dados.mensagem}\n\n${dados.nome} (${dados.email})`);
        window.location.href = `mailto:${MEU_EMAIL}?subject=Contato pelo site&body=${corpo}`;
        return;
    }

    const botao = form.querySelector('button');
    botao.disabled = true;
    mostrar('Enviando...', '');

    const { error } = await db.from('mensagens').insert({
        nome: dados.nome,
        email: dados.email,
        mensagem: dados.mensagem
    });

    botao.disabled = false;

    if (error) {
        mostrar('Não foi possível enviar. Tente novamente ou use o WhatsApp.', 'erro');
    } else {
        mostrar('Mensagem enviada! Responderei em breve.', 'ok');
        form.reset();
    }
});

function el(tag, props = {}, filhos = []) {
    const n = document.createElement(tag);
    Object.assign(n, props);
    filhos.forEach((f) => n.append(f));
    return n;
}

async function carregarProjetos() {
    const grid = document.getElementById('projetos-grid');
    if (!grid || !db) return;

    const { data, error } = await db
        .from('projetos')
        .select('*')
        .order('criado_em', { ascending: false });

    if (error || !data || !data.length) return;

    grid.replaceChildren(...data.map((p) => {
        const thumb = el('div', {
            className: 'thumb',
            textContent: p.imagem_url ? '' : p.titulo
        });
        if (p.imagem_url) {
            thumb.style.backgroundImage = `url("${p.imagem_url}")`;
        }

        const tags = el(
            'ul',
            { className: 'tags small' },
            (p.tecnologias || '')
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
                .map((t) => el('li', { textContent: t }))
        );

        const links = el('div', { className: 'project-links' });
        if (p.link_demo) {
            links.append(el('a', {
                href: p.link_demo,
                target: '_blank',
                rel: 'noopener',
                textContent: 'Ver demo'
            }));
        }
        if (p.link_codigo) {
            links.append(el('a', {
                href: p.link_codigo,
                target: '_blank',
                rel: 'noopener',
                textContent: 'Código'
            }));
        }

        return el('article', { className: 'project-card' }, [
            thumb,
            el('div', { className: 'project-body' }, [
                el('h3', { textContent: p.titulo }),
                el('p', { textContent: p.descricao || '' }),
                tags,
                links
            ])
        ]);
    }));
}

if (db) {
    carregarProjetos();
}