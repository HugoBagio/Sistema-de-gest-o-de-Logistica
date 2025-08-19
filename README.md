# Sistema de Gestão de Logística

Um sistema completo de gestão de logística desenvolvido em HTML, CSS e JavaScript com banco de dados SQLite3.

## 🚀 Como Executar

### Opção 1: Servidor Local (Recomendado)
Para acessar o sistema via `http://192.168.2.15:3000`:

1. **Instalar Node.js** (se não tiver):
   - Baixe em: https://nodejs.org/
   - Instale a versão LTS

2. **Iniciar o servidor**:
   ```bash
   # Duplo clique no arquivo start.bat
   # OU via linha de comando:
   npm install
   npm start
   ```

3. **Acessar o sistema**:
   - Abra o navegador
   - Acesse: `http://192.168.2.15:3000`
   - Ou localmente: `http://localhost:3000`

### Opção 2: Arquivo Local
- Duplo clique no arquivo `index.html`
- Funciona offline, mas sem acesso via rede

## 🚀 Funcionalidades

### 📊 Dashboard
- **Relógio digital** em tempo real no canto superior direito
- **Cards informativos** com estatísticas da frota:
  - Total de veículos cadastrados
  - Total de motoristas ativos
  - Manutenções realizadas no mês
  - Abastecimentos realizados no mês

### 🚛 Gestão de Frota
- Cadastro de veículos com:
  - Placa
  - Modelo
  - Marca
  - Ano
  - Capacidade (kg)
  - Status (ativo/inativo)
- Edição e exclusão de veículos
- Busca por placa, modelo ou marca

### 👨‍💼 Gestão de Motoristas
- Cadastro de motoristas com:
  - Nome completo
  - CPF
  - Número da CNH
  - Categoria da CNH (A, B, C, D, E)
  - Telefone
  - E-mail
  - Status (ativo/inativo)
- Edição e exclusão de motoristas
- Busca por nome, CPF ou CNH

### 🔧 Gestão de Manutenções
- Registro de manutenções com:
  - Veículo
  - Descrição do serviço
  - Custo
  - Data
  - Tipo (preventiva/corretiva)
  - Status (concluída/pendente)
- Edição e exclusão de manutenções
- Busca por descrição

### ⛽ Gestão de Abastecimentos
- Registro de abastecimentos com:
  - Veículo
  - Motorista
  - Litros abastecidos
  - Preço por litro
  - Custo total (calculado automaticamente)
  - Data
  - Tipo de combustível (diesel/gasolina/etanol)
- Edição e exclusão de abastecimentos
- Busca por veículo

### 🚪 Controle de Entrada/Saída
- Registro de entrada e saída de veículos com:
  - Veículo
  - Motorista
  - Tipo (entrada/saída)
  - Data e hora
  - Observações
- Edição e exclusão de registros
- Busca por veículo

### 📊 Exportação de Dados
- Exportação para Excel (.xlsx) de:
  - Frota
  - Motoristas
  - Manutenções
  - Abastecimentos
  - Entrada/Saída
  - Todos os dados (múltiplas abas)

### 📥 Importação de Dados
- Importação de dados de planilhas Excel (.xlsx, .xlsm) e CSV
- **🆕 Suporte completo para arquivos .accdb (Microsoft Access)**
- Suporte para importação individual por módulo ou importação completa
- Atualização automática de registros duplicados baseada em identificadores únicos
- Validação de dados durante a importação
- **Recursos avançados para .accdb:**
  - Detecção automática de todas as tabelas do banco Access
  - Conversão direta para Excel (.xlsx)
  - Mapeamento inteligente de colunas
  - Seleção seletiva de tabelas para importação

## 🛠️ Tecnologias Utilizadas

- **HTML5** - Estrutura da página
- **CSS3** - Estilização com design moderno estilo Proxmox
- **JavaScript (ES6+)** - Lógica do sistema
- **SQLite3** - Banco de dados local (via sql.js)
- **SheetJS (XLSX)** - Exportação e importação de dados Excel
- **Node-ADODB** - Leitura de arquivos Microsoft Access (.accdb)
- **Multer** - Upload de arquivos
- **Font Awesome** - Ícones
- **Node.js + Express** - Servidor web

## 🎨 Design

O sistema possui uma interface moderna e limpa inspirada no Proxmox, com:
- Gradientes coloridos
- Efeitos de glassmorphism
- Animações suaves
- Layout responsivo
- Cards informativos
- Modais elegantes

## 📱 Responsividade

O sistema é totalmente responsivo e funciona em:
- Desktop
- Tablet
- Smartphone

## 💾 Banco de Dados

- **SQLite3** rodando no navegador (via sql.js)
- **Dados persistentes** durante a sessão
- **Dados de exemplo** carregados automaticamente na primeira execução
- **Tabelas relacionais** com chaves estrangeiras
- **Fallback para localStorage** se SQLite falhar

## 📋 Estrutura do Banco

### Tabela `fleet`
- id (PRIMARY KEY)
- plate (UNIQUE)
- model
- brand
- year
- capacity
- status
- created_at

### Tabela `drivers`
- id (PRIMARY KEY)
- name
- cpf (UNIQUE)
- license_number
- license_category
- phone
- email
- status
- created_at

### Tabela `maintenance`
- id (PRIMARY KEY)
- fleet_id (FOREIGN KEY)
- description
- cost
- date
- type
- status
- created_at

### Tabela `fuel`
- id (PRIMARY KEY)
- fleet_id (FOREIGN KEY)
- driver_id (FOREIGN KEY)
- liters
- cost_per_liter
- total_cost
- date
- fuel_type
- created_at

### Tabela `entries`
- id (PRIMARY KEY)
- fleet_id (FOREIGN KEY)
- driver_id (FOREIGN KEY)
- type
- date
- notes
- created_at

## 🔧 Funcionalidades Avançadas

### Busca Inteligente
- Busca em tempo real nas tabelas
- Filtros por diferentes campos
- Resultados instantâneos

### Validação de Dados
- Campos obrigatórios
- Validação de formatos
- Mensagens de erro amigáveis

### Cálculos Automáticos
- Custo total de abastecimentos
- Estatísticas do dashboard
- Relatórios em tempo real

### Exportação Completa
- Múltiplos formatos
- Dados formatados
- Múltiplas abas no Excel

## 🎯 Benefícios

- **Simplicidade**: Interface intuitiva e fácil de usar
- **Eficiência**: Todas as operações em um só lugar
- **Confiabilidade**: Banco de dados robusto
- **Flexibilidade**: Exportação de dados para análise
- **Modernidade**: Design atual e responsivo
- **Acessibilidade**: Sem necessidade de login ou instalação
- **Rede**: Acesso via IP da rede local

## 📝 Notas Importantes

- Os dados são mantidos apenas durante a sessão do navegador
- Para persistência permanente, considere implementar um backend
- O sistema funciona offline após o carregamento inicial
- Compatível com todos os navegadores modernos
- Acesso via rede local: `http://192.168.2.15:3000`

## 🔮 Próximas Funcionalidades

- Backup e restauração de dados
- Relatórios gráficos
- Notificações de manutenção
- Controle de quilometragem
- Gestão de rotas
- Integração com APIs externas

## 🚀 Comandos Úteis

```bash
# Instalar dependências
npm install

# Iniciar servidor
npm start

# Modo desenvolvimento (auto-reload)
npm run dev

# Verificar status do servidor
curl http://192.168.2.15:3000/status
```

---

**Desenvolvido com ❤️ para facilitar a gestão logística**
