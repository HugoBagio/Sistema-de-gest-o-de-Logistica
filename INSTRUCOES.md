# 🚀 Sistema de Gestão de Logística - Instruções Rápidas

## 📋 Como Iniciar o Sistema

### Opção 1: Arquivo Batch (Mais Fácil)
1. **Duplo clique** no arquivo `start.bat`
2. Aguarde a instalação das dependências (primeira vez)
3. O sistema abrirá automaticamente no navegador

### Opção 2: Linha de Comando
```bash
npm install
npm start
```

## 🌐 Acessos Disponíveis

- **Rede Local**: `http://192.168.2.15:3000`
- **Local**: `http://localhost:3000`

## 📱 Funcionalidades Principais

### 🚛 Gestão de Frota
- Cadastrar veículos (placa, modelo, marca, ano, capacidade)
- Editar e excluir veículos
- Visualizar status (ativo/inativo)

### 👨‍💼 Gestão de Motoristas
- Cadastrar motoristas (nome, CPF, CNH, categoria, telefone, email)
- Editar e excluir motoristas
- Visualizar status (ativo/inativo)

### 🔧 Gestão de Manutenções
- Registrar manutenções (veículo, descrição, custo, data, tipo)
- Tipos: Preventiva ou Corretiva
- Status: Concluída ou Pendente

### ⛽ Gestão de Abastecimentos
- Registrar abastecimentos (veículo, motorista, litros, preço, data)
- Tipos de combustível: Diesel, Gasolina, Etanol
- Cálculo automático do custo total

### 🚪 Controle de Entrada/Saída
- Registrar entrada e saída de veículos
- Data e hora automática
- Observações opcionais

### 📊 Exportação de Dados
- Exportar dados individuais para Excel
- Exportar todos os dados em uma planilha
- Múltiplas abas organizadas

## 🎯 Dashboard

O dashboard mostra em tempo real:
- **Total de veículos** cadastrados
- **Total de motoristas** ativos
- **Manutenções** realizadas no mês
- **Abastecimentos** realizados no mês
- **Relógio digital** atualizado

## 🔧 Comandos Úteis

```bash
# Verificar status do servidor
curl http://192.168.2.15:3000/status

# Parar o servidor
Ctrl + C

# Modo desenvolvimento (auto-reload)
npm run dev
```

## 📁 Estrutura de Arquivos

```
📁 Sistema de Gestão de Logística/
├── 📄 index.html          # Interface principal
├── 📄 style.css           # Estilos CSS
├── 📄 app.js              # Lógica JavaScript
├── 📄 server.js           # Servidor Node.js
├── 📄 package.json        # Configurações do projeto
├── 📄 start.bat           # Inicializador automático
├── 📄 README.md           # Documentação completa
└── 📄 INSTRUCOES.md       # Este arquivo
```

## ⚠️ Requisitos

- **Node.js** instalado (versão 14 ou superior)
- **Navegador moderno** (Chrome, Firefox, Edge, Safari)
- **Conexão de rede** para acesso via IP

## 🆘 Solução de Problemas

### Erro: "Node.js não encontrado"
- Baixe e instale o Node.js em: https://nodejs.org/
- Escolha a versão LTS

### Erro: "Porta 3000 em uso"
- Feche outros programas que usem a porta 3000
- Ou altere a porta no arquivo `server.js`

### Sistema não carrega
- Verifique se o servidor está rodando
- Acesse: `http://192.168.2.15:3000/status`
- Reinicie o servidor se necessário

### Dados não salvam
- O sistema usa SQLite no navegador
- Dados são mantidos durante a sessão
- Para persistência, considere um backend

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique se todos os requisitos estão atendidos
2. Consulte o arquivo `README.md` para documentação completa
3. Reinicie o servidor se necessário

---

**Sistema funcionando em: http://192.168.2.15:3000** 🎉
