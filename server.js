const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Importar configurações
const { testConnection, syncDatabase } = require('./config/database');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';

// Configurações de segurança
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// Configurar CORS
app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? false : true,
    credentials: true
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // limite de 100 requests por IP
    message: {
        error: 'Muitas requisições. Tente novamente em alguns minutos.'
    }
});
app.use('/api/', limiter);

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rotas da API
app.use('/api', apiRoutes);

// Rota principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Rota para verificar status do servidor
app.get('/status', async (req, res) => {
    try {
        const dbStatus = await testConnection();
        res.json({
            status: 'online',
            message: 'Sistema de Gestão de Logística funcionando!',
            timestamp: new Date().toISOString(),
            database: dbStatus ? 'connected' : 'disconnected',
            environment: process.env.NODE_ENV || 'development',
            version: '1.0.0'
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: 'Erro ao verificar status',
            error: error.message
        });
    }
});

// Rota para health check
app.get('/health', (req, res) => {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Tratamento de erros
app.use((err, req, res, next) => {
    console.error('Erro no servidor:', err);
    
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ 
            error: 'Dados inválidos enviados',
            details: 'Verifique o formato dos dados'
        });
    }
    
    res.status(500).json({ 
        error: 'Erro interno do servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
    });
});

// Tratamento de rotas não encontradas
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Página não encontrada',
        path: req.path,
        method: req.method
    });
});

// Função para inicializar o servidor
async function startServer() {
    try {
        // Testar conexão com banco de dados
        console.log('🔍 Testando conexão com banco de dados...');
        const dbConnected = await testConnection();
        
        if (!dbConnected) {
            console.log('⚠️ Aviso: Banco de dados não conectado. O sistema funcionará com dados locais.');
        } else {
            // Sincronizar modelos com banco
            console.log('🔄 Sincronizando banco de dados...');
            await syncDatabase();
        }
        
        // Iniciar servidor
        app.listen(PORT, HOST, () => {
            console.log('🚀 Sistema de Gestão de Logística iniciado!');
            console.log(`📱 Servidor rodando em: http://${HOST}:${PORT}`);
            console.log(`🌐 Acesso local: http://localhost:${PORT}`);
            console.log(`⏰ Iniciado em: ${new Date().toLocaleString('pt-BR')}`);
            console.log(`🔧 Ambiente: ${process.env.NODE_ENV || 'development'}`);
            console.log(`💾 Banco de dados: ${dbConnected ? '✅ Conectado' : '❌ Desconectado'}`);
            console.log('📋 Para parar o servidor, pressione Ctrl+C');
            console.log('📊 API disponível em: /api');
            console.log('🔍 Status do servidor: /status');
        });
        
    } catch (error) {
        console.error('❌ Erro ao iniciar servidor:', error);
        process.exit(1);
    }
}

// Tratamento de sinais para encerramento gracioso
process.on('SIGINT', () => {
    console.log('\n🛑 Encerrando servidor...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n🛑 Servidor recebeu sinal de término...');
    process.exit(0);
});

// Iniciar servidor
startServer();
