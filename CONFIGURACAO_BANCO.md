# 🗄️ Configuração do Banco de Dados MySQL

## 📋 Pré-requisitos

1. **MySQL Server** instalado no servidor
2. **Node.js** versão 16 ou superior
3. **NPM** ou **Yarn** para gerenciar dependências

## 🚀 Passo a Passo

### 1. Instalar MySQL Server

#### Windows:
```bash
# Baixar MySQL Installer do site oficial
# https://dev.mysql.com/downloads/installer/
```

#### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

#### macOS:
```bash
brew install mysql
brew services start mysql
```

### 2. Criar Banco de Dados

```sql
-- Conectar ao MySQL
mysql -u root -p

-- Criar banco de dados
CREATE DATABASE logistica_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Criar usuário (opcional, mas recomendado)
CREATE USER 'logistica_user'@'localhost' IDENTIFIED BY 'sua_senha_aqui';
GRANT ALL PRIVILEGES ON logistica_db.* TO 'logistica_user'@'localhost';
FLUSH PRIVILEGES;

-- Verificar se foi criado
SHOW DATABASES;
```

### 3. Configurar Variáveis de Ambiente

Copie o arquivo `env.example` para `.env`:

```bash
cp env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Configurações do Servidor
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_NAME=logistica_db
DB_USER=logistica_user
DB_PASSWORD=sua_senha_aqui

# Configurações de Segurança
JWT_SECRET=sua_chave_secreta_aqui
JWT_EXPIRES_IN=24h

# Configurações de Upload
MAX_FILE_SIZE=52428800
UPLOAD_PATH=./uploads

# Configurações de Log
LOG_LEVEL=info
```

### 4. Instalar Dependências

```bash
npm install
```

### 5. Iniciar o Sistema

```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 🔧 Configurações Avançadas

### Configurar MySQL para Produção

Edite o arquivo `/etc/mysql/mysql.conf.d/mysqld.cnf`:

```ini
[mysqld]
# Configurações de performance
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
innodb_flush_log_at_trx_commit = 2

# Configurações de conexão
max_connections = 200
wait_timeout = 600
interactive_timeout = 600

# Configurações de segurança
bind-address = 127.0.0.1
```

### Backup Automático

Criar script de backup:

```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup/mysql"
DB_NAME="logistica_db"
DB_USER="logistica_user"
DB_PASS="sua_senha_aqui"

mkdir -p $BACKUP_DIR
mysqldump -u $DB_USER -p$DB_PASS $DB_NAME > $BACKUP_DIR/backup_$DATE.sql

# Manter apenas os últimos 7 backups
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
```

### Configurar Cron para Backup

```bash
# Editar crontab
crontab -e

# Adicionar linha para backup diário às 2h da manhã
0 2 * * * /caminho/para/backup.sh
```

## 🛠️ Solução de Problemas

### Erro de Conexão

```bash
# Verificar se MySQL está rodando
sudo systemctl status mysql

# Reiniciar MySQL
sudo systemctl restart mysql

# Verificar porta
sudo netstat -tlnp | grep 3306
```

### Erro de Permissão

```sql
-- Conectar como root
mysql -u root -p

-- Verificar usuários
SELECT User, Host FROM mysql.user;

-- Recriar usuário se necessário
DROP USER 'logistica_user'@'localhost';
CREATE USER 'logistica_user'@'localhost' IDENTIFIED BY 'nova_senha';
GRANT ALL PRIVILEGES ON logistica_db.* TO 'logistica_user'@'localhost';
FLUSH PRIVILEGES;
```

### Erro de Charset

```sql
-- Verificar charset do banco
SHOW CREATE DATABASE logistica_db;

-- Recriar banco com charset correto
DROP DATABASE logistica_db;
CREATE DATABASE logistica_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 📊 Monitoramento

### Verificar Status do Banco

```sql
-- Verificar processos ativos
SHOW PROCESSLIST;

-- Verificar tamanho do banco
SELECT 
    table_schema AS 'Database',
    ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema = 'logistica_db'
GROUP BY table_schema;
```

### Logs do MySQL

```bash
# Ver logs de erro
sudo tail -f /var/log/mysql/error.log

# Ver logs de consultas (se habilitado)
sudo tail -f /var/log/mysql/mysql.log
```

## 🔒 Segurança

### Configurações Recomendadas

1. **Alterar senha padrão do root**
2. **Criar usuário específico para a aplicação**
3. **Limitar acesso por IP se necessário**
4. **Configurar firewall**
5. **Manter MySQL atualizado**

### Firewall (UFW - Ubuntu)

```bash
# Permitir apenas conexões locais
sudo ufw allow from 127.0.0.1 to any port 3306
sudo ufw deny 3306
```

## 📈 Performance

### Índices Recomendados

```sql
-- Índices para melhor performance
CREATE INDEX idx_fleet_plate ON fleet(plate);
CREATE INDEX idx_drivers_cpf ON drivers(cpf);
CREATE INDEX idx_maintenance_date ON maintenance(date);
CREATE INDEX idx_fuel_date ON fuel(date);
CREATE INDEX idx_entries_date ON entries(date);
```

### Configurações de Pool

O sistema já está configurado com pool de conexões otimizado:

```javascript
pool: {
    max: 5,        // Máximo de conexões
    min: 0,        // Mínimo de conexões
    acquire: 30000, // Timeout para adquirir conexão
    idle: 10000    // Timeout para conexão ociosa
}
```

## ✅ Verificação Final

Após a configuração, teste:

1. **Conexão com banco**: `npm start`
2. **Acesso à aplicação**: `http://localhost:3000`
3. **Status da API**: `http://localhost:3000/status`
4. **Health check**: `http://localhost:3000/health`

Se tudo estiver funcionando, você verá:

```json
{
  "status": "online",
  "message": "Sistema de Gestão de Logística funcionando!",
  "database": "connected",
  "environment": "production",
  "version": "1.0.0"
}
```

## 🆘 Suporte

Se encontrar problemas:

1. Verifique os logs do servidor
2. Verifique os logs do MySQL
3. Teste a conexão manualmente
4. Verifique as configurações do `.env`

---

**🎉 Parabéns! Seu sistema está pronto para produção!**
