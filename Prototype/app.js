// Dados e configurações globais
let transacoes = [
    {id: 1, data: "2025-05-01", tipo: "Receita", categoria: "Renda", subcategoria: "Salário", valor: 5000, meio_pagamento: "Conta Corrente", descricao: "Salário mensal"},
    {id: 2, data: "2025-05-02", tipo: "Despesa", categoria: "Habitação", subcategoria: "Aluguel", valor: 1200, meio_pagamento: "Conta Corrente", descricao: "Aluguel mensal"},
    {id: 3, data: "2025-05-03", tipo: "Despesa", categoria: "Alimentação", subcategoria: "Supermercado", valor: 450, meio_pagamento: "Cartão Débito", descricao: "Compras mensais"},
    {id: 4, data: "2025-05-05", tipo: "Despesa", categoria: "Habitação", subcategoria: "Energia Elétrica", valor: 180, meio_pagamento: "Conta Corrente", descricao: "Conta de luz"},
    {id: 5, data: "2025-05-06", tipo: "Despesa", categoria: "Transporte", subcategoria: "Combustível", valor: 280, meio_pagamento: "Cartão Crédito", descricao: "Gasolina"},
    {id: 6, data: "2025-05-08", tipo: "Despesa", categoria: "Saúde", subcategoria: "Plano de Saúde", valor: 320, meio_pagamento: "Débito Automático", descricao: "Plano familiar"},
    {id: 7, data: "2025-05-10", tipo: "Despesa", categoria: "Lazer", subcategoria: "Cinema", valor: 45, meio_pagamento: "Cartão Crédito", descricao: "Cinema com família"},
    {id: 8, data: "2025-05-12", tipo: "Despesa", categoria: "Alimentação", subcategoria: "Delivery", valor: 65, meio_pagamento: "Cartão Crédito", descricao: "Pizza delivery"},
    {id: 9, data: "2025-05-15", tipo: "Despesa", categoria: "Vestuário", subcategoria: "Roupas", valor: 150, meio_pagamento: "Cartão Crédito", descricao: "Compras online"},
    {id: 10, data: "2025-05-18", tipo: "Despesa", categoria: "Alimentação", subcategoria: "Restaurantes", valor: 120, meio_pagamento: "Cartão Crédito", descricao: "Jantar especial"}
];

let configuracoes = {
    renda_mensal: 5000,
    alerta_50_30_20: true,
    limite_gastos: 4000
};

const categorias = {
    "Habitação": ["Aluguel", "Financiamento", "Condomínio", "IPTU", "Água", "Energia Elétrica", "Gás", "Internet", "TV/Streaming"],
    "Alimentação": ["Supermercado", "Hortifrúti", "Açougue", "Padaria", "Delivery", "Restaurantes", "Lanchonetes"],
    "Transporte": ["Combustível", "Transporte Público", "Uber/Taxi", "Manutenção Veicular", "Seguro Veicular", "IPVA", "Estacionamento"],
    "Saúde": ["Plano de Saúde", "Consultas Médicas", "Medicamentos", "Exames", "Academia", "Dentista"],
    "Educação": ["Mensalidade Escolar", "Cursos", "Livros", "Material Escolar", "Faculdade"],
    "Lazer": ["Cinema", "Shows", "Viagens", "Hobbies", "Jogos", "Esportes", "Bares"],
    "Vestuário": ["Roupas", "Calçados", "Acessórios", "Cosméticos"],
    "Renda": ["Salário", "Freelancer", "Investimentos", "Aluguéis", "Bônus"],
    "Outros": ["Presentes", "Doações", "Impostos", "Seguros", "Serviços Domésticos"]
};

// Classificação das categorias para metodologia 50-30-20
const classificacaoMetodologia = {
    essenciais: ["Habitação", "Alimentação", "Transporte", "Saúde"],
    desejos: ["Lazer", "Vestuário", "Outros"],
    poupanca: ["Renda"] // Será calculado como sobra
};

let editandoTransacao = null;
let paginaAtual = 1;
const itensPorPagina = 10;
let transacoesFiltradas = [...transacoes];

// Utilitários
function formatarMoeda(valor) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(valor);
}

function formatarData(data) {
    return new Date(data + 'T00:00:00').toLocaleDateString('pt-BR');
}

function obterProximoId() {
    return Math.max(...transacoes.map(t => t.id), 0) + 1;
}

function mostrarAlerta(mensagem, tipo = 'success') {
    const alertaExistente = document.querySelector('.alert');
    if (alertaExistente) {
        alertaExistente.remove();
    }

    const alerta = document.createElement('div');
    alerta.className = `alert alert--${tipo} fade-in`;
    alerta.textContent = mensagem;
    
    const container = document.querySelector('.container');
    container.insertBefore(alerta, container.firstChild);
    
    setTimeout(() => {
        alerta.remove();
    }, 3000);
}

// Navegação entre abas
function inicializarNavegacao() {
    const tabs = document.querySelectorAll('.nav-tab');
    const contents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.dataset.tab;
            
            // Atualizar tabs ativas
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Atualizar conteúdo ativo
            contents.forEach(content => {
                content.classList.remove('active');
                if (content.id === targetTab) {
                    content.classList.add('active');
                    
                    // Atualizar dados quando necessário
                    if (targetTab === 'dashboard') {
                        atualizarDashboard();
                    } else if (targetTab === 'relatorios') {
                        atualizarRelatorios();
                    }
                }
            });
        });
    });
}

// Dashboard
function atualizarDashboard() {
    calcularKPIs();
    atualizarMetodologia50_30_20();
    criarGraficoCategorias();
    criarGraficoEvolucao();
}

function calcularKPIs() {
    const receitas = transacoes
        .filter(t => t.tipo === 'Receita')
        .reduce((total, t) => total + t.valor, 0);
    
    const despesas = transacoes
        .filter(t => t.tipo === 'Despesa')
        .reduce((total, t) => total + t.valor, 0);
    
    const saldo = receitas - despesas;
    
    document.getElementById('total-receitas').textContent = formatarMoeda(receitas);
    document.getElementById('total-despesas').textContent = formatarMoeda(despesas);
    document.getElementById('saldo-atual').textContent = formatarMoeda(saldo);
    
    // Aplicar classes de cor ao saldo
    const saldoElement = document.getElementById('saldo-atual');
    saldoElement.className = 'kpi-value ' + (saldo >= 0 ? 'positive' : 'negative');
}

function atualizarMetodologia50_30_20() {
    const rendaMensal = configuracoes.renda_mensal;
    const despesas = transacoes.filter(t => t.tipo === 'Despesa');
    
    let gastosEssenciais = 0;
    let gastosDesejos = 0;
    
    despesas.forEach(transacao => {
        if (classificacaoMetodologia.essenciais.includes(transacao.categoria)) {
            gastosEssenciais += transacao.valor;
        } else if (classificacaoMetodologia.desejos.includes(transacao.categoria)) {
            gastosDesejos += transacao.valor;
        }
    });
    
    const totalDespesas = gastosEssenciais + gastosDesejos;
    const poupanca = rendaMensal - totalDespesas;
    
    const limiteEssenciais = rendaMensal * 0.5;
    const limiteDesejos = rendaMensal * 0.3;
    const limitePoupanca = rendaMensal * 0.2;
    
    // Atualizar valores
    document.getElementById('valor-essenciais').textContent = formatarMoeda(gastosEssenciais);
    document.getElementById('valor-desejos').textContent = formatarMoeda(gastosDesejos);
    document.getElementById('valor-poupanca').textContent = formatarMoeda(poupanca);
    
    // Atualizar barras de progresso
    const progressoEssenciais = Math.min((gastosEssenciais / limiteEssenciais) * 100, 100);
    const progressoDesejos = Math.min((gastosDesejos / limiteDesejos) * 100, 100);
    const progressoPoupanca = Math.max(Math.min((poupanca / limitePoupanca) * 100, 100), 0);
    
    document.getElementById('progress-essenciais').style.width = progressoEssenciais + '%';
    document.getElementById('progress-desejos').style.width = progressoDesejos + '%';
    document.getElementById('progress-poupanca').style.width = progressoPoupanca + '%';
    
    // Verificar alertas
    if (configuracoes.alerta_50_30_20) {
        if (gastosEssenciais > limiteEssenciais) {
            mostrarAlerta('Atenção: Gastos essenciais ultrapassaram 50% da renda!', 'warning');
        }
        if (gastosDesejos > limiteDesejos) {
            mostrarAlerta('Atenção: Gastos com desejos ultrapassaram 30% da renda!', 'warning');
        }
    }
}

function criarGraficoCategorias() {
    const ctx = document.getElementById('chart-categorias').getContext('2d');
    
    // Destruir gráfico existente se houver
    if (window.chartCategorias) {
        window.chartCategorias.destroy();
    }
    
    const despesasPorCategoria = {};
    transacoes
        .filter(t => t.tipo === 'Despesa')
        .forEach(t => {
            despesasPorCategoria[t.categoria] = (despesasPorCategoria[t.categoria] || 0) + t.valor;
        });
    
    const labels = Object.keys(despesasPorCategoria);
    const data = Object.values(despesasPorCategoria);
    const colors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454'];
    
    window.chartCategorias = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = formatarMoeda(context.parsed);
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function criarGraficoEvolucao() {
    const ctx = document.getElementById('chart-evolucao').getContext('2d');
    
    // Destruir gráfico existente se houver
    if (window.chartEvolucao) {
        window.chartEvolucao.destroy();
    }
    
    // Agrupar por mês
    const dadosPorMes = {};
    transacoes.forEach(t => {
        const mes = t.data.substring(0, 7); // YYYY-MM
        if (!dadosPorMes[mes]) {
            dadosPorMes[mes] = { receitas: 0, despesas: 0 };
        }
        dadosPorMes[mes][t.tipo.toLowerCase() + 's'] += t.valor;
    });
    
    const meses = Object.keys(dadosPorMes).sort();
    const receitas = meses.map(mes => dadosPorMes[mes].receitas);
    const despesas = meses.map(mes => dadosPorMes[mes].despesas);
    const saldos = meses.map(mes => dadosPorMes[mes].receitas - dadosPorMes[mes].despesas);
    
    window.chartEvolucao = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: meses.map(mes => {
                const [ano, mesNum] = mes.split('-');
                return new Date(ano, mesNum - 1).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
            }),
            datasets: [{
                label: 'Receitas',
                data: receitas,
                backgroundColor: '#22c55e',
                borderRadius: 4
            }, {
                label: 'Despesas',
                data: despesas,
                backgroundColor: '#ef4444',
                borderRadius: 4
            }, {
                label: 'Saldo',
                data: saldos,
                type: 'line',
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatarMoeda(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatarMoeda(context.parsed.y)}`;
                        }
                    }
                }
            }
        }
    });
}

// Formulário de transações
function inicializarFormulario() {
    popularCategorias();
    configurarEventosFormulario();
    
    // Definir data padrão como hoje
    document.getElementById('input-data').valueAsDate = new Date();
}

function popularCategorias() {
    const selectCategoria = document.getElementById('input-categoria');
    const selectFiltroCategoria = document.getElementById('filtro-categoria');
    
    // Limpar opções existentes
    selectCategoria.innerHTML = '<option value="">Selecione</option>';
    selectFiltroCategoria.innerHTML = '<option value="">Todas</option>';
    
    Object.keys(categorias).forEach(categoria => {
        const option1 = new Option(categoria, categoria);
        const option2 = new Option(categoria, categoria);
        selectCategoria.add(option1);
        selectFiltroCategoria.add(option2);
    });
}

function configurarEventosFormulario() {
    const btnNovaTransacao = document.getElementById('btn-nova-transacao');
    const formCard = document.getElementById('form-card');
    const btnCancelar = document.getElementById('btn-cancelar');
    const formTransacao = document.getElementById('form-transacao');
    const inputCategoria = document.getElementById('input-categoria');
    const inputTipo = document.getElementById('input-tipo');
    
    btnNovaTransacao.addEventListener('click', () => {
        editandoTransacao = null;
        document.getElementById('form-title').textContent = 'Nova Transação';
        formTransacao.reset();
        document.getElementById('input-data').valueAsDate = new Date();
        formCard.style.display = 'block';
        formCard.scrollIntoView({ behavior: 'smooth' });
    });
    
    btnCancelar.addEventListener('click', () => {
        formCard.style.display = 'none';
        editandoTransacao = null;
    });
    
    inputCategoria.addEventListener('change', (e) => {
        const subcategoriaSelect = document.getElementById('input-subcategoria');
        subcategoriaSelect.innerHTML = '<option value="">Selecione</option>';
        
        if (e.target.value && categorias[e.target.value]) {
            categorias[e.target.value].forEach(subcategoria => {
                subcategoriaSelect.add(new Option(subcategoria, subcategoria));
            });
        }
    });
    
    inputTipo.addEventListener('change', (e) => {
        const categoriaSelect = document.getElementById('input-categoria');
        categoriaSelect.innerHTML = '<option value="">Selecione</option>';
        
        if (e.target.value === 'Receita') {
            categoriaSelect.add(new Option('Renda', 'Renda'));
        } else {
            Object.keys(categorias).forEach(categoria => {
                if (categoria !== 'Renda') {
                    categoriaSelect.add(new Option(categoria, categoria));
                }
            });
        }
        
        // Limpar subcategoria
        document.getElementById('input-subcategoria').innerHTML = '<option value="">Selecione</option>';
    });
    
    formTransacao.addEventListener('submit', (e) => {
        e.preventDefault();
        salvarTransacao();
    });
}

function salvarTransacao() {
    const formData = new FormData(document.getElementById('form-transacao'));
    const transacao = {
        id: editandoTransacao ? editandoTransacao.id : obterProximoId(),
        data: document.getElementById('input-data').value,
        tipo: document.getElementById('input-tipo').value,
        categoria: document.getElementById('input-categoria').value,
        subcategoria: document.getElementById('input-subcategoria').value,
        valor: parseFloat(document.getElementById('input-valor').value),
        meio_pagamento: document.getElementById('input-meio-pagamento').value,
        descricao: document.getElementById('input-descricao').value
    };
    
    if (editandoTransacao) {
        const index = transacoes.findIndex(t => t.id === editandoTransacao.id);
        transacoes[index] = transacao;
        mostrarAlerta('Transação atualizada com sucesso!');
    } else {
        transacoes.push(transacao);
        mostrarAlerta('Transação adicionada com sucesso!');
    }
    
    document.getElementById('form-card').style.display = 'none';
    editandoTransacao = null;
    aplicarFiltros();
    atualizarDashboard();
}

function editarTransacao(id) {
    editandoTransacao = transacoes.find(t => t.id === id);
    if (!editandoTransacao) return;
    
    document.getElementById('form-title').textContent = 'Editar Transação';
    document.getElementById('input-data').value = editandoTransacao.data;
    document.getElementById('input-tipo').value = editandoTransacao.tipo;
    
    // Trigger change event para popular categorias corretas
    document.getElementById('input-tipo').dispatchEvent(new Event('change'));
    
    setTimeout(() => {
        document.getElementById('input-categoria').value = editandoTransacao.categoria;
        document.getElementById('input-categoria').dispatchEvent(new Event('change'));
        
        setTimeout(() => {
            document.getElementById('input-subcategoria').value = editandoTransacao.subcategoria;
        }, 50);
    }, 50);
    
    document.getElementById('input-valor').value = editandoTransacao.valor;
    document.getElementById('input-meio-pagamento').value = editandoTransacao.meio_pagamento;
    document.getElementById('input-descricao').value = editandoTransacao.descricao;
    
    document.getElementById('form-card').style.display = 'block';
    document.getElementById('form-card').scrollIntoView({ behavior: 'smooth' });
}

function excluirTransacao(id) {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
        transacoes = transacoes.filter(t => t.id !== id);
        mostrarAlerta('Transação excluída com sucesso!');
        aplicarFiltros();
        atualizarDashboard();
    }
}

// Filtros e listagem
function inicializarFiltros() {
    const filtros = ['filtro-periodo', 'filtro-tipo', 'filtro-categoria'];
    filtros.forEach(filtroId => {
        document.getElementById(filtroId).addEventListener('change', aplicarFiltros);
    });
    
    aplicarFiltros();
}

function aplicarFiltros() {
    const periodo = document.getElementById('filtro-periodo').value;
    const tipo = document.getElementById('filtro-tipo').value;
    const categoria = document.getElementById('filtro-categoria').value;
    
    transacoesFiltradas = transacoes.filter(transacao => {
        // Filtro por período
        if (periodo !== 'todos') {
            const dataTransacao = new Date(transacao.data + 'T00:00:00');
            const hoje = new Date();
            
            switch (periodo) {
                case 'mes-atual':
                    if (dataTransacao.getMonth() !== hoje.getMonth() || 
                        dataTransacao.getFullYear() !== hoje.getFullYear()) {
                        return false;
                    }
                    break;
                case '30-dias':
                    const dias30 = new Date();
                    dias30.setDate(dias30.getDate() - 30);
                    if (dataTransacao < dias30) return false;
                    break;
                case '90-dias':
                    const dias90 = new Date();
                    dias90.setDate(dias90.getDate() - 90);
                    if (dataTransacao < dias90) return false;
                    break;
            }
        }
        
        // Filtro por tipo
        if (tipo && transacao.tipo !== tipo) {
            return false;
        }
        
        // Filtro por categoria
        if (categoria && transacao.categoria !== categoria) {
            return false;
        }
        
        return true;
    });
    
    paginaAtual = 1;
    atualizarListaTransacoes();
}

function atualizarListaTransacoes() {
    const tbody = document.getElementById('tabela-transacoes');
    const inicio = (paginaAtual - 1) * itensPorPagina;
    const fim = inicio + itensPorPagina;
    const transacoesPagina = transacoesFiltradas
        .sort((a, b) => new Date(b.data) - new Date(a.data))
        .slice(inicio, fim);
    
    tbody.innerHTML = '';
    
    transacoesPagina.forEach(transacao => {
        const row = tbody.insertRow();
        row.className = 'fade-in';
        
        row.innerHTML = `
            <td>${formatarData(transacao.data)}</td>
            <td><span class="status status--${transacao.tipo === 'Receita' ? 'success' : 'error'}">${transacao.tipo}</span></td>
            <td>${transacao.categoria}</td>
            <td>${transacao.descricao}</td>
            <td class="${transacao.tipo === 'Receita' ? 'valor-receita' : 'valor-despesa'}">${formatarMoeda(transacao.valor)}</td>
            <td>
                <button class="btn-acao btn-editar" onclick="editarTransacao(${transacao.id})">Editar</button>
                <button class="btn-acao btn-excluir" onclick="excluirTransacao(${transacao.id})">Excluir</button>
            </td>
        `;
    });
    
    atualizarPaginacao();
}

function atualizarPaginacao() {
    const totalPaginas = Math.ceil(transacoesFiltradas.length / itensPorPagina);
    const paginationContainer = document.getElementById('pagination');
    
    paginationContainer.innerHTML = '';
    
    if (totalPaginas <= 1) return;
    
    // Botão anterior
    const btnAnterior = document.createElement('button');
    btnAnterior.textContent = 'Anterior';
    btnAnterior.disabled = paginaAtual === 1;
    btnAnterior.addEventListener('click', () => {
        if (paginaAtual > 1) {
            paginaAtual--;
            atualizarListaTransacoes();
        }
    });
    paginationContainer.appendChild(btnAnterior);
    
    // Números das páginas
    for (let i = 1; i <= totalPaginas; i++) {
        const btnPagina = document.createElement('button');
        btnPagina.textContent = i;
        btnPagina.className = i === paginaAtual ? 'active' : '';
        btnPagina.addEventListener('click', () => {
            paginaAtual = i;
            atualizarListaTransacoes();
        });
        paginationContainer.appendChild(btnPagina);
    }
    
    // Botão próximo
    const btnProximo = document.createElement('button');
    btnProximo.textContent = 'Próximo';
    btnProximo.disabled = paginaAtual === totalPaginas;
    btnProximo.addEventListener('click', () => {
        if (paginaAtual < totalPaginas) {
            paginaAtual++;
            atualizarListaTransacoes();
        }
    });
    paginationContainer.appendChild(btnProximo);
}

// Relatórios
function atualizarRelatorios() {
    atualizarTopGastos();
    atualizarTopReceitas();
    atualizarPercentualCategorias();
    criarGraficoComparativo();
}

function atualizarTopGastos() {
    const despesas = transacoes
        .filter(t => t.tipo === 'Despesa')
        .sort((a, b) => b.valor - a.valor)
        .slice(0, 5);
    
    const container = document.getElementById('top-gastos');
    container.innerHTML = '';
    
    despesas.forEach((transacao, index) => {
        const item = document.createElement('div');
        item.className = 'top-item fade-in';
        item.innerHTML = `
            <div class="top-item-info">
                <div class="top-item-categoria">${index + 1}. ${transacao.categoria}</div>
                <div class="top-item-descricao">${transacao.descricao}</div>
            </div>
            <div class="top-item-valor negative">${formatarMoeda(transacao.valor)}</div>
        `;
        container.appendChild(item);
    });
}

function atualizarTopReceitas() {
    const receitas = transacoes
        .filter(t => t.tipo === 'Receita')
        .sort((a, b) => b.valor - a.valor)
        .slice(0, 5);
    
    const container = document.getElementById('top-receitas');
    container.innerHTML = '';
    
    receitas.forEach((transacao, index) => {
        const item = document.createElement('div');
        item.className = 'top-item fade-in';
        item.innerHTML = `
            <div class="top-item-info">
                <div class="top-item-categoria">${index + 1}. ${transacao.categoria}</div>
                <div class="top-item-descricao">${transacao.descricao}</div>
            </div>
            <div class="top-item-valor positive">${formatarMoeda(transacao.valor)}</div>
        `;
        container.appendChild(item);
    });
}

function atualizarPercentualCategorias() {
    const totalDespesas = transacoes
        .filter(t => t.tipo === 'Despesa')
        .reduce((total, t) => total + t.valor, 0);
    
    const despesasPorCategoria = {};
    transacoes
        .filter(t => t.tipo === 'Despesa')
        .forEach(t => {
            despesasPorCategoria[t.categoria] = (despesasPorCategoria[t.categoria] || 0) + t.valor;
        });
    
    const container = document.getElementById('percentual-categorias');
    container.innerHTML = '';
    
    Object.entries(despesasPorCategoria)
        .sort(([,a], [,b]) => b - a)
        .forEach(([categoria, valor]) => {
            const percentual = ((valor / totalDespesas) * 100).toFixed(1);
            
            const item = document.createElement('div');
            item.className = 'percentual-item fade-in';
            item.innerHTML = `
                <span>${categoria}</span>
                <div class="percentual-bar">
                    <div class="percentual-fill" style="width: ${percentual}%"></div>
                </div>
                <span>${percentual}%</span>
            `;
            container.appendChild(item);
        });
}

function criarGraficoComparativo() {
    const ctx = document.getElementById('chart-comparativo').getContext('2d');
    
    if (window.chartComparativo) {
        window.chartComparativo.destroy();
    }
    
    // Dados para os últimos 6 meses
    const dadosMensais = {};
    const hoje = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const mes = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
        const chave = mes.toISOString().substring(0, 7);
        dadosMensais[chave] = { receitas: 0, despesas: 0 };
    }
    
    transacoes.forEach(t => {
        const mes = t.data.substring(0, 7);
        if (dadosMensais[mes]) {
            dadosMensais[mes][t.tipo.toLowerCase() + 's'] += t.valor;
        }
    });
    
    const labels = Object.keys(dadosMensais).map(mes => {
        const [ano, mesNum] = mes.split('-');
        return new Date(ano, mesNum - 1).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
    });
    
    const receitas = Object.values(dadosMensais).map(d => d.receitas);
    const despesas = Object.values(dadosMensais).map(d => d.despesas);
    
    window.chartComparativo = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Receitas',
                data: receitas,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Despesas',
                data: despesas,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatarMoeda(value);
                        }
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatarMoeda(context.parsed.y)}`;
                        }
                    }
                }
            }
        }
    });
}

// Configurações
function inicializarConfiguracoes() {
    document.getElementById('config-renda').value = configuracoes.renda_mensal;
    document.getElementById('alerta-50-30-20').checked = configuracoes.alerta_50_30_20;
    document.getElementById('limite-gastos').value = configuracoes.limite_gastos;
    
    document.getElementById('btn-salvar-renda').addEventListener('click', () => {
        configuracoes.renda_mensal = parseFloat(document.getElementById('config-renda').value);
        mostrarAlerta('Renda mensal atualizada com sucesso!');
        atualizarDashboard();
    });
    
    document.getElementById('btn-salvar-alertas').addEventListener('click', () => {
        configuracoes.alerta_50_30_20 = document.getElementById('alerta-50-30-20').checked;
        configuracoes.limite_gastos = parseFloat(document.getElementById('limite-gastos').value);
        mostrarAlerta('Configurações de alertas salvas com sucesso!');
    });
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    inicializarNavegacao();
    inicializarFormulario();
    inicializarFiltros();
    inicializarConfiguracoes();
    atualizarDashboard();
    
    // Expor funções globalmente para os event handlers inline
    window.editarTransacao = editarTransacao;
    window.excluirTransacao = excluirTransacao;
});