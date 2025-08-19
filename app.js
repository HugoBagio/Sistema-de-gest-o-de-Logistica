// Sistema de Gestão de Logística
let db = null;
let currentModal = null;

// Inicialização do sistema
document.addEventListener('DOMContentLoaded', async function() {
    await initDatabase();
    updateClock();
    setInterval(updateClock, 1000);
    updateDashboard();
});

// Relógio digital
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('pt-BR', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    const dateString = now.toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('clock').innerHTML = `
        <i class="fas fa-clock"></i> ${timeString}<br>
        <small>${dateString}</small>
    `;
}

// Inicialização do banco de dados SQLite
async function initDatabase() {
    try {
        // Verificar se sql.js já está carregado
        if (typeof initSqlJs === 'undefined') {
            // Se não estiver carregado, carregar manualmente
            await loadSqlJs();
        }
        
        const SQL = await initSqlJs({
            locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
        });
        
        // Criar banco de dados em memória
        db = new SQL.Database();
        
        // Criar tabelas
        createTables();
        
        // Inserir dados de exemplo
        insertSampleData();
        
        console.log('Banco de dados inicializado com sucesso!');
    } catch (error) {
        console.error('Erro ao inicializar banco de dados:', error);
        // Fallback para localStorage se SQLite falhar
        console.log('Usando localStorage como fallback...');
        initLocalStorage();
    }
}

// Carregar sql.js dinamicamente se necessário
function loadSqlJs() {
    return new Promise((resolve, reject) => {
        if (typeof initSqlJs !== 'undefined') {
            resolve();
            return;
        }
        
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js';
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
    });
}

// Fallback para localStorage
function initLocalStorage() {
    // Verificar se já existe dados no localStorage
    if (!localStorage.getItem('logistica_fleet')) {
        // Inicializar dados de exemplo no localStorage
        localStorage.setItem('logistica_fleet', JSON.stringify([
            { id: 1, plate: 'ABC-1234', model: 'Sprinter', brand: 'Mercedes-Benz', year: 2020, capacity: 1000, status: 'active' },
            { id: 2, plate: 'DEF-5678', model: 'Ducato', brand: 'Fiat', year: 2019, capacity: 1200, status: 'active' },
            { id: 3, plate: 'GHI-9012', model: 'Transit', brand: 'Ford', year: 2021, capacity: 1500, status: 'active' }
        ]));
        
        localStorage.setItem('logistica_drivers', JSON.stringify([
            { id: 1, name: 'João Silva', cpf: '123.456.789-00', license_number: '12345678901', license_category: 'E', phone: '(11) 99999-9999', email: 'joao@email.com', status: 'active' },
            { id: 2, name: 'Maria Santos', cpf: '987.654.321-00', license_number: '98765432109', license_category: 'E', phone: '(11) 88888-8888', email: 'maria@email.com', status: 'active' },
            { id: 3, name: 'Pedro Costa', cpf: '456.789.123-00', license_number: '45678912345', license_category: 'E', phone: '(11) 77777-7777', email: 'pedro@email.com', status: 'active' }
        ]));
        
        localStorage.setItem('logistica_maintenance', JSON.stringify([
            { id: 1, fleet_id: 1, description: 'Troca de óleo e filtros', cost: 150.00, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'preventiva', status: 'completed' },
            { id: 2, fleet_id: 2, description: 'Reparo no sistema de freios', cost: 300.00, date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'corretiva', status: 'completed' },
            { id: 3, fleet_id: 3, description: 'Alinhamento e balanceamento', cost: 120.00, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], type: 'preventiva', status: 'completed' }
        ]));
        
        localStorage.setItem('logistica_fuel', JSON.stringify([
            { id: 1, fleet_id: 1, driver_id: 1, liters: 50.0, cost_per_liter: 5.50, total_cost: 275.00, date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], fuel_type: 'diesel' },
            { id: 2, fleet_id: 2, driver_id: 2, liters: 45.0, cost_per_liter: 5.50, total_cost: 247.50, date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], fuel_type: 'diesel' },
            { id: 3, fleet_id: 3, driver_id: 3, liters: 60.0, cost_per_liter: 5.50, total_cost: 330.00, date: new Date().toISOString().split('T')[0], fuel_type: 'diesel' }
        ]));
        
        localStorage.setItem('logistica_entries', JSON.stringify([
            { id: 1, fleet_id: 1, driver_id: 1, type: 'saida', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), notes: 'Entrega na zona sul' },
            { id: 2, fleet_id: 1, driver_id: 1, type: 'entrada', date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000).toISOString(), notes: 'Retorno da entrega' },
            { id: 3, fleet_id: 2, driver_id: 2, type: 'saida', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), notes: 'Coleta no centro' },
            { id: 4, fleet_id: 2, driver_id: 2, type: 'entrada', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 10 * 60 * 60 * 1000).toISOString(), notes: 'Retorno da coleta' }
        ]));
    }
    
    // Marcar que estamos usando localStorage
    db = { type: 'localStorage' };
}

// Criar tabelas do banco de dados
function createTables() {
    // Tabela de frota
    db.run(`
        CREATE TABLE IF NOT EXISTS fleet (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            plate TEXT UNIQUE NOT NULL,
            model TEXT NOT NULL,
            brand TEXT NOT NULL,
            year INTEGER NOT NULL,
            capacity REAL,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabela de motoristas
    db.run(`
        CREATE TABLE IF NOT EXISTS drivers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            cpf TEXT UNIQUE NOT NULL,
            license_number TEXT NOT NULL,
            license_category TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            status TEXT DEFAULT 'active',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // Tabela de manutenções
    db.run(`
        CREATE TABLE IF NOT EXISTS maintenance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fleet_id INTEGER NOT NULL,
            description TEXT NOT NULL,
            cost REAL NOT NULL,
            date DATE NOT NULL,
            type TEXT NOT NULL,
            status TEXT DEFAULT 'completed',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (fleet_id) REFERENCES fleet (id)
        )
    `);

    // Tabela de abastecimentos
    db.run(`
        CREATE TABLE IF NOT EXISTS fuel (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fleet_id INTEGER NOT NULL,
            driver_id INTEGER NOT NULL,
            liters REAL NOT NULL,
            cost_per_liter REAL NOT NULL,
            total_cost REAL NOT NULL,
            date DATE NOT NULL,
            fuel_type TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (fleet_id) REFERENCES fleet (id),
            FOREIGN KEY (driver_id) REFERENCES drivers (id)
        )
    `);

    // Tabela de entrada/saída
    db.run(`
        CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            fleet_id INTEGER NOT NULL,
            driver_id INTEGER NOT NULL,
            type TEXT NOT NULL,
            date DATETIME NOT NULL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (fleet_id) REFERENCES fleet (id),
            FOREIGN KEY (driver_id) REFERENCES drivers (id)
        )
    `);
}

// Inserir dados de exemplo
function insertSampleData() {
    // Verificar se já existem dados
    const fleetCount = db.exec("SELECT COUNT(*) as count FROM fleet")[0];
    if (fleetCount.values[0][0] > 0) return;

    // Inserir frota de exemplo
    db.run(`
        INSERT INTO fleet (plate, model, brand, year, capacity) VALUES 
        ('ABC-1234', 'Sprinter', 'Mercedes-Benz', 2020, 1000),
        ('DEF-5678', 'Ducato', 'Fiat', 2019, 1200),
        ('GHI-9012', 'Transit', 'Ford', 2021, 1500)
    `);

    // Inserir motoristas de exemplo
    db.run(`
        INSERT INTO drivers (name, cpf, license_number, license_category, phone, email) VALUES 
        ('João Silva', '123.456.789-00', '12345678901', 'E', '(11) 99999-9999', 'joao@email.com'),
        ('Maria Santos', '987.654.321-00', '98765432109', 'E', '(11) 88888-8888', 'maria@email.com'),
        ('Pedro Costa', '456.789.123-00', '45678912345', 'E', '(11) 77777-7777', 'pedro@email.com')
    `);

    // Inserir manutenções de exemplo
    db.run(`
        INSERT INTO maintenance (fleet_id, description, cost, date, type) VALUES 
        (1, 'Troca de óleo e filtros', 150.00, date('now', '-7 days'), 'preventiva'),
        (2, 'Reparo no sistema de freios', 300.00, date('now', '-3 days'), 'corretiva'),
        (3, 'Alinhamento e balanceamento', 120.00, date('now', '-1 days'), 'preventiva')
    `);

    // Inserir abastecimentos de exemplo
    db.run(`
        INSERT INTO fuel (fleet_id, driver_id, liters, cost_per_liter, total_cost, date, fuel_type) VALUES 
        (1, 1, 50.0, 5.50, 275.00, date('now', '-2 days'), 'diesel'),
        (2, 2, 45.0, 5.50, 247.50, date('now', '-1 days'), 'diesel'),
        (3, 3, 60.0, 5.50, 330.00, date('now'), 'diesel')
    `);

    // Inserir entradas/saídas de exemplo
    db.run(`
        INSERT INTO entries (fleet_id, driver_id, type, date, notes) VALUES 
        (1, 1, 'saida', datetime('now', '-2 days', '08:00:00'), 'Entrega na zona sul'),
        (1, 1, 'entrada', datetime('now', '-2 days', '18:00:00'), 'Retorno da entrega'),
        (2, 2, 'saida', datetime('now', '-1 days', '07:30:00'), 'Coleta no centro'),
        (2, 2, 'entrada', datetime('now', '-1 days', '17:30:00'), 'Retorno da coleta')
    `);
}

// Atualizar dashboard
function updateDashboard() {
    try {
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
            const maintenance = JSON.parse(localStorage.getItem('logistica_maintenance') || '[]');
            const fuel = JSON.parse(localStorage.getItem('logistica_fuel') || '[]');
            
            // Total de frota ativa
            const activeFleet = fleet.filter(v => v.status === 'active').length;
            document.getElementById('totalFleet').textContent = activeFleet;
            
            // Total de motoristas ativos
            const activeDrivers = drivers.filter(d => d.status === 'active').length;
            document.getElementById('totalDrivers').textContent = activeDrivers;
            
            // Manutenções do mês atual
            const currentMonth = new Date().toISOString().substring(0, 7);
            const monthMaintenance = maintenance.filter(m => m.date.substring(0, 7) === currentMonth).length;
            document.getElementById('totalMaintenance').textContent = monthMaintenance;
            
            // Abastecimentos do mês atual
            const monthFuel = fuel.filter(f => f.date.substring(0, 7) === currentMonth).length;
            document.getElementById('totalFuel').textContent = monthFuel;
        } else {
            // Usando SQLite
            const fleetResult = db.exec("SELECT COUNT(*) as count FROM fleet WHERE status = 'active'");
            document.getElementById('totalFleet').textContent = fleetResult[0].values[0][0];

            const driversResult = db.exec("SELECT COUNT(*) as count FROM drivers WHERE status = 'active'");
            document.getElementById('totalDrivers').textContent = driversResult[0].values[0][0];

            const maintenanceResult = db.exec(`
                SELECT COUNT(*) as count FROM maintenance 
                WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')
            `);
            document.getElementById('totalMaintenance').textContent = maintenanceResult[0].values[0][0];

            const fuelResult = db.exec(`
                SELECT COUNT(*) as count FROM fuel 
                WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')
            `);
            document.getElementById('totalFuel').textContent = fuelResult[0].values[0][0];
        }
    } catch (error) {
        console.error('Erro ao atualizar dashboard:', error);
    }
}

// Funções de modal
function openModal(type) {
    currentModal = type;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    switch (type) {
        case 'fleet':
            modalTitle.textContent = 'Gestão de Frota';
            modalBody.innerHTML = getFleetModalContent();
            break;
        case 'drivers':
            modalTitle.textContent = 'Gestão de Motoristas';
            modalBody.innerHTML = getDriversModalContent();
            break;
        case 'maintenance':
            modalTitle.textContent = 'Gestão de Manutenções';
            modalBody.innerHTML = getMaintenanceModalContent();
            break;
        case 'fuel':
            modalTitle.textContent = 'Gestão de Abastecimentos';
            modalBody.innerHTML = getFuelModalContent();
            break;
        case 'entries':
            modalTitle.textContent = 'Controle de Entrada/Saída';
            modalBody.innerHTML = getEntriesModalContent();
            break;
        case 'export':
            modalTitle.textContent = 'Exportar Dados';
            modalBody.innerHTML = getExportModalContent();
            break;

    }

    modal.style.display = 'block';
    loadTableData(type);
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    currentModal = null;
}

// Fechar modal ao clicar fora
window.onclick = function(event) {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        closeModal();
    }
}

// Conteúdo dos modais
function getFleetModalContent() {
    return `
        <div class="search-bar">
            <input type="text" id="fleetSearch" class="search-input" placeholder="Buscar por placa, modelo ou marca...">
            <button class="btn btn-primary" onclick="addFleet()">
                <i class="fas fa-plus"></i> Novo Veículo
            </button>
        </div>
        <div class="table-container">
            <table class="table" id="fleetTable">
                <thead>
                    <tr>
                        <th>Placa</th>
                        <th>Modelo</th>
                        <th>Marca</th>
                        <th>Ano</th>
                        <th>Capacidade (kg)</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="fleetTableBody">
                </tbody>
            </table>
        </div>
    `;
}

function getDriversModalContent() {
    return `
        <div class="search-bar">
            <input type="text" id="driversSearch" class="search-input" placeholder="Buscar por nome, CPF ou CNH...">
            <button class="btn btn-primary" onclick="addDriver()">
                <i class="fas fa-plus"></i> Novo Motorista
            </button>
        </div>
        <div class="table-container">
            <table class="table" id="driversTable">
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>CPF</th>
                        <th>CNH</th>
                        <th>Categoria</th>
                        <th>Telefone</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="driversTableBody">
                </tbody>
            </table>
        </div>
    `;
}

function getMaintenanceModalContent() {
    return `
        <div class="search-bar">
            <input type="text" id="maintenanceSearch" class="search-input" placeholder="Buscar por descrição...">
            <button class="btn btn-primary" onclick="addMaintenance()">
                <i class="fas fa-plus"></i> Nova Manutenção
            </button>
        </div>
        <div class="table-container">
            <table class="table" id="maintenanceTable">
                <thead>
                    <tr>
                        <th>Veículo</th>
                        <th>Descrição</th>
                        <th>Custo</th>
                        <th>Data</th>
                        <th>Tipo</th>
                        <th>Status</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="maintenanceTableBody">
                </tbody>
            </table>
        </div>
    `;
}

function getFuelModalContent() {
    return `
        <div class="search-bar">
            <input type="text" id="fuelSearch" class="search-input" placeholder="Buscar por veículo...">
            <button class="btn btn-primary" onclick="addFuel()">
                <i class="fas fa-plus"></i> Novo Abastecimento
            </button>
        </div>
        <div class="table-container">
            <table class="table" id="fuelTable">
                <thead>
                    <tr>
                        <th>Veículo</th>
                        <th>Motorista</th>
                        <th>Litros</th>
                        <th>Preço/L</th>
                        <th>Total</th>
                        <th>Data</th>
                        <th>Tipo</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="fuelTableBody">
                </tbody>
            </table>
        </div>
    `;
}

function getEntriesModalContent() {
    return `
        <div class="excel-actions">
            <button class="excel-btn primary" onclick="addEntry()">
                <i class="fas fa-plus"></i> Novo Registro
            </button>
            <button class="excel-btn" onclick="exportEntriesData()">
                <i class="fas fa-file-excel"></i> Exportar
            </button>
            <button class="excel-btn" onclick="clearEntriesFilters()">
                <i class="fas fa-filter"></i> Limpar Filtros
            </button>
        </div>
        
        <div class="excel-stats">
            <div class="excel-stat-card">
                <div class="excel-stat-value" id="totalEntries">0</div>
                <div class="excel-stat-label">Total Registros</div>
            </div>
            <div class="excel-stat-card">
                <div class="excel-stat-value" id="totalEntradas">0</div>
                <div class="excel-stat-label">Entradas</div>
            </div>
            <div class="excel-stat-card">
                <div class="excel-stat-value" id="totalSaidas">0</div>
                <div class="excel-stat-label">Saídas</div>
            </div>
            <div class="excel-stat-card">
                <div class="excel-stat-value" id="veiculosAtivos">0</div>
                <div class="excel-stat-label">Veículos Ativos</div>
            </div>
        </div>
        
        <div class="excel-filters">
            <div class="filter-row">
                <div class="filter-group">
                    <label class="filter-label">Filtrar por Veículo</label>
                    <input type="text" id="filterVehicle" class="filter-input" placeholder="Digite a placa...">
                </div>
                <div class="filter-group">
                    <label class="filter-label">Filtrar por Motorista</label>
                    <input type="text" id="filterDriver" class="filter-input" placeholder="Digite o nome...">
                </div>
                <div class="filter-group">
                    <label class="filter-label">Filtrar por Tipo</label>
                    <select id="filterType" class="filter-input">
                        <option value="">Todos</option>
                        <option value="entrada">Entrada</option>
                        <option value="saida">Saída</option>
                    </select>
                </div>
                <div class="filter-group">
                    <label class="filter-label">Filtrar por Data</label>
                    <input type="date" id="filterDate" class="filter-input">
                </div>
            </div>
        </div>
        
        <div class="table-container">
            <table class="excel-table" id="entriesTable">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Veículo</th>
                        <th>Motorista</th>
                        <th>Tipo</th>
                        <th>Data/Hora</th>
                        <th>Observações</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody id="entriesTableBody">
                </tbody>
            </table>
        </div>
    `;
}

function getExportModalContent() {
    return `
        <div style="text-align: center; padding: 2rem;">
            <h3>Exportar Dados para Excel</h3>
            <p>Selecione os dados que deseja exportar:</p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 2rem 0;">
                <button class="btn btn-primary" onclick="exportData('fleet')">
                    <i class="fas fa-truck"></i> Frota
                </button>
                <button class="btn btn-primary" onclick="exportData('drivers')">
                    <i class="fas fa-user-tie"></i> Motoristas
                </button>
                <button class="btn btn-primary" onclick="exportData('maintenance')">
                    <i class="fas fa-tools"></i> Manutenções
                </button>
                <button class="btn btn-primary" onclick="exportData('fuel')">
                    <i class="fas fa-gas-pump"></i> Abastecimentos
                </button>
                <button class="btn btn-primary" onclick="exportData('entries')">
                    <i class="fas fa-sign-in-alt"></i> Entrada/Saída
                </button>
                <button class="btn btn-success" onclick="exportData('all')">
                    <i class="fas fa-download"></i> Todos os Dados
                </button>
            </div>
        </div>
    `;
}

// Função de importação desabilitada temporariamente
/*
function getImportModalContent() {
    return `
        <div style="padding: 2rem;">
            <h3 style="text-align: center; margin-bottom: 2rem;">Importar Dados de Planilha</h3>
            
            <div style="background: #f8f9fa; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem;">
                <h4><i class="fas fa-info-circle"></i> Instruções de Importação</h4>
                <ul style="margin: 1rem 0; padding-left: 1.5rem;">
                    <li>Selecione o tipo de dados que deseja importar</li>
                    <li>Escolha um arquivo Excel (.xlsx, .xlsm), CSV (.csv) ou Access (.accdb)</li>
                    <li>Certifique-se de que as colunas correspondam ao formato esperado</li>
                    <li>Dados duplicados serão atualizados automaticamente</li>
                    <li><strong>Novo:</strong> Suporte completo para arquivos .accdb (Microsoft Access)</li>
                </ul>
            </div>

            <div style="background: #e3f2fd; padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; border-left: 4px solid #2196f3;">
                <h4><i class="fas fa-database"></i> Importação de Arquivos Access (.accdb)</h4>
                <p style="margin: 0.5rem 0;">Agora você pode importar diretamente arquivos do Microsoft Access:</p>
                <ul style="margin: 0.5rem 0; padding-left: 1.5rem;">
                    <li>Selecione seu arquivo .accdb</li>
                    <li>O sistema detectará automaticamente todas as tabelas</li>
                    <li>Você pode escolher quais tabelas importar</li>
                    <li>Opção de converter para Excel antes da importação</li>
                </ul>
                <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                    <input type="file" id="accdbFile" accept=".accdb" style="display: none;">
                    <button class="btn btn-info" onclick="document.getElementById('accdbFile').click()">
                        <i class="fas fa-database"></i> Importar Arquivo Access (.accdb)
                    </button>
                    <input type="file" id="accdbConvertFile" accept=".accdb" style="display: none;">
                    <button class="btn btn-success" onclick="document.getElementById('accdbConvertFile').click()">
                        <i class="fas fa-file-excel"></i> Converter .accdb para Excel
                    </button>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div class="import-option">
                    <h4><i class="fas fa-truck"></i> Importar Frota</h4>
                    <p>Colunas esperadas: Placa, Modelo, Marca, Ano, Capacidade (opcional)</p>
                    <input type="file" id="fleetFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-primary" onclick="document.getElementById('fleetFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>

                <div class="import-option">
                    <h4><i class="fas fa-user-tie"></i> Importar Motoristas</h4>
                    <p>Colunas esperadas: Nome, CPF, CNH, Categoria, Telefone (opcional), E-mail (opcional)</p>
                    <input type="file" id="driversFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-primary" onclick="document.getElementById('driversFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>

                <div class="import-option">
                    <h4><i class="fas fa-tools"></i> Importar Manutenções</h4>
                    <p>Colunas esperadas: Veículo (placa), Descrição, Custo, Data, Tipo</p>
                    <input type="file" id="maintenanceFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-primary" onclick="document.getElementById('maintenanceFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>

                <div class="import-option">
                    <h4><i class="fas fa-gas-pump"></i> Importar Abastecimentos</h4>
                    <p>Colunas esperadas: Veículo (placa), Motorista (nome), Litros, Preço/L, Data, Tipo</p>
                    <input type="file" id="fuelFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-primary" onclick="document.getElementById('fuelFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>

                <div class="import-option">
                    <h4><i class="fas fa-sign-in-alt"></i> Importar Entrada/Saída</h4>
                    <p>Colunas esperadas: Veículo (placa), Motorista (nome), Tipo, Data/Hora, Observações (opcional)</p>
                    <input type="file" id="entriesFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-primary" onclick="document.getElementById('entriesFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>

                <div class="import-option">
                    <h4><i class="fas fa-database"></i> Importar Tudo</h4>
                    <p>Arquivo com múltiplas abas ou planilha única com todos os dados</p>
                    <input type="file" id="allFile" accept=".xlsx,.xlsm,.csv" style="display: none;">
                    <button class="btn btn-success" onclick="document.getElementById('allFile').click()">
                        <i class="fas fa-upload"></i> Selecionar Arquivo
                    </button>
                </div>
            </div>

            <div id="importProgress" style="display: none;">
                <div style="text-align: center; margin: 1rem 0;">
                    <div class="progress-bar">
                        <div class="progress-fill" id="progressFill"></div>
                    </div>
                    <p id="importStatus">Processando...</p>
                </div>
            </div>

            <div id="importResults" style="display: none;">
                <h4>Resultado da Importação</h4>
                <div id="importSummary"></div>
            </div>
        </div>
    `;
}
*/

// Carregar dados das tabelas
function loadTableData(type) {
    switch (type) {
        case 'fleet':
            loadFleetData();
            break;
        case 'drivers':
            loadDriversData();
            break;
        case 'maintenance':
            loadMaintenanceData();
            break;
        case 'fuel':
            loadFuelData();
            break;
        case 'entries':
            loadEntriesData();
            setupEntriesFilters();
            break;
    }
}

// Configurar filtros da planilha de entrada/saída
function setupEntriesFilters() {
    // Aguardar um pouco para os elementos serem criados
    setTimeout(() => {
        const filterVehicle = document.getElementById('filterVehicle');
        const filterDriver = document.getElementById('filterDriver');
        const filterType = document.getElementById('filterType');
        const filterDate = document.getElementById('filterDate');
        
        if (filterVehicle) {
            filterVehicle.addEventListener('input', loadEntriesData);
        }
        if (filterDriver) {
            filterDriver.addEventListener('input', loadEntriesData);
        }
        if (filterType) {
            filterType.addEventListener('change', loadEntriesData);
        }
        if (filterDate) {
            filterDate.addEventListener('change', loadEntriesData);
        }
    }, 100);
}

// Funções CRUD para Frota
function loadFleetData() {
    try {
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            
            const tbody = document.getElementById('fleetTableBody');
            tbody.innerHTML = '';
            
            fleet.forEach(vehicle => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${vehicle.plate}</td>
                    <td>${vehicle.model}</td>
                    <td>${vehicle.brand}</td>
                    <td>${vehicle.year}</td>
                    <td>${vehicle.capacity || '-'}</td>
                    <td><span class="status-${vehicle.status}">${vehicle.status === 'active' ? 'Ativo' : 'Inativo'}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="editFleet(${vehicle.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteFleet(${vehicle.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, plate, model, brand, year, capacity, status 
                FROM fleet 
                ORDER BY plate
            `);
            
            const tbody = document.getElementById('fleetTableBody');
            tbody.innerHTML = '';
            
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row[1]}</td>
                        <td>${row[2]}</td>
                        <td>${row[3]}</td>
                        <td>${row[4]}</td>
                        <td>${row[5] || '-'}</td>
                        <td><span class="status-${row[6]}">${row[6] === 'active' ? 'Ativo' : 'Inativo'}</span></td>
                        <td class="action-buttons">
                            <button class="btn btn-sm btn-secondary" onclick="editFleet(${row[0]})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteFleet(${row[0]})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar dados da frota:', error);
    }
}

function addFleet() {
    const form = `
        <form id="fleetForm">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Placa *</label>
                    <input type="text" id="plate" class="form-input" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Modelo *</label>
                    <input type="text" id="model" class="form-input" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Marca *</label>
                    <input type="text" id="brand" class="form-input" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Ano *</label>
                    <input type="number" id="year" class="form-input" min="1900" max="2030" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Capacidade (kg)</label>
                <input type="number" id="capacity" class="form-input" step="0.01">
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    document.getElementById('modalBody').innerHTML = form;
    
    document.getElementById('fleetForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveFleet();
    });
}

function saveFleet() {
    const plate = document.getElementById('plate').value;
    const model = document.getElementById('model').value;
    const brand = document.getElementById('brand').value;
    const year = document.getElementById('year').value;
    const capacity = document.getElementById('capacity').value || null;
    
    try {
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const newId = Math.max(...fleet.map(v => v.id), 0) + 1;
            
            const newVehicle = {
                id: newId,
                plate: plate,
                model: model,
                brand: brand,
                year: parseInt(year),
                capacity: capacity ? parseFloat(capacity) : null,
                status: 'active',
                created_at: new Date().toISOString()
            };
            
            fleet.push(newVehicle);
            localStorage.setItem('logistica_fleet', JSON.stringify(fleet));
        } else {
            // Usando SQLite
            db.run(`
                INSERT INTO fleet (plate, model, brand, year, capacity) 
                VALUES (?, ?, ?, ?, ?)
            `, [plate, model, brand, year, capacity]);
        }
        
        alert('Veículo cadastrado com sucesso!');
        openModal('fleet');
        updateDashboard();
    } catch (error) {
        alert('Erro ao cadastrar veículo: ' + error.message);
    }
}

function deleteFleet(id) {
    if (confirm('Tem certeza que deseja excluir este veículo?')) {
        try {
            if (db.type === 'localStorage') {
                // Usando localStorage
                const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                const vehicleIndex = fleet.findIndex(v => v.id === id);
                if (vehicleIndex !== -1) {
                    fleet[vehicleIndex].status = 'inactive';
                    localStorage.setItem('logistica_fleet', JSON.stringify(fleet));
                }
            } else {
                // Usando SQLite
                db.run("UPDATE fleet SET status = 'inactive' WHERE id = ?", [id]);
            }
            
            alert('Veículo excluído com sucesso!');
            loadFleetData();
            updateDashboard();
        } catch (error) {
            alert('Erro ao excluir veículo: ' + error.message);
        }
    }
}

// Funções CRUD para Motoristas
function loadDriversData() {
    try {
        if (db.type === 'localStorage') {
            // Usando localStorage
            const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
            
            const tbody = document.getElementById('driversTableBody');
            tbody.innerHTML = '';
            
            drivers.forEach(driver => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${driver.name}</td>
                    <td>${driver.cpf}</td>
                    <td>${driver.license_number}</td>
                    <td>${driver.license_category}</td>
                    <td>${driver.phone || '-'}</td>
                    <td><span class="status-${driver.status}">${driver.status === 'active' ? 'Ativo' : 'Inativo'}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="editDriver(${driver.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteDriver(${driver.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, name, cpf, license_number, license_category, phone, email, status 
                FROM drivers 
                ORDER BY name
            `);
            
            const tbody = document.getElementById('driversTableBody');
            tbody.innerHTML = '';
            
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${row[1]}</td>
                        <td>${row[2]}</td>
                        <td>${row[3]}</td>
                        <td>${row[4]}</td>
                        <td>${row[5] || '-'}</td>
                        <td><span class="status-${row[7]}">${row[7] === 'active' ? 'Ativo' : 'Inativo'}</span></td>
                        <td class="action-buttons">
                            <button class="btn btn-sm btn-secondary" onclick="editDriver(${row[0]})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-danger" onclick="deleteDriver(${row[0]})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar dados dos motoristas:', error);
    }
}

function addDriver() {
    const form = `
        <form id="driverForm">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Nome *</label>
                    <input type="text" id="driverName" class="form-input" required>
                </div>
                <div class="form-group">
                    <label class="form-label">CPF *</label>
                    <input type="text" id="cpf" class="form-input" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Número da CNH *</label>
                    <input type="text" id="licenseNumber" class="form-input" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Categoria da CNH *</label>
                    <select id="licenseCategory" class="form-input" required>
                        <option value="">Selecione...</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="C">C</option>
                        <option value="D">D</option>
                        <option value="E">E</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Telefone</label>
                    <input type="text" id="phone" class="form-input">
                </div>
                <div class="form-group">
                    <label class="form-label">E-mail</label>
                    <input type="email" id="email" class="form-input">
                </div>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    document.getElementById('modalBody').innerHTML = form;
    
    document.getElementById('driverForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveDriver();
    });
}

function saveDriver() {
    const name = document.getElementById('driverName').value;
    const cpf = document.getElementById('cpf').value;
    const licenseNumber = document.getElementById('licenseNumber').value;
    const licenseCategory = document.getElementById('licenseCategory').value;
    const phone = document.getElementById('phone').value || null;
    const email = document.getElementById('email').value || null;
    
    try {
        if (db.type === 'localStorage') {
            // Usando localStorage
            const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
            const newId = Math.max(...drivers.map(d => d.id), 0) + 1;
            
            const newDriver = {
                id: newId,
                name: name,
                cpf: cpf,
                license_number: licenseNumber,
                license_category: licenseCategory,
                phone: phone,
                email: email,
                status: 'active',
                created_at: new Date().toISOString()
            };
            
            drivers.push(newDriver);
            localStorage.setItem('logistica_drivers', JSON.stringify(drivers));
        } else {
            // Usando SQLite
            db.run(`
                INSERT INTO drivers (name, cpf, license_number, license_category, phone, email) 
                VALUES (?, ?, ?, ?, ?, ?)
            `, [name, cpf, licenseNumber, licenseCategory, phone, email]);
        }
        
        alert('Motorista cadastrado com sucesso!');
        openModal('drivers');
        updateDashboard();
    } catch (error) {
        alert('Erro ao cadastrar motorista: ' + error.message);
    }
}

function deleteDriver(id) {
    if (confirm('Tem certeza que deseja excluir este motorista?')) {
        try {
            if (db.type === 'localStorage') {
                // Usando localStorage
                const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
                const driverIndex = drivers.findIndex(d => d.id === id);
                if (driverIndex !== -1) {
                    drivers[driverIndex].status = 'inactive';
                    localStorage.setItem('logistica_drivers', JSON.stringify(drivers));
                }
            } else {
                // Usando SQLite
                db.run("UPDATE drivers SET status = 'inactive' WHERE id = ?", [id]);
            }
            
            alert('Motorista excluído com sucesso!');
            loadDriversData();
            updateDashboard();
        } catch (error) {
            alert('Erro ao excluir motorista: ' + error.message);
        }
    }
}

// Funções CRUD para Manutenções
function loadMaintenanceData() {
    try {
        const result = db.exec(`
            SELECT m.id, f.plate, m.description, m.cost, m.date, m.type, m.status 
            FROM maintenance m
            JOIN fleet f ON m.fleet_id = f.id
            ORDER BY m.date DESC
        `);
        
        const tbody = document.getElementById('maintenanceTableBody');
        tbody.innerHTML = '';
        
        if (result[0] && result[0].values.length > 0) {
            result[0].values.forEach(row => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${row[1]}</td>
                    <td>${row[2]}</td>
                    <td>${row[3]}</td>
                    <td>${row[4]}</td>
                    <td>${row[5]}</td>
                    <td><span class="status-${row[6]}">${row[6] === 'completed' ? 'Concluída' : 'Pendente'}</span></td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="editMaintenance(${row[0]})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteMaintenance(${row[0]})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar dados de manutenções:', error);
    }
}

function addMaintenance() {
    const form = `
        <form id="maintenanceForm">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Veículo *</label>
                    <select id="maintenanceFleet" class="form-input" required>
                        <option value="">Selecione...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Descrição *</label>
                    <input type="text" id="maintenanceDescription" class="form-input" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Custo *</label>
                    <input type="number" id="maintenanceCost" class="form-input" step="0.01" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Data *</label>
                    <input type="date" id="maintenanceDate" class="form-input" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Tipo *</label>
                <select id="maintenanceType" class="form-input" required>
                    <option value="">Selecione...</option>
                    <option value="preventiva">Preventiva</option>
                    <option value="corretiva">Corretiva</option>
                </select>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    document.getElementById('modalBody').innerHTML = form;
    
    // Carregar veículos no select
    loadMaintenanceFleetOptions();
    
    // Definir data atual
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('maintenanceDate').value = today;
    
    document.getElementById('maintenanceForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveMaintenance();
    });
}

function saveMaintenance() {
    const fleetId = document.getElementById('maintenanceFleet').value;
    const description = document.getElementById('maintenanceDescription').value;
    const cost = document.getElementById('maintenanceCost').value;
    const date = document.getElementById('maintenanceDate').value;
    const type = document.getElementById('maintenanceType').value;
    
    try {
        db.run(`
            INSERT INTO maintenance (fleet_id, description, cost, date, type) 
            VALUES (?, ?, ?, ?, ?)
        `, [fleetId, description, cost, date, type]);
        
        alert('Manutenção cadastrada com sucesso!');
        openModal('maintenance');
        updateDashboard();
    } catch (error) {
        alert('Erro ao cadastrar manutenção: ' + error.message);
    }
}

function editMaintenance(id) {
    try {
        const result = db.exec(`
            SELECT m.id, f.plate, m.description, m.cost, m.date, m.type, m.status 
            FROM maintenance m
            JOIN fleet f ON m.fleet_id = f.id
            WHERE m.id = ?
        `, [id]);
        
        if (result[0] && result[0].values.length > 0) {
            const row = result[0].values[0];
            const form = `
                <form id="maintenanceForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Veículo *</label>
                            <select id="maintenanceFleet" class="form-input" required>
                                <option value="">Selecione...</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Descrição *</label>
                            <input type="text" id="maintenanceDescription" class="form-input" value="${row[2]}" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Custo *</label>
                            <input type="number" id="maintenanceCost" class="form-input" step="0.01" value="${row[3]}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Data *</label>
                            <input type="date" id="maintenanceDate" class="form-input" value="${row[4]}" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tipo *</label>
                        <select id="maintenanceType" class="form-input" required>
                            <option value="">Selecione...</option>
                            <option value="preventiva" ${row[5] === 'preventiva' ? 'selected' : ''}>Preventiva</option>
                            <option value="corretiva" ${row[5] === 'corretiva' ? 'selected' : ''}>Corretiva</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">Salvar</button>
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    </div>
                </form>
            `;
            
            document.getElementById('modalBody').innerHTML = form;
            
            document.getElementById('maintenanceForm').addEventListener('submit', function(e) {
                e.preventDefault();
                updateMaintenance(id);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar dados para edição de manutenção:', error);
    }
}

function updateMaintenance(id) {
    const fleetId = document.getElementById('maintenanceFleet').value;
    const description = document.getElementById('maintenanceDescription').value;
    const cost = document.getElementById('maintenanceCost').value;
    const date = document.getElementById('maintenanceDate').value;
    const type = document.getElementById('maintenanceType').value;
    
    try {
        db.run(`
            UPDATE maintenance SET fleet_id = ?, description = ?, cost = ?, date = ?, type = ? WHERE id = ?
        `, [fleetId, description, cost, date, type, id]);
        
        alert('Manutenção atualizada com sucesso!');
        openModal('maintenance');
        updateDashboard();
    } catch (error) {
        alert('Erro ao atualizar manutenção: ' + error.message);
    }
}

function deleteMaintenance(id) {
    if (confirm('Tem certeza que deseja excluir esta manutenção?')) {
        try {
            db.run("DELETE FROM maintenance WHERE id = ?", [id]);
            alert('Manutenção excluída com sucesso!');
            openModal('maintenance');
            updateDashboard();
        } catch (error) {
            alert('Erro ao excluir manutenção: ' + error.message);
        }
    }
}

// Funções CRUD para Abastecimentos
function loadFuelData() {
    try {
        const result = db.exec(`
            SELECT fu.id, f.plate, d.name, fu.liters, fu.cost_per_liter, fu.total_cost, fu.date, fu.fuel_type 
            FROM fuel fu
            JOIN fleet f ON fu.fleet_id = f.id
            JOIN drivers d ON fu.driver_id = d.id
            ORDER BY fu.date DESC
        `);
        
        const tbody = document.getElementById('fuelTableBody');
        tbody.innerHTML = '';
        
        if (result[0] && result[0].values.length > 0) {
            result[0].values.forEach(row => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${row[1]}</td>
                    <td>${row[2]}</td>
                    <td>${row[3]}</td>
                    <td>${row[4]}</td>
                    <td>${row[5]}</td>
                    <td>${row[6]}</td>
                    <td>${row[7]}</td>
                    <td class="action-buttons">
                        <button class="btn btn-sm btn-secondary" onclick="editFuel(${row[0]})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteFuel(${row[0]})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar dados de abastecimentos:', error);
    }
}

function addFuel() {
    const form = `
        <form id="fuelForm">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Veículo *</label>
                    <select id="fuelFleet" class="form-input" required>
                        <option value="">Selecione...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Motorista *</label>
                    <select id="fuelDriver" class="form-input" required>
                        <option value="">Selecione...</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Litros *</label>
                    <input type="number" id="fuelLiters" class="form-input" step="0.01" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Preço/L *</label>
                    <input type="number" id="fuelCostPerLiter" class="form-input" step="0.01" required>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Total</label>
                <input type="number" id="fuelTotalCost" class="form-input" step="0.01" readonly>
            </div>
            <div class="form-group">
                <label class="form-label">Data *</label>
                <input type="date" id="fuelDate" class="form-input" required>
            </div>
            <div class="form-group">
                <label class="form-label">Tipo *</label>
                <select id="fuelType" class="form-input" required>
                    <option value="">Selecione...</option>
                    <option value="diesel">Diesel</option>
                    <option value="gasolina">Gasolina</option>
                    <option value="etanol">Etanol</option>
                </select>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    document.getElementById('modalBody').innerHTML = form;
    
    // Carregar veículos e motoristas nos selects
    loadFuelFleetOptions();
    loadFuelDriverOptions();
    
    // Definir data atual
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fuelDate').value = today;
    
    // Adicionar cálculo automático do total
    const litersInput = document.getElementById('fuelLiters');
    const costInput = document.getElementById('fuelCostPerLiter');
    const totalInput = document.getElementById('fuelTotalCost');
    
    function calculateTotal() {
        const liters = parseFloat(litersInput.value) || 0;
        const cost = parseFloat(costInput.value) || 0;
        const total = liters * cost;
        totalInput.value = total.toFixed(2);
    }
    
    litersInput.addEventListener('input', calculateTotal);
    costInput.addEventListener('input', calculateTotal);
    
    document.getElementById('fuelForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveFuel();
    });
}

function saveFuel() {
    const fleetId = document.getElementById('fuelFleet').value;
    const driverId = document.getElementById('fuelDriver').value;
    const liters = document.getElementById('fuelLiters').value;
    const costPerLiter = document.getElementById('fuelCostPerLiter').value;
    const totalCost = document.getElementById('fuelTotalCost').value; // This will be calculated
    const date = document.getElementById('fuelDate').value;
    const fuelType = document.getElementById('fuelType').value;
    
    try {
        db.run(`
            INSERT INTO fuel (fleet_id, driver_id, liters, cost_per_liter, total_cost, date, fuel_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [fleetId, driverId, liters, costPerLiter, totalCost, date, fuelType]);
        
        alert('Abastecimento cadastrado com sucesso!');
        openModal('fuel');
        updateDashboard();
    } catch (error) {
        alert('Erro ao cadastrar abastecimento: ' + error.message);
    }
}

function editFuel(id) {
    try {
        const result = db.exec(`
            SELECT fu.id, f.plate, d.name, fu.liters, fu.cost_per_liter, fu.total_cost, fu.date, fu.fuel_type 
            FROM fuel fu
            JOIN fleet f ON fu.fleet_id = f.id
            JOIN drivers d ON fu.driver_id = d.id
            WHERE fu.id = ?
        `, [id]);
        
        if (result[0] && result[0].values.length > 0) {
            const row = result[0].values[0];
            const form = `
                <form id="fuelForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Veículo *</label>
                            <select id="fuelFleet" class="form-input" required>
                                <option value="">Selecione...</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Motorista *</label>
                            <select id="fuelDriver" class="form-input" required>
                                <option value="">Selecione...</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Litros *</label>
                            <input type="number" id="fuelLiters" class="form-input" step="0.01" value="${row[3]}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Preço/L *</label>
                            <input type="number" id="fuelCostPerLiter" class="form-input" step="0.01" value="${row[4]}" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Total</label>
                        <input type="number" id="fuelTotalCost" class="form-input" step="0.01" value="${row[5]}" readonly>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Data *</label>
                        <input type="date" id="fuelDate" class="form-input" value="${row[6]}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tipo *</label>
                        <select id="fuelType" class="form-input" required>
                            <option value="">Selecione...</option>
                            <option value="diesel" ${row[7] === 'diesel' ? 'selected' : ''}>Diesel</option>
                            <option value="gasolina" ${row[7] === 'gasolina' ? 'selected' : ''}>Gasolina</option>
                            <option value="etanol" ${row[7] === 'etanol' ? 'selected' : ''}>Etanol</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">Salvar</button>
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    </div>
                </form>
            `;
            
            document.getElementById('modalBody').innerHTML = form;
            
            document.getElementById('fuelForm').addEventListener('submit', function(e) {
                e.preventDefault();
                updateFuel(id);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar dados para edição de abastecimento:', error);
    }
}

function updateFuel(id) {
    const fleetId = document.getElementById('fuelFleet').value;
    const driverId = document.getElementById('fuelDriver').value;
    const liters = document.getElementById('fuelLiters').value;
    const costPerLiter = document.getElementById('fuelCostPerLiter').value;
    const totalCost = document.getElementById('fuelTotalCost').value; // This will be calculated
    const date = document.getElementById('fuelDate').value;
    const fuelType = document.getElementById('fuelType').value;
    
    try {
        db.run(`
            UPDATE fuel SET fleet_id = ?, driver_id = ?, liters = ?, cost_per_liter = ?, total_cost = ?, date = ?, fuel_type = ? WHERE id = ?
        `, [fleetId, driverId, liters, costPerLiter, totalCost, date, fuelType, id]);
        
        alert('Abastecimento atualizado com sucesso!');
        openModal('fuel');
        updateDashboard();
    } catch (error) {
        alert('Erro ao atualizar abastecimento: ' + error.message);
    }
}

function deleteFuel(id) {
    if (confirm('Tem certeza que deseja excluir este abastecimento?')) {
        try {
            db.run("DELETE FROM fuel WHERE id = ?", [id]);
            alert('Abastecimento excluído com sucesso!');
            openModal('fuel');
            updateDashboard();
        } catch (error) {
            alert('Erro ao excluir abastecimento: ' + error.message);
        }
    }
}

// Funções CRUD para Entrada/Saída
function loadEntriesData() {
    try {
        let query = `
            SELECT e.id, f.plate, d.name, e.type, e.date, e.notes 
            FROM entries e
            JOIN fleet f ON e.fleet_id = f.id
            JOIN drivers d ON e.driver_id = d.id
        `;
        
        // Aplicar filtros se existirem
        const filters = [];
        const filterVehicle = document.getElementById('filterVehicle')?.value;
        const filterDriver = document.getElementById('filterDriver')?.value;
        const filterType = document.getElementById('filterType')?.value;
        const filterDate = document.getElementById('filterDate')?.value;
        
        if (filterVehicle) {
            filters.push(`f.plate LIKE '%${filterVehicle}%'`);
        }
        if (filterDriver) {
            filters.push(`d.name LIKE '%${filterDriver}%'`);
        }
        if (filterType) {
            filters.push(`e.type = '${filterType}'`);
        }
        if (filterDate) {
            filters.push(`DATE(e.date) = '${filterDate}'`);
        }
        
        if (filters.length > 0) {
            query += ` WHERE ${filters.join(' AND ')}`;
        }
        
        query += ` ORDER BY e.date DESC`;
        
        const result = db.exec(query);
        
        const tbody = document.getElementById('entriesTableBody');
        tbody.innerHTML = '';
        
        let totalEntries = 0;
        let totalEntradas = 0;
        let totalSaidas = 0;
        
        if (result[0] && result[0].values.length > 0) {
            result[0].values.forEach(row => {
                const id = row[0];
                const plate = row[1];
                const driverName = row[2];
                const type = row[3];
                const date = new Date(row[4]);
                const notes = row[5] || '-';
                
                // Contar estatísticas
                totalEntries++;
                if (type === 'entrada') totalEntradas++;
                if (type === 'saida') totalSaidas++;
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${id}</td>
                    <td class="vehicle-cell">${plate}</td>
                    <td class="driver-cell">${driverName}</td>
                    <td><span class="status-${type}">${type === 'entrada' ? 'Entrada' : 'Saída'}</span></td>
                    <td class="datetime-cell">${date.toLocaleString('pt-BR')}</td>
                    <td class="notes-cell" title="${notes}">${notes}</td>
                    <td class="action-buttons">
                        <button class="excel-btn" onclick="editEntry(${id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="excel-btn" onclick="deleteEntry(${id})" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
        
        // Atualizar estatísticas
        updateEntriesStats(totalEntries, totalEntradas, totalSaidas);
        
    } catch (error) {
        console.error('Erro ao carregar dados de entrada/saída:', error);
    }
}

// Atualizar estatísticas da planilha de entrada/saída
function updateEntriesStats(total, entradas, saidas) {
    const totalElement = document.getElementById('totalEntries');
    const entradasElement = document.getElementById('totalEntradas');
    const saidasElement = document.getElementById('totalSaidas');
    const veiculosElement = document.getElementById('veiculosAtivos');
    
    if (totalElement) totalElement.textContent = total;
    if (entradasElement) entradasElement.textContent = entradas;
    if (saidasElement) saidasElement.textContent = saidas;
    
    // Contar veículos ativos
    try {
        if (db.type === 'localStorage') {
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const activeVehicles = fleet.filter(v => v.status === 'active').length;
            if (veiculosElement) veiculosElement.textContent = activeVehicles;
        } else {
            const result = db.exec("SELECT COUNT(*) as count FROM fleet WHERE status = 'active'");
            if (veiculosElement && result[0]) veiculosElement.textContent = result[0].values[0][0];
        }
    } catch (error) {
        console.error('Erro ao contar veículos ativos:', error);
        if (veiculosElement) veiculosElement.textContent = '0';
    }
}

// Função para limpar filtros
function clearEntriesFilters() {
    const filterVehicle = document.getElementById('filterVehicle');
    const filterDriver = document.getElementById('filterDriver');
    const filterType = document.getElementById('filterType');
    const filterDate = document.getElementById('filterDate');
    
    if (filterVehicle) filterVehicle.value = '';
    if (filterDriver) filterDriver.value = '';
    if (filterType) filterType.value = '';
    if (filterDate) filterDate.value = '';
    
    loadEntriesData();
}

// Função para exportar dados de entrada/saída
function exportEntriesData() {
    try {
        const result = db.exec(`
            SELECT f.plate, d.name, e.type, e.date, e.notes
            FROM entries e
            JOIN fleet f ON e.fleet_id = f.id
            JOIN drivers d ON e.driver_id = d.id
            ORDER BY e.date DESC
        `);
        
        const data = result[0] ? result[0].values.map(row => ({
            'Veículo': row[0],
            'Motorista': row[1],
            'Tipo': row[2] === 'entrada' ? 'Entrada' : 'Saída',
            'Data/Hora': new Date(row[3]).toLocaleString('pt-BR'),
            'Observações': row[4] || '-'
        })) : [];
        
        if (data.length > 0) {
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Entrada_Saída');
            XLSX.writeFile(workbook, 'controle_entrada_saida.xlsx');
            alert('Arquivo exportado com sucesso!');
        } else {
            alert('Nenhum dado encontrado para exportar.');
        }
    } catch (error) {
        console.error('Erro ao exportar dados:', error);
        alert('Erro ao exportar dados: ' + error.message);
    }
}

// Funções de importação (DESABILITADAS TEMPORARIAMENTE)
/*
            function setupImportListeners() {
                // Aguardar um pouco para os elementos serem criados
                setTimeout(() => {
                    const fleetFile = document.getElementById('fleetFile');
                    const driversFile = document.getElementById('driversFile');
                    const maintenanceFile = document.getElementById('maintenanceFile');
                    const fuelFile = document.getElementById('fuelFile');
                    const entriesFile = document.getElementById('entriesFile');
                    const allFile = document.getElementById('allFile');
                    const accdbFile = document.getElementById('accdbFile');
                    
                    if (fleetFile) {
                        fleetFile.addEventListener('change', (e) => importData('fleet', e.target.files[0]));
                    }
                    if (driversFile) {
                        driversFile.addEventListener('change', (e) => importData('drivers', e.target.files[0]));
                    }
                    if (maintenanceFile) {
                        maintenanceFile.addEventListener('change', (e) => importData('maintenance', e.target.files[0]));
                    }
                    if (fuelFile) {
                        fuelFile.addEventListener('change', (e) => importData('fuel', e.target.files[0]));
                    }
                    if (entriesFile) {
                        entriesFile.addEventListener('change', (e) => importData('entries', e.target.files[0]));
                    }
                    if (allFile) {
                        allFile.addEventListener('change', (e) => importData('all', e.target.files[0]));
                    }
                    if (accdbFile) {
                        accdbFile.addEventListener('change', (e) => importAccdbFile(e.target.files[0]));
                    }
                    if (accdbConvertFile) {
                        accdbConvertFile.addEventListener('change', (e) => convertAccdbToExcel(e.target.files[0]));
                    }
                }, 100);
            }
*/

// Função de importação desabilitada temporariamente
/*
function importData(type, file) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            
            showImportProgress();
            
            let importedCount = 0;
            let updatedCount = 0;
            let errorCount = 0;
            
            switch (type) {
                case 'fleet':
                    const result = importFleetData(workbook);
                    importedCount = result.imported;
                    updatedCount = result.updated;
                    errorCount = result.errors;
                    break;
                case 'drivers':
                    const driversResult = importDriversData(workbook);
                    importedCount = driversResult.imported;
                    updatedCount = driversResult.updated;
                    errorCount = driversResult.errors;
                    break;
                case 'maintenance':
                    const maintenanceResult = importMaintenanceData(workbook);
                    importedCount = maintenanceResult.imported;
                    updatedCount = maintenanceResult.updated;
                    errorCount = maintenanceResult.errors;
                    break;
                case 'fuel':
                    const fuelResult = importFuelData(workbook);
                    importedCount = fuelResult.imported;
                    updatedCount = fuelResult.updated;
                    errorCount = fuelResult.errors;
                    break;
                case 'entries':
                    const entriesResult = importEntriesData(workbook);
                    importedCount = entriesResult.imported;
                    updatedCount = entriesResult.updated;
                    errorCount = entriesResult.errors;
                    break;
                case 'all':
                    const allResult = importAllData(workbook);
                    importedCount = allResult.imported;
                    updatedCount = allResult.updated;
                    errorCount = allResult.errors;
                    break;
            }
            
            hideImportProgress();
            showImportResults(importedCount, updatedCount, errorCount);
            updateDashboard();
            
        } catch (error) {
            console.error('Erro ao importar dados:', error);
            hideImportProgress();
            alert('Erro ao importar dados: ' + error.message);
        }
    };
    
    reader.readAsArrayBuffer(file);
}
*/

function importFleetData(workbook) {
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let imported = 0;
    let updated = 0;
    let errors = 0;
    
    data.forEach((row, index) => {
        try {
            const plate = row['Placa'] || row['placa'] || row['PLACA'];
            const model = row['Modelo'] || row['modelo'] || row['MODELO'];
            const brand = row['Marca'] || row['marca'] || row['MARCA'];
            const year = row['Ano'] || row['ano'] || row['ANO'];
            const capacity = row['Capacidade'] || row['capacidade'] || row['CAPACIDADE'];
            
            if (!plate || !model || !brand || !year) {
                errors++;
                return;
            }
            
            if (db.type === 'localStorage') {
                const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                const existingIndex = fleet.findIndex(v => v.plate === plate);
                
                if (existingIndex !== -1) {
                    // Atualizar veículo existente
                    fleet[existingIndex] = {
                        ...fleet[existingIndex],
                        model: model,
                        brand: brand,
                        year: parseInt(year),
                        capacity: capacity ? parseFloat(capacity) : null
                    };
                    updated++;
                } else {
                    // Adicionar novo veículo
                    const newId = Math.max(...fleet.map(v => v.id), 0) + 1;
                    fleet.push({
                        id: newId,
                        plate: plate,
                        model: model,
                        brand: brand,
                        year: parseInt(year),
                        capacity: capacity ? parseFloat(capacity) : null,
                        status: 'active',
                        created_at: new Date().toISOString()
                    });
                    imported++;
                }
                
                localStorage.setItem('logistica_fleet', JSON.stringify(fleet));
            } else {
                // Usando SQLite
                const existing = db.exec("SELECT id FROM fleet WHERE plate = ?", [plate]);
                if (existing[0] && existing[0].values.length > 0) {
                    db.run(`
                        UPDATE fleet SET model = ?, brand = ?, year = ?, capacity = ? WHERE plate = ?
                    `, [model, brand, year, capacity, plate]);
                    updated++;
                } else {
                    db.run(`
                        INSERT INTO fleet (plate, model, brand, year, capacity) VALUES (?, ?, ?, ?, ?)
                    `, [plate, model, brand, year, capacity]);
                    imported++;
                }
            }
        } catch (error) {
            console.error(`Erro na linha ${index + 1}:`, error);
            errors++;
        }
    });
    
    return { imported, updated, errors };
}

function importDriversData(workbook) {
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let imported = 0;
    let updated = 0;
    let errors = 0;
    
    data.forEach((row, index) => {
        try {
            const name = row['Nome'] || row['nome'] || row['NOME'];
            const cpf = row['CPF'] || row['cpf'] || row['CPF'];
            const licenseNumber = row['CNH'] || row['cnh'] || row['CNH'];
            const licenseCategory = row['Categoria'] || row['categoria'] || row['CATEGORIA'];
            const phone = row['Telefone'] || row['telefone'] || row['TELEFONE'];
            const email = row['E-mail'] || row['email'] || row['EMAIL'];
            
            if (!name || !cpf || !licenseNumber || !licenseCategory) {
                errors++;
                return;
            }
            
            if (db.type === 'localStorage') {
                const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
                const existingIndex = drivers.findIndex(d => d.cpf === cpf);
                
                if (existingIndex !== -1) {
                    // Atualizar motorista existente
                    drivers[existingIndex] = {
                        ...drivers[existingIndex],
                        name: name,
                        license_number: licenseNumber,
                        license_category: licenseCategory,
                        phone: phone || null,
                        email: email || null
                    };
                    updated++;
                } else {
                    // Adicionar novo motorista
                    const newId = Math.max(...drivers.map(d => d.id), 0) + 1;
                    drivers.push({
                        id: newId,
                        name: name,
                        cpf: cpf,
                        license_number: licenseNumber,
                        license_category: licenseCategory,
                        phone: phone || null,
                        email: email || null,
                        status: 'active',
                        created_at: new Date().toISOString()
                    });
                    imported++;
                }
                
                localStorage.setItem('logistica_drivers', JSON.stringify(drivers));
            } else {
                // Usando SQLite
                const existing = db.exec("SELECT id FROM drivers WHERE cpf = ?", [cpf]);
                if (existing[0] && existing[0].values.length > 0) {
                    db.run(`
                        UPDATE drivers SET name = ?, license_number = ?, license_category = ?, phone = ?, email = ? WHERE cpf = ?
                    `, [name, licenseNumber, licenseCategory, phone, email, cpf]);
                    updated++;
                } else {
                    db.run(`
                        INSERT INTO drivers (name, cpf, license_number, license_category, phone, email) VALUES (?, ?, ?, ?, ?, ?)
                    `, [name, cpf, licenseNumber, licenseCategory, phone, email]);
                    imported++;
                }
            }
        } catch (error) {
            console.error(`Erro na linha ${index + 1}:`, error);
            errors++;
        }
    });
    
    return { imported, updated, errors };
}

function importMaintenanceData(workbook) {
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let imported = 0;
    let updated = 0;
    let errors = 0;
    
    data.forEach((row, index) => {
        try {
            const vehiclePlate = row['Veículo'] || row['veículo'] || row['VEÍCULO'];
            const description = row['Descrição'] || row['descrição'] || row['DESCRIÇÃO'];
            const cost = row['Custo'] || row['custo'] || row['CUSTO'];
            const date = row['Data'] || row['data'] || row['DATA'];
            const type = row['Tipo'] || row['tipo'] || row['TIPO'];
            
            if (!vehiclePlate || !description || !cost || !date || !type) {
                errors++;
                return;
            }
            
            // Buscar ID do veículo pela placa
            let fleetId = null;
            if (db.type === 'localStorage') {
                const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                const vehicle = fleet.find(v => v.plate === vehiclePlate);
                if (vehicle) fleetId = vehicle.id;
            } else {
                const result = db.exec("SELECT id FROM fleet WHERE plate = ?", [vehiclePlate]);
                if (result[0] && result[0].values.length > 0) {
                    fleetId = result[0].values[0][0];
                }
            }
            
            if (!fleetId) {
                errors++;
                return;
            }
            
            if (db.type === 'localStorage') {
                const maintenance = JSON.parse(localStorage.getItem('logistica_maintenance') || '[]');
                const newId = Math.max(...maintenance.map(m => m.id), 0) + 1;
                
                maintenance.push({
                    id: newId,
                    fleet_id: fleetId,
                    description: description,
                    cost: parseFloat(cost),
                    date: date,
                    type: type,
                    status: 'completed',
                    created_at: new Date().toISOString()
                });
                
                localStorage.setItem('logistica_maintenance', JSON.stringify(maintenance));
                imported++;
            } else {
                db.run(`
                    INSERT INTO maintenance (fleet_id, description, cost, date, type) VALUES (?, ?, ?, ?, ?)
                `, [fleetId, description, cost, date, type]);
                imported++;
            }
        } catch (error) {
            console.error(`Erro na linha ${index + 1}:`, error);
            errors++;
        }
    });
    
    return { imported, updated, errors };
}

function importFuelData(workbook) {
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let imported = 0;
    let updated = 0;
    let errors = 0;
    
    data.forEach((row, index) => {
        try {
            const vehiclePlate = row['Veículo'] || row['veículo'] || row['VEÍCULO'];
            const driverName = row['Motorista'] || row['motorista'] || row['MOTORISTA'];
            const liters = row['Litros'] || row['litros'] || row['LITROS'];
            const costPerLiter = row['Preço/L'] || row['preço/l'] || row['PREÇO/L'];
            const date = row['Data'] || row['data'] || row['DATA'];
            const fuelType = row['Tipo'] || row['tipo'] || row['TIPO'];
            
            if (!vehiclePlate || !driverName || !liters || !costPerLiter || !date || !fuelType) {
                errors++;
                return;
            }
            
            // Buscar IDs
            let fleetId = null;
            let driverId = null;
            
            if (db.type === 'localStorage') {
                const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
                
                const vehicle = fleet.find(v => v.plate === vehiclePlate);
                const driver = drivers.find(d => d.name === driverName);
                
                if (vehicle) fleetId = vehicle.id;
                if (driver) driverId = driver.id;
            } else {
                const fleetResult = db.exec("SELECT id FROM fleet WHERE plate = ?", [vehiclePlate]);
                const driverResult = db.exec("SELECT id FROM drivers WHERE name = ?", [driverName]);
                
                if (fleetResult[0] && fleetResult[0].values.length > 0) {
                    fleetId = fleetResult[0].values[0][0];
                }
                if (driverResult[0] && driverResult[0].values.length > 0) {
                    driverId = driverResult[0].values[0][0];
                }
            }
            
            if (!fleetId || !driverId) {
                errors++;
                return;
            }
            
            const totalCost = parseFloat(liters) * parseFloat(costPerLiter);
            
            if (db.type === 'localStorage') {
                const fuel = JSON.parse(localStorage.getItem('logistica_fuel') || '[]');
                const newId = Math.max(...fuel.map(f => f.id), 0) + 1;
                
                fuel.push({
                    id: newId,
                    fleet_id: fleetId,
                    driver_id: driverId,
                    liters: parseFloat(liters),
                    cost_per_liter: parseFloat(costPerLiter),
                    total_cost: totalCost,
                    date: date,
                    fuel_type: fuelType,
                    created_at: new Date().toISOString()
                });
                
                localStorage.setItem('logistica_fuel', JSON.stringify(fuel));
                imported++;
            } else {
                db.run(`
                    INSERT INTO fuel (fleet_id, driver_id, liters, cost_per_liter, total_cost, date, fuel_type) VALUES (?, ?, ?, ?, ?, ?, ?)
                `, [fleetId, driverId, liters, costPerLiter, totalCost, date, fuelType]);
                imported++;
            }
        } catch (error) {
            console.error(`Erro na linha ${index + 1}:`, error);
            errors++;
        }
    });
    
    return { imported, updated, errors };
}

function importEntriesData(workbook) {
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(worksheet);
    
    let imported = 0;
    let updated = 0;
    let errors = 0;
    
    data.forEach((row, index) => {
        try {
            const vehiclePlate = row['Veículo'] || row['veículo'] || row['VEÍCULO'];
            const driverName = row['Motorista'] || row['motorista'] || row['MOTORISTA'];
            const type = row['Tipo'] || row['tipo'] || row['TIPO'];
            const dateTime = row['Data/Hora'] || row['data/hora'] || row['DATA/HORA'];
            const notes = row['Observações'] || row['observações'] || row['OBSERVAÇÕES'];
            
            if (!vehiclePlate || !driverName || !type || !dateTime) {
                errors++;
                return;
            }
            
            // Buscar IDs
            let fleetId = null;
            let driverId = null;
            
            if (db.type === 'localStorage') {
                const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
                
                const vehicle = fleet.find(v => v.plate === vehiclePlate);
                const driver = drivers.find(d => d.name === driverName);
                
                if (vehicle) fleetId = vehicle.id;
                if (driver) driverId = driver.id;
            } else {
                const fleetResult = db.exec("SELECT id FROM fleet WHERE plate = ?", [vehiclePlate]);
                const driverResult = db.exec("SELECT id FROM drivers WHERE name = ?", [driverName]);
                
                if (fleetResult[0] && fleetResult[0].values.length > 0) {
                    fleetId = fleetResult[0].values[0][0];
                }
                if (driverResult[0] && driverResult[0].values.length > 0) {
                    driverId = driverResult[0].values[0][0];
                }
            }
            
            if (!fleetId || !driverId) {
                errors++;
                return;
            }
            
            if (db.type === 'localStorage') {
                const entries = JSON.parse(localStorage.getItem('logistica_entries') || '[]');
                const newId = Math.max(...entries.map(e => e.id), 0) + 1;
                
                entries.push({
                    id: newId,
                    fleet_id: fleetId,
                    driver_id: driverId,
                    type: type.toLowerCase(),
                    date: dateTime,
                    notes: notes || null,
                    created_at: new Date().toISOString()
                });
                
                localStorage.setItem('logistica_entries', JSON.stringify(entries));
                imported++;
            } else {
                db.run(`
                    INSERT INTO entries (fleet_id, driver_id, type, date, notes) VALUES (?, ?, ?, ?, ?)
                `, [fleetId, driverId, type.toLowerCase(), dateTime, notes]);
                imported++;
            }
        } catch (error) {
            console.error(`Erro na linha ${index + 1}:`, error);
            errors++;
        }
    });
    
    return { imported, updated, errors };
}

function importAllData(workbook) {
    let totalImported = 0;
    let totalUpdated = 0;
    let totalErrors = 0;
    
    // Tentar importar de cada aba
    workbook.SheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet);
        
        if (data.length === 0) return;
        
        // Detectar tipo de dados pela primeira linha
        const firstRow = data[0];
        const columns = Object.keys(firstRow);
        
        if (columns.some(col => ['Placa', 'placa', 'PLACA'].includes(col))) {
            const result = importFleetData({ Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] });
            totalImported += result.imported;
            totalUpdated += result.updated;
            totalErrors += result.errors;
        } else if (columns.some(col => ['CPF', 'cpf', 'CPF'].includes(col))) {
            const result = importDriversData({ Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] });
            totalImported += result.imported;
            totalUpdated += result.updated;
            totalErrors += result.errors;
        } else if (columns.some(col => ['Descrição', 'descrição', 'DESCRIÇÃO'].includes(col))) {
            const result = importMaintenanceData({ Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] });
            totalImported += result.imported;
            totalUpdated += result.updated;
            totalErrors += result.errors;
        } else if (columns.some(col => ['Litros', 'litros', 'LITROS'].includes(col))) {
            const result = importFuelData({ Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] });
            totalImported += result.imported;
            totalUpdated += result.updated;
            totalErrors += result.errors;
        } else if (columns.some(col => ['Tipo', 'tipo', 'TIPO'].includes(col)) && 
                   columns.some(col => ['Data/Hora', 'data/hora', 'DATA/HORA'].includes(col))) {
            const result = importEntriesData({ Sheets: { [sheetName]: worksheet }, SheetNames: [sheetName] });
            totalImported += result.imported;
            totalUpdated += result.updated;
            totalErrors += result.errors;
        }
    });
    
    return { imported: totalImported, updated: totalUpdated, errors: totalErrors };
}

function showImportProgress() {
    const progress = document.getElementById('importProgress');
    const progressFill = document.getElementById('progressFill');
    const status = document.getElementById('importStatus');
    
    if (progress) {
        progress.style.display = 'block';
        progressFill.style.width = '0%';
        status.textContent = 'Iniciando importação...';
    }
}

function hideImportProgress() {
    const progress = document.getElementById('importProgress');
    if (progress) {
        progress.style.display = 'none';
    }
}

function showImportResults(imported, updated, errors) {
    const results = document.getElementById('importResults');
    const summary = document.getElementById('importSummary');
    
    if (results && summary) {
        results.style.display = 'block';
        
        let html = '<div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin: 1rem 0;">';
        html += '<h5>Resumo da Importação:</h5>';
        html += `<p><strong>Importados:</strong> ${imported} registros</p>`;
        html += `<p><strong>Atualizados:</strong> ${updated} registros</p>`;
        if (errors > 0) {
            html += `<p><strong style="color: #dc3545;">Erros:</strong> ${errors} registros</p>`;
        }
        html += '</div>';
        
        if (imported > 0 || updated > 0) {
            html += '<div style="background: #d4edda; color: #155724; padding: 1rem; border-radius: 8px; margin: 1rem 0;">';
            html += '<i class="fas fa-check-circle"></i> Importação concluída com sucesso!';
            html += '</div>';
        }
        
        summary.innerHTML = html;
    }
}

// Função para carregar opções de veículos no select
function loadFleetOptions(selectedId = null) {
    try {
        const select = document.getElementById('entryFleet');
        if (!select) return;
        
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const activeFleet = fleet.filter(v => v.status === 'active');
            
            select.innerHTML = '<option value="">Selecione...</option>';
            activeFleet.forEach(vehicle => {
                const option = document.createElement('option');
                option.value = vehicle.id;
                option.textContent = `${vehicle.plate} - ${vehicle.brand} ${vehicle.model}`;
                if (selectedId && vehicle.id == selectedId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, plate, brand, model 
                FROM fleet 
                WHERE status = 'active'
                ORDER BY plate
            `);
            
            select.innerHTML = '<option value="">Selecione...</option>';
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const option = document.createElement('option');
                    option.value = row[0];
                    option.textContent = `${row[1]} - ${row[2]} ${row[3]}`;
                    if (selectedId && row[0] == selectedId) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar opções de veículos:', error);
    }
}

// Função para carregar opções de motoristas no select
function loadDriverOptions(selectedId = null) {
    try {
        const select = document.getElementById('entryDriver');
        if (!select) return;
        
        if (db.type === 'localStorage') {
            // Usando localStorage
            const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
            const activeDrivers = drivers.filter(d => d.status === 'active');
            
            select.innerHTML = '<option value="">Selecione...</option>';
            activeDrivers.forEach(driver => {
                const option = document.createElement('option');
                option.value = driver.id;
                option.textContent = `${driver.name} - ${driver.license_category}`;
                if (selectedId && driver.id == selectedId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, name, license_category 
                FROM drivers 
                WHERE status = 'active'
                ORDER BY name
            `);
            
            select.innerHTML = '<option value="">Selecione...</option>';
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const option = document.createElement('option');
                    option.value = row[0];
                    option.textContent = `${row[1]} - ${row[2]}`;
                    if (selectedId && row[0] == selectedId) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar opções de motoristas:', error);
    }
}

// Função para carregar opções de veículos no select de manutenção
function loadMaintenanceFleetOptions(selectedId = null) {
    try {
        const select = document.getElementById('maintenanceFleet');
        if (!select) return;
        
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const activeFleet = fleet.filter(v => v.status === 'active');
            
            select.innerHTML = '<option value="">Selecione...</option>';
            activeFleet.forEach(vehicle => {
                const option = document.createElement('option');
                option.value = vehicle.id;
                option.textContent = `${vehicle.plate} - ${vehicle.brand} ${vehicle.model}`;
                if (selectedId && vehicle.id == selectedId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, plate, brand, model 
                FROM fleet 
                WHERE status = 'active'
                ORDER BY plate
            `);
            
            select.innerHTML = '<option value="">Selecione...</option>';
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const option = document.createElement('option');
                    option.value = row[0];
                    option.textContent = `${row[1]} - ${row[2]} ${row[3]}`;
                    if (selectedId && row[0] == selectedId) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar opções de veículos para manutenção:', error);
    }
}

// Função para carregar opções de veículos no select de abastecimento
function loadFuelFleetOptions(selectedId = null) {
    try {
        const select = document.getElementById('fuelFleet');
        if (!select) return;
        
        if (db.type === 'localStorage') {
            // Usando localStorage
            const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
            const activeFleet = fleet.filter(v => v.status === 'active');
            
            select.innerHTML = '<option value="">Selecione...</option>';
            activeFleet.forEach(vehicle => {
                const option = document.createElement('option');
                option.value = vehicle.id;
                option.textContent = `${vehicle.plate} - ${vehicle.brand} ${vehicle.model}`;
                if (selectedId && vehicle.id == selectedId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, plate, brand, model 
                FROM fleet 
                WHERE status = 'active'
                ORDER BY plate
            `);
            
            select.innerHTML = '<option value="">Selecione...</option>';
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const option = document.createElement('option');
                    option.value = row[0];
                    option.textContent = `${row[1]} - ${row[2]} ${row[3]}`;
                    if (selectedId && row[0] == selectedId) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar opções de veículos para abastecimento:', error);
    }
}

// Função para carregar opções de motoristas no select de abastecimento
function loadFuelDriverOptions(selectedId = null) {
    try {
        const select = document.getElementById('fuelDriver');
        if (!select) return;
        
        if (db.type === 'localStorage') {
            // Usando localStorage
            const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
            const activeDrivers = drivers.filter(d => d.status === 'active');
            
            select.innerHTML = '<option value="">Selecione...</option>';
            activeDrivers.forEach(driver => {
                const option = document.createElement('option');
                option.value = driver.id;
                option.textContent = `${driver.name} - ${driver.license_category}`;
                if (selectedId && driver.id == selectedId) {
                    option.selected = true;
                }
                select.appendChild(option);
            });
        } else {
            // Usando SQLite
            const result = db.exec(`
                SELECT id, name, license_category 
                FROM drivers 
                WHERE status = 'active'
                ORDER BY name
            `);
            
            select.innerHTML = '<option value="">Selecione...</option>';
            if (result[0] && result[0].values.length > 0) {
                result[0].values.forEach(row => {
                    const option = document.createElement('option');
                    option.value = row[0];
                    option.textContent = `${row[1]} - ${row[2]}`;
                    if (selectedId && row[0] == selectedId) {
                        option.selected = true;
                    }
                    select.appendChild(option);
                });
            }
        }
    } catch (error) {
        console.error('Erro ao carregar opções de motoristas para abastecimento:', error);
    }
}

function addEntry() {
    const form = `
        <form id="entryForm">
            <div class="form-row">
                <div class="form-group">
                    <label class="form-label">Veículo *</label>
                    <select id="entryFleet" class="form-input" required>
                        <option value="">Selecione...</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Motorista *</label>
                    <select id="entryDriver" class="form-input" required>
                        <option value="">Selecione...</option>
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Tipo *</label>
                <select id="entryType" class="form-input" required>
                    <option value="">Selecione...</option>
                    <option value="entrada">Entrada</option>
                    <option value="saida">Saída</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">Data/Hora *</label>
                <input type="datetime-local" id="entryDate" class="form-input" required>
            </div>
            <div class="form-group">
                <label class="form-label">Observações</label>
                <textarea id="entryNotes" class="form-input"></textarea>
            </div>
            <div class="form-group">
                <button type="submit" class="btn btn-primary">Salvar</button>
                <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            </div>
        </form>
    `;
    
    document.getElementById('modalBody').innerHTML = form;
    
    // Carregar veículos e motoristas nos selects
    loadFleetOptions();
    loadDriverOptions();
    
    // Definir data/hora atual
    const now = new Date();
    const dateTimeLocal = now.toISOString().slice(0, 16);
    document.getElementById('entryDate').value = dateTimeLocal;
    
    document.getElementById('entryForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveEntry();
    });
}

function saveEntry() {
    const fleetId = document.getElementById('entryFleet').value;
    const driverId = document.getElementById('entryDriver').value;
    const type = document.getElementById('entryType').value;
    const date = document.getElementById('entryDate').value;
    const notes = document.getElementById('entryNotes').value || null;
    
    try {
        db.run(`
            INSERT INTO entries (fleet_id, driver_id, type, date, notes) 
            VALUES (?, ?, ?, ?, ?)
        `, [fleetId, driverId, type, date, notes]);
        
        alert('Registro de entrada/saída cadastrado com sucesso!');
        openModal('entries');
        updateDashboard();
    } catch (error) {
        alert('Erro ao cadastrar registro de entrada/saída: ' + error.message);
    }
}

function editEntry(id) {
    try {
        const result = db.exec(`
            SELECT e.id, e.fleet_id, e.driver_id, f.plate, d.name, e.type, e.date, e.notes 
            FROM entries e
            JOIN fleet f ON e.fleet_id = f.id
            JOIN drivers d ON e.driver_id = d.id
            WHERE e.id = ?
        `, [id]);
        
        if (result[0] && result[0].values.length > 0) {
            const row = result[0].values[0];
            const form = `
                <form id="entryForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label">Veículo *</label>
                            <select id="entryFleet" class="form-input" required>
                                <option value="">Selecione...</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label class="form-label">Motorista *</label>
                            <select id="entryDriver" class="form-input" required>
                                <option value="">Selecione...</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Tipo *</label>
                        <select id="entryType" class="form-input" required>
                            <option value="">Selecione...</option>
                            <option value="entrada" ${row[5] === 'entrada' ? 'selected' : ''}>Entrada</option>
                            <option value="saida" ${row[5] === 'saida' ? 'selected' : ''}>Saída</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Data/Hora *</label>
                        <input type="datetime-local" id="entryDate" class="form-input" value="${row[6]}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Observações</label>
                        <textarea id="entryNotes" class="form-input">${row[7] || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <button type="submit" class="btn btn-primary">Salvar</button>
                        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    </div>
                </form>
            `;
            
            document.getElementById('modalBody').innerHTML = form;
            
            // Carregar veículos e motoristas nos selects
            loadFleetOptions(row[1]); // Passar o fleet_id atual
            loadDriverOptions(row[2]); // Passar o driver_id atual
            
            document.getElementById('entryForm').addEventListener('submit', function(e) {
                e.preventDefault();
                updateEntry(id);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar dados para edição de entrada/saída:', error);
    }
}

function updateEntry(id) {
    const fleetId = document.getElementById('entryFleet').value;
    const driverId = document.getElementById('entryDriver').value;
    const type = document.getElementById('entryType').value;
    const date = document.getElementById('entryDate').value;
    const notes = document.getElementById('entryNotes').value || null;
    
    try {
        db.run(`
            UPDATE entries SET fleet_id = ?, driver_id = ?, type = ?, date = ?, notes = ? WHERE id = ?
        `, [fleetId, driverId, type, date, notes, id]);
        
        alert('Registro de entrada/saída atualizado com sucesso!');
        openModal('entries');
        updateDashboard();
    } catch (error) {
        alert('Erro ao atualizar registro de entrada/saída: ' + error.message);
    }
}

function deleteEntry(id) {
    if (confirm('Tem certeza que deseja excluir este registro de entrada/saída?')) {
        try {
            db.run("DELETE FROM entries WHERE id = ?", [id]);
            alert('Registro de entrada/saída excluído com sucesso!');
            openModal('entries');
            updateDashboard();
        } catch (error) {
            alert('Erro ao excluir registro de entrada/saída: ' + error.message);
        }
    }
}

// Funções de exportação
function exportData(type) {
    try {
        let data = [];
        let filename = '';
        
        switch (type) {
            case 'fleet':
                if (db.type === 'localStorage') {
                    const fleet = JSON.parse(localStorage.getItem('logistica_fleet') || '[]');
                    data = fleet.map(vehicle => ({
                        'Placa': vehicle.plate,
                        'Modelo': vehicle.model,
                        'Marca': vehicle.brand,
                        'Ano': vehicle.year,
                        'Capacidade': vehicle.capacity || '-',
                        'Status': vehicle.status === 'active' ? 'Ativo' : 'Inativo'
                    }));
                } else {
                    const fleetResult = db.exec(`
                        SELECT plate, model, brand, year, capacity, status 
                        FROM fleet 
                        ORDER BY plate
                    `);
                    data = fleetResult[0] ? fleetResult[0].values.map(row => ({
                        'Placa': row[0],
                        'Modelo': row[1],
                        'Marca': row[2],
                        'Ano': row[3],
                        'Capacidade': row[4] || '-',
                        'Status': row[5] === 'active' ? 'Ativo' : 'Inativo'
                    })) : [];
                }
                filename = 'frota.xlsx';
                break;
                
            case 'drivers':
                if (db.type === 'localStorage') {
                    const drivers = JSON.parse(localStorage.getItem('logistica_drivers') || '[]');
                    data = drivers.map(driver => ({
                        'Nome': driver.name,
                        'CPF': driver.cpf,
                        'CNH': driver.license_number,
                        'Categoria': driver.license_category,
                        'Telefone': driver.phone || '-',
                        'E-mail': driver.email || '-',
                        'Status': driver.status === 'active' ? 'Ativo' : 'Inativo'
                    }));
                } else {
                    const driversResult = db.exec(`
                        SELECT name, cpf, license_number, license_category, phone, email, status 
                        FROM drivers 
                        ORDER BY name
                    `);
                    data = driversResult[0] ? driversResult[0].values.map(row => ({
                        'Nome': row[0],
                        'CPF': row[1],
                        'CNH': row[2],
                        'Categoria': row[3],
                        'Telefone': row[4] || '-',
                        'E-mail': row[5] || '-',
                        'Status': row[6] === 'active' ? 'Ativo' : 'Inativo'
                    })) : [];
                }
                filename = 'motoristas.xlsx';
                break;
                
            case 'maintenance':
                const maintenanceResult = db.exec(`
                    SELECT f.plate, m.description, m.cost, m.date, m.type, m.status
                    FROM maintenance m
                    JOIN fleet f ON m.fleet_id = f.id
                    ORDER BY m.date DESC
                `);
                data = maintenanceResult[0] ? maintenanceResult[0].values.map(row => ({
                    'Veículo': row[0],
                    'Descrição': row[1],
                    'Custo': `R$ ${row[2].toFixed(2)}`,
                    'Data': row[3],
                    'Tipo': row[4],
                    'Status': row[5] === 'completed' ? 'Concluída' : 'Pendente'
                })) : [];
                filename = 'manutencoes.xlsx';
                break;
                
            case 'fuel':
                const fuelResult = db.exec(`
                    SELECT f.plate, d.name, fu.liters, fu.cost_per_liter, fu.total_cost, fu.date, fu.fuel_type
                    FROM fuel fu
                    JOIN fleet f ON fu.fleet_id = f.id
                    JOIN drivers d ON fu.driver_id = d.id
                    ORDER BY fu.date DESC
                `);
                data = fuelResult[0] ? fuelResult[0].values.map(row => ({
                    'Veículo': row[0],
                    'Motorista': row[1],
                    'Litros': row[2],
                    'Preço/L': `R$ ${row[3].toFixed(2)}`,
                    'Total': `R$ ${row[4].toFixed(2)}`,
                    'Data': row[5],
                    'Tipo': row[6]
                })) : [];
                filename = 'abastecimentos.xlsx';
                break;
                
            case 'entries':
                const entriesResult = db.exec(`
                    SELECT f.plate, d.name, e.type, e.date, e.notes
                    FROM entries e
                    JOIN fleet f ON e.fleet_id = f.id
                    JOIN drivers d ON e.driver_id = d.id
                    ORDER BY e.date DESC
                `);
                data = entriesResult[0] ? entriesResult[0].values.map(row => ({
                    'Veículo': row[0],
                    'Motorista': row[1],
                    'Tipo': row[2] === 'entrada' ? 'Entrada' : 'Saída',
                    'Data/Hora': row[3],
                    'Observações': row[4] || '-'
                })) : [];
                filename = 'entrada_saida.xlsx';
                break;
                
            case 'all':
                // Exportar todos os dados em uma planilha com múltiplas abas
                const workbook = XLSX.utils.book_new();
                
                // Frota
                const fleetData = db.exec(`
                    SELECT plate, model, brand, year, capacity, status 
                    FROM fleet 
                    ORDER BY plate
                `);
                if (fleetData[0]) {
                    const fleetWS = XLSX.utils.json_to_sheet(fleetData[0].values.map(row => ({
                        'Placa': row[0], 'Modelo': row[1], 'Marca': row[2], 'Ano': row[3], 
                        'Capacidade': row[4] || '-', 'Status': row[5] === 'active' ? 'Ativo' : 'Inativo'
                    })));
                    XLSX.utils.book_append_sheet(workbook, fleetWS, 'Frota');
                }
                
                // Motoristas
                const driversData = db.exec(`
                    SELECT name, cpf, license_number, license_category, phone, email, status 
                    FROM drivers 
                    ORDER BY name
                `);
                if (driversData[0]) {
                    const driversWS = XLSX.utils.json_to_sheet(driversData[0].values.map(row => ({
                        'Nome': row[0], 'CPF': row[1], 'CNH': row[2], 'Categoria': row[3],
                        'Telefone': row[4] || '-', 'E-mail': row[5] || '-', 'Status': row[6] === 'active' ? 'Ativo' : 'Inativo'
                    })));
                    XLSX.utils.book_append_sheet(workbook, driversWS, 'Motoristas');
                }
                
                // Manutenções
                const maintenanceData = db.exec(`
                    SELECT f.plate, m.description, m.cost, m.date, m.type, m.status
                    FROM maintenance m
                    JOIN fleet f ON m.fleet_id = f.id
                    ORDER BY m.date DESC
                `);
                if (maintenanceData[0]) {
                    const maintenanceWS = XLSX.utils.json_to_sheet(maintenanceData[0].values.map(row => ({
                        'Veículo': row[0], 'Descrição': row[1], 'Custo': `R$ ${row[2].toFixed(2)}`,
                        'Data': row[3], 'Tipo': row[4], 'Status': row[5] === 'completed' ? 'Concluída' : 'Pendente'
                    })));
                    XLSX.utils.book_append_sheet(workbook, maintenanceWS, 'Manutenções');
                }
                
                // Abastecimentos
                const fuelData = db.exec(`
                    SELECT f.plate, d.name, fu.liters, fu.cost_per_liter, fu.total_cost, fu.date, fu.fuel_type
                    FROM fuel fu
                    JOIN fleet f ON fu.fleet_id = f.id
                    JOIN drivers d ON fu.driver_id = d.id
                    ORDER BY fu.date DESC
                `);
                if (fuelData[0]) {
                    const fuelWS = XLSX.utils.json_to_sheet(fuelData[0].values.map(row => ({
                        'Veículo': row[0], 'Motorista': row[1], 'Litros': row[2], 'Preço/L': `R$ ${row[3].toFixed(2)}`,
                        'Total': `R$ ${row[4].toFixed(2)}`, 'Data': row[5], 'Tipo': row[6]
                    })));
                    XLSX.utils.book_append_sheet(workbook, fuelWS, 'Abastecimentos');
                }
                
                // Entrada/Saída
                const entriesData = db.exec(`
                    SELECT f.plate, d.name, e.type, e.date, e.notes
                    FROM entries e
                    JOIN fleet f ON e.fleet_id = f.id
                    JOIN drivers d ON e.driver_id = d.id
                    ORDER BY e.date DESC
                `);
                if (entriesData[0]) {
                    const entriesWS = XLSX.utils.json_to_sheet(entriesData[0].values.map(row => ({
                        'Veículo': row[0], 'Motorista': row[1], 'Tipo': row[2] === 'entrada' ? 'Entrada' : 'Saída',
                        'Data/Hora': row[3], 'Observações': row[4] || '-'
                    })));
                    XLSX.utils.book_append_sheet(workbook, entriesWS, 'Entrada_Saída');
                }
                
                XLSX.writeFile(workbook, 'sistema_logistica_completo.xlsx');
                alert('Arquivo exportado com sucesso!');
                return;
        }
        
        if (data.length > 0) {
            const worksheet = XLSX.utils.json_to_sheet(data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Dados');
            XLSX.writeFile(workbook, filename);
            alert('Arquivo exportado com sucesso!');
        } else {
            alert('Nenhum dado encontrado para exportar.');
        }
        
    } catch (error) {
        console.error('Erro ao exportar dados:', error);
        alert('Erro ao exportar dados: ' + error.message);
    }
}

// Funções para processar arquivos .accdb
async function importAccdbFile(file) {
    if (!file) return;
    
    try {
        showImportProgress('Processando arquivo Access...');
        
        const formData = new FormData();
        formData.append('accdbFile', file);
        
        const response = await fetch('/api/process-accdb', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao processar arquivo Access');
        }
        
        const result = await response.json();
        
        if (result.success) {
            hideImportProgress();
            showAccdbModal(result.data, file.name);
        } else {
            throw new Error(result.error || 'Erro desconhecido');
        }
        
    } catch (error) {
        hideImportProgress();
        console.error('Erro ao importar arquivo Access:', error);
        alert('Erro ao processar arquivo Access: ' + error.message);
    }
}

function showAccdbModal(data, fileName) {
    // Verificar se é modo alternativo (sem node-adodb)
    const isAlternativeMode = data.INFORMACAO && data.INFORMACAO[0] && data.INFORMACAO[0].titulo;
    
    if (isAlternativeMode) {
        const info = data.INFORMACAO[0];
        const modalContent = `
            <div style="padding: 2rem;">
                <h3 style="text-align: center; margin-bottom: 2rem;">
                    <i class="fas fa-exclamation-triangle"></i> ${info.titulo}
                </h3>
                
                <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin-bottom: 2rem; border-left: 4px solid #ffc107;">
                    <p><strong>⚠️ ${info.mensagem}</strong></p>
                    <p><strong>Ação necessária:</strong> ${info.acao}</p>
                    <p><strong>Alternativa:</strong> ${info.alternativa}</p>
                    <p><strong>Arquivo:</strong> ${info.arquivo}</p>
                </div>
                
                <div style="text-align: center;">
                    <button class="btn btn-primary" onclick="closeModal()">
                        <i class="fas fa-check"></i> Entendi
                    </button>
                </div>
            </div>
        `;
        
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modalTitle');
        const modalBody = document.getElementById('modalBody');
        
        modalTitle.textContent = 'Arquivo Access - Processamento Limitado';
        modalBody.innerHTML = modalContent;
        modal.style.display = 'block';
        return;
    }
    
    const modalContent = `
        <div style="padding: 2rem;">
            <h3 style="text-align: center; margin-bottom: 2rem;">
                <i class="fas fa-database"></i> Arquivo Access Processado: ${fileName}
            </h3>
            
            <div style="background: #e8f5e8; padding: 1rem; border-radius: 8px; margin-bottom: 2rem;">
                <p><strong>✅ Arquivo processado com sucesso!</strong></p>
                <p>Encontradas ${Object.keys(data).length} tabelas no banco de dados.</p>
            </div>
            
            <div style="margin-bottom: 2rem;">
                <h4>Opções disponíveis:</h4>
                <div style="display: flex; gap: 1rem; margin-top: 1rem;">
                    <button class="btn btn-success" onclick="convertAccdbToExcelFromData('${fileName}', ${JSON.stringify(data).replace(/"/g, '&quot;')})">
                        <i class="fas fa-file-excel"></i> Converter para Excel
                    </button>
                    <button class="btn btn-primary" onclick="processAccdbData(${JSON.stringify(data).replace(/"/g, '&quot;')})">
                        <i class="fas fa-upload"></i> Importar Dados
                    </button>
                </div>
            </div>
            
            <div style="max-height: 400px; overflow-y: auto;">
                <h4>Tabelas encontradas:</h4>
                <div style="display: grid; gap: 1rem;">
                    ${Object.entries(data).map(([tableName, tableData]) => `
                        <div style="border: 1px solid #ddd; border-radius: 8px; padding: 1rem;">
                            <h5 style="margin: 0 0 0.5rem 0; color: #2196f3;">
                                <i class="fas fa-table"></i> ${tableName}
                            </h5>
                            ${Array.isArray(tableData) ? 
                                `<p style="margin: 0; color: #666;">${tableData.length} registros encontrados</p>` :
                                `<p style="margin: 0; color: #f44336;">Erro: ${tableData.error}</p>`
                            }
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = 'Arquivo Access Processado';
    modalBody.innerHTML = modalContent;
    modal.style.display = 'block';
}

async function convertAccdbToExcel(file) {
    if (!file) return;
    
    try {
        showImportProgress('Convertendo arquivo .accdb para Excel...');
        
        const formData = new FormData();
        formData.append('accdbFile', file);
        
        const response = await fetch('/api/convert-accdb-to-excel', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao converter arquivo para Excel');
        }
        
        // Criar blob e fazer download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name.replace('.accdb', '_convertido.xlsx');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        hideImportProgress();
        alert('Arquivo Excel gerado com sucesso!\n\nSe o arquivo estiver vazio, siga as instruções na primeira planilha.');
        
    } catch (error) {
        hideImportProgress();
        console.error('Erro ao converter arquivo para Excel:', error);
        alert('Erro ao converter para Excel: ' + error.message + '\n\nUse o Microsoft Access para converter manualmente.');
    }
}

async function convertAccdbToExcelFromData(fileName, data) {
    try {
        showImportProgress('Convertendo para Excel...');
        
        const response = await fetch('/api/convert-to-excel', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                data: data,
                fileName: fileName
            })
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Erro ao converter para Excel');
        }
        
        // Criar blob e fazer download
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName.replace('.accdb', '.xlsx');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        hideImportProgress();
        alert('Arquivo Excel gerado com sucesso!');
        
    } catch (error) {
        hideImportProgress();
        console.error('Erro ao converter para Excel:', error);
        alert('Erro ao converter para Excel: ' + error.message);
    }
}

function processAccdbData(data) {
    const modalContent = `
        <div style="padding: 2rem;">
            <h3 style="text-align: center; margin-bottom: 2rem;">
                <i class="fas fa-upload"></i> Importar Dados do Access
            </h3>
            
            <div style="background: #fff3cd; padding: 1rem; border-radius: 8px; margin-bottom: 2rem;">
                <p><strong>⚠️ Atenção:</strong> Selecione quais tabelas deseja importar e mapeie as colunas corretamente.</p>
            </div>
            
            <div style="max-height: 500px; overflow-y: auto;">
                ${Object.entries(data).map(([tableName, tableData], index) => `
                    <div style="border: 1px solid #ddd; border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                        <div style="display: flex; align-items: center; margin-bottom: 1rem;">
                            <input type="checkbox" id="table_${index}" style="margin-right: 0.5rem;">
                            <label for="table_${index}" style="font-weight: bold; color: #2196f3;">
                                <i class="fas fa-table"></i> ${tableName}
                            </label>
                        </div>
                        
                        ${Array.isArray(tableData) && tableData.length > 0 ? `
                            <div style="margin-left: 2rem;">
                                <p style="margin: 0.5rem 0; color: #666;">${tableData.length} registros</p>
                                <div style="font-size: 0.9em; color: #666;">
                                    <strong>Colunas:</strong> ${Object.keys(tableData[0]).join(', ')}
                                </div>
                                
                                <div style="margin-top: 1rem;">
                                    <label>Mapear para módulo:</label>
                                    <select id="module_${index}" style="margin-left: 0.5rem; padding: 0.25rem;">
                                        <option value="">Selecione...</option>
                                        <option value="fleet">Frota</option>
                                        <option value="drivers">Motoristas</option>
                                        <option value="maintenance">Manutenções</option>
                                        <option value="fuel">Abastecimentos</option>
                                        <option value="entries">Entrada/Saída</option>
                                    </select>
                                </div>
                            </div>
                        ` : `
                            <div style="margin-left: 2rem; color: #f44336;">
                                <p>Erro: ${tableData.error || 'Dados não disponíveis'}</p>
                            </div>
                        `}
                    </div>
                `).join('')}
            </div>
            
            <div style="text-align: center; margin-top: 2rem;">
                <button class="btn btn-primary" onclick="executeAccdbImport(${JSON.stringify(data).replace(/"/g, '&quot;')})">
                    <i class="fas fa-upload"></i> Importar Selecionados
                </button>
            </div>
        </div>
    `;
    
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    
    modalTitle.textContent = 'Importar Dados do Access';
    modalBody.innerHTML = modalContent;
    modal.style.display = 'block';
}

function executeAccdbImport(data) {
    const selectedTables = [];
    
    // Coletar tabelas selecionadas
    Object.keys(data).forEach((tableName, index) => {
        const checkbox = document.getElementById(`table_${index}`);
        const moduleSelect = document.getElementById(`module_${index}`);
        
        if (checkbox && checkbox.checked && moduleSelect && moduleSelect.value) {
            selectedTables.push({
                tableName: tableName,
                module: moduleSelect.value,
                data: data[tableName]
            });
        }
    });
    
    if (selectedTables.length === 0) {
        alert('Selecione pelo menos uma tabela para importar.');
        return;
    }
    
    // Fechar modal atual
    closeModal();
    
    // Processar importação
    showImportProgress('Importando dados do Access...');
    
    let importedCount = 0;
    let errorCount = 0;
    
    selectedTables.forEach((table, index) => {
        try {
            if (Array.isArray(table.data)) {
                // Mapear dados para o formato esperado pelo sistema
                const mappedData = mapAccdbDataToSystem(table.data, table.module);
                
                // Importar dados
                importMappedData(table.module, mappedData);
                importedCount += table.data.length;
            }
        } catch (error) {
            console.error(`Erro ao importar tabela ${table.tableName}:`, error);
            errorCount++;
        }
    });
    
    hideImportProgress();
    
    const message = `Importação concluída!\n\n` +
                   `✅ ${importedCount} registros importados\n` +
                   `❌ ${errorCount} tabelas com erro\n\n` +
                   `Os dados foram importados para os módulos selecionados.`;
    
    alert(message);
    
    // Recarregar dados das tabelas
    loadTableData('fleet');
    loadTableData('drivers');
    loadTableData('maintenance');
    loadTableData('fuel');
    loadTableData('entries');
}

function mapAccdbDataToSystem(data, module) {
    // Mapear colunas do Access para o formato do sistema
    const mappings = {
        fleet: {
            plate: ['placa', 'plate', 'veiculo', 'vehicle'],
            model: ['modelo', 'model'],
            brand: ['marca', 'brand', 'fabricante'],
            year: ['ano', 'year', 'anofabricacao'],
            capacity: ['capacidade', 'capacity', 'carga']
        },
        drivers: {
            name: ['nome', 'name', 'motorista', 'driver'],
            cpf: ['cpf', 'documento', 'document'],
            license_number: ['cnh', 'licenca', 'license', 'licencanumber'],
            license_category: ['categoria', 'category', 'categoriacnh'],
            phone: ['telefone', 'phone', 'celular'],
            email: ['email', 'e-mail', 'mail']
        },
        maintenance: {
            vehicle: ['veiculo', 'vehicle', 'placa', 'plate'],
            description: ['descricao', 'description', 'servico', 'service'],
            cost: ['custo', 'cost', 'valor', 'value'],
            date: ['data', 'date', 'datamanutencao'],
            type: ['tipo', 'type', 'tipomanutencao']
        },
        fuel: {
            vehicle: ['veiculo', 'vehicle', 'placa', 'plate'],
            driver: ['motorista', 'driver', 'nome', 'name'],
            liters: ['litros', 'liters', 'quantidade', 'quantity'],
            cost_per_liter: ['precolitro', 'costperliter', 'preco', 'price'],
            date: ['data', 'date', 'dataabastecimento'],
            fuel_type: ['tipocombustivel', 'fueltype', 'tipo', 'type']
        },
        entries: {
            vehicle: ['veiculo', 'vehicle', 'placa', 'plate'],
            driver: ['motorista', 'driver', 'nome', 'name'],
            type: ['tipo', 'type', 'entrada', 'saida'],
            date: ['data', 'date', 'datahora', 'datetime'],
            notes: ['observacoes', 'notes', 'obs', 'observacao']
        }
    };
    
    const mapping = mappings[module];
    if (!mapping) return data;
    
    return data.map(row => {
        const mappedRow = {};
        
        Object.entries(mapping).forEach(([systemField, possibleNames]) => {
            for (const possibleName of possibleNames) {
                if (row.hasOwnProperty(possibleName)) {
                    mappedRow[systemField] = row[possibleName];
                    break;
                }
            }
        });
        
        return mappedRow;
    });
}

function importMappedData(module, data) {
    // Importar dados mapeados para o sistema
    switch (module) {
        case 'fleet':
            data.forEach(item => {
                if (item.plate && item.model && item.brand) {
                    addFleetItem(item.plate, item.model, item.brand, item.year || '', item.capacity || '');
                }
            });
            break;
        case 'drivers':
            data.forEach(item => {
                if (item.name && item.cpf && item.license_number) {
                    addDriverItem(item.name, item.cpf, item.license_number, item.license_category || '', item.phone || '', item.email || '');
                }
            });
            break;
        case 'maintenance':
            data.forEach(item => {
                if (item.vehicle && item.description && item.cost) {
                    addMaintenanceItem(item.vehicle, item.description, parseFloat(item.cost), item.date || new Date().toISOString().split('T')[0], item.type || 'Preventiva');
                }
            });
            break;
        case 'fuel':
            data.forEach(item => {
                if (item.vehicle && item.driver && item.liters && item.cost_per_liter) {
                    addFuelItem(item.vehicle, item.driver, parseFloat(item.liters), parseFloat(item.cost_per_liter), item.date || new Date().toISOString().split('T')[0], item.fuel_type || 'Gasolina');
                }
            });
            break;
        case 'entries':
            data.forEach(item => {
                if (item.vehicle && item.driver && item.type) {
                    addEntryItem(item.vehicle, item.driver, item.type, item.date || new Date().toISOString(), item.notes || '');
                }
            });
            break;
    }
}
