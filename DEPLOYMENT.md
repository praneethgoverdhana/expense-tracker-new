# Expense Tracker - Deployment Guide

Complete guide for deploying the Expense Tracker application on self-hosted servers using Docker.

**Version:** 1.0.0
**Last Updated:** 2025-11-03

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Deployment Options](#deployment-options)
- [Configuration](#configuration)
- [SSL Setup](#ssl-setup)
- [Monitoring](#monitoring)
- [Backup & Restore](#backup--restore)
- [Troubleshooting](#troubleshooting)
- [Security Best Practices](#security-best-practices)

---

## Prerequisites

### System Requirements
- **OS:** Linux (Ubuntu 20.04+, Debian 11+, CentOS 8+) or Windows Server
- **RAM:** Minimum 512MB, Recommended 1GB+
- **CPU:** 1 core minimum, 2+ cores recommended
- **Disk Space:** 2GB minimum (for Docker images and data)
- **Network:** Open ports 80 (HTTP) and/or 443 (HTTPS)

### Software Requirements
- **Docker:** Version 20.10+ ([Installation Guide](https://docs.docker.com/engine/install/))
- **Docker Compose:** Version 2.0+ ([Installation Guide](https://docs.docker.com/compose/install/))
- **Git:** For cloning the repository (optional)

### Check Prerequisites

```bash
# Check Docker version
docker --version
# Expected: Docker version 20.10.0 or higher

# Check Docker Compose version
docker compose version
# Expected: Docker Compose version v2.0.0 or higher

# Verify Docker is running
docker ps
# Should show container list (may be empty)
```

---

## Quick Start

### Option 1: Deploy with Direct Access (Port 3000)

1. **Clone the repository** (or copy files to server)
   ```bash
   git clone https://github.com/yourusername/expense-tracker.git
   cd expense-tracker
   ```

2. **Build and start the application**
   ```bash
   docker compose up -d
   ```

3. **Verify deployment**
   ```bash
   docker compose ps
   docker compose logs -f expense-tracker
   ```

4. **Access the application**
   ```
   http://your-server-ip:3000
   ```

### Option 2: Deploy with Nginx Reverse Proxy (Port 80/443)

1. **Clone and configure**
   ```bash
   git clone https://github.com/yourusername/expense-tracker.git
   cd expense-tracker
   ```

2. **Configure Nginx** (see [Nginx Configuration](#nginx-configuration) below)

3. **Start with Nginx profile**
   ```bash
   docker compose --profile with-nginx up -d
   ```

4. **Access the application**
   ```
   http://your-domain.com
   ```

---

## Deployment Options

### Deployment 1: Standalone Next.js (Recommended for Simple Setup)

**Ports:** 3000
**Use Case:** Small deployments, internal networks, development

```bash
# Start
docker compose up -d expense-tracker

# Stop
docker compose stop expense-tracker

# View logs
docker compose logs -f expense-tracker

# Restart
docker compose restart expense-tracker
```

**Access:** `http://server-ip:3000`

**Pros:**
- Simple setup
- Fast deployment
- No additional configuration

**Cons:**
- No SSL/HTTPS
- Port 3000 may be blocked by firewalls
- No domain support

### Deployment 2: With Nginx Reverse Proxy (Recommended for Production)

**Ports:** 80, 443
**Use Case:** Production deployments, custom domains, SSL certificates

```bash
# Start with Nginx
docker compose --profile with-nginx up -d

# Check status
docker compose ps

# View logs
docker compose logs -f nginx
docker compose logs -f expense-tracker
```

**Access:** `http://your-domain.com` or `https://your-domain.com`

**Pros:**
- SSL/HTTPS support
- Custom domain
- Standard ports (80/443)
- Better security headers
- Caching and compression

**Cons:**
- Slightly more complex setup
- Requires domain and SSL certificates

---

## Configuration

### Environment Variables

The application uses environment variables for configuration. Default values are set in the Dockerfile and docker-compose.yml.

**Available Variables:**

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `production` | Node environment |
| `PORT` | `3000` | Application port |
| `HOSTNAME` | `0.0.0.0` | Host address |

**Custom Configuration:**

Create a `.env` file in the root directory:

```env
# .env
NODE_ENV=production
PORT=3000
HOSTNAME=0.0.0.0
```

Update docker-compose.yml to use the .env file:

```yaml
services:
  expense-tracker:
    env_file:
      - .env
```

### Nginx Configuration

1. **Edit domain name**
   ```bash
   nano nginx/conf.d/expense-tracker.conf
   ```

   Replace `expense-tracker.example.com` with your domain:
   ```nginx
   server_name your-domain.com www.your-domain.com;
   ```

2. **Configure SSL certificates** (see [SSL Setup](#ssl-setup) below)

3. **Adjust security headers** (optional)
   ```nginx
   add_header Content-Security-Policy "default-src 'self' 'unsafe-inline';" always;
   ```

---

## SSL Setup

### Option 1: Let's Encrypt (Recommended - Free SSL)

1. **Install Certbot**
   ```bash
   # Ubuntu/Debian
   sudo apt-get update
   sudo apt-get install certbot python3-certbot-nginx

   # CentOS/RHEL
   sudo yum install certbot python3-certbot-nginx
   ```

2. **Stop Nginx temporarily**
   ```bash
   docker compose stop nginx
   ```

3. **Obtain certificate**
   ```bash
   sudo certbot certonly --standalone \
     -d your-domain.com \
     -d www.your-domain.com \
     --email your-email@example.com \
     --agree-tos
   ```

4. **Copy certificates to project**
   ```bash
   sudo mkdir -p nginx/ssl
   sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem nginx/ssl/
   sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem nginx/ssl/
   sudo chmod 644 nginx/ssl/*
   ```

5. **Update Nginx config**
   ```nginx
   ssl_certificate /etc/nginx/ssl/fullchain.pem;
   ssl_certificate_key /etc/nginx/ssl/privkey.pem;
   ```

6. **Restart Nginx**
   ```bash
   docker compose --profile with-nginx up -d
   ```

7. **Setup auto-renewal**
   ```bash
   # Test renewal
   sudo certbot renew --dry-run

   # Add cron job
   sudo crontab -e
   # Add this line:
   0 12 * * * /usr/bin/certbot renew --quiet --post-hook "docker compose restart nginx"
   ```

### Option 2: Self-Signed Certificate (Development/Testing)

```bash
# Generate certificate
mkdir -p nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/privkey.pem \
  -out nginx/ssl/fullchain.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"

# Update permissions
chmod 644 nginx/ssl/*
```

**Note:** Browsers will show a security warning for self-signed certificates.

---

## Monitoring

### Check Application Status

```bash
# View all containers
docker compose ps

# Check health status
docker inspect --format='{{.State.Health.Status}}' expense-tracker-app

# View resource usage
docker stats expense-tracker-app

# View logs (last 100 lines)
docker compose logs --tail=100 expense-tracker

# Follow logs in real-time
docker compose logs -f expense-tracker
```

### Health Check Endpoint

The application includes a built-in health check:

```bash
# Test health check
curl http://localhost:3000/

# Expected response: HTTP 200 OK
```

### Log Files

**Application Logs:**
```bash
docker compose logs expense-tracker > app.log
```

**Nginx Logs** (if using Nginx):
```bash
# Access logs
docker compose exec nginx tail -f /var/log/nginx/expense-tracker-access.log

# Error logs
docker compose exec nginx tail -f /var/log/nginx/expense-tracker-error.log
```

---

## Backup & Restore

### Backup

Since this application uses IndexedDB (client-side storage), user data is stored in the browser. However, you should backup:

1. **Application Configuration**
   ```bash
   # Backup docker-compose.yml and configs
   tar -czf expense-tracker-config-backup-$(date +%Y%m%d).tar.gz \
     docker-compose.yml \
     nginx/ \
     .env
   ```

2. **User Data Export**
   - Users can export their data via Settings > Data Management > Export Data
   - Exported JSON files should be backed up by users

### Restore

1. **Restore Configuration**
   ```bash
   # Extract backup
   tar -xzf expense-tracker-config-backup-YYYYMMDD.tar.gz

   # Restart services
   docker compose down
   docker compose up -d
   ```

2. **Restore User Data**
   - Users import their JSON files via Settings > Data Management > Import Data

---

## Troubleshooting

### Issue: Container won't start

**Solution:**
```bash
# Check logs
docker compose logs expense-tracker

# Check for port conflicts
sudo netstat -tulpn | grep :3000

# Rebuild image
docker compose build --no-cache expense-tracker
docker compose up -d
```

### Issue: Application not accessible

**Solution:**
```bash
# Check if container is running
docker compose ps

# Check firewall
sudo ufw status
sudo ufw allow 3000/tcp

# Test locally
curl http://localhost:3000
```

### Issue: Nginx 502 Bad Gateway

**Solution:**
```bash
# Check if app container is running
docker compose ps expense-tracker

# Check nginx logs
docker compose logs nginx

# Verify network
docker network inspect expense-tracker-network

# Restart services
docker compose restart
```

### Issue: High memory usage

**Solution:**
```bash
# Check memory usage
docker stats expense-tracker-app

# Add memory limits to docker-compose.yml
services:
  expense-tracker:
    mem_limit: 512m
    mem_reservation: 256m
```

### Issue: SSL certificate errors

**Solution:**
```bash
# Verify certificate files
ls -la nginx/ssl/

# Check certificate validity
openssl x509 -in nginx/ssl/fullchain.pem -text -noout

# Renew Let's Encrypt certificate
sudo certbot renew

# Restart nginx
docker compose restart nginx
```

---

## Security Best Practices

### 1. Keep Docker Updated

```bash
# Update Docker
sudo apt-get update
sudo apt-get upgrade docker-ce docker-ce-cli containerd.io

# Update Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. Use Firewall

```bash
# Ubuntu/Debian (UFW)
sudo ufw enable
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw status

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --reload
```

### 3. Limit SSH Access

```bash
# Edit SSH config
sudo nano /etc/ssh/sshd_config

# Add these lines:
PermitRootLogin no
PasswordAuthentication no
AllowUsers your-username

# Restart SSH
sudo systemctl restart sshd
```

### 4. Regular Updates

```bash
# Create update script
cat > update.sh << 'EOF'
#!/bin/bash
cd /path/to/expense-tracker
docker compose pull
docker compose up -d
docker image prune -f
EOF

chmod +x update.sh

# Add to cron (weekly updates)
crontab -e
# Add: 0 3 * * 0 /path/to/expense-tracker/update.sh
```

### 5. Monitor Logs

```bash
# Setup log rotation
sudo nano /etc/logrotate.d/docker-containers

# Add:
/var/lib/docker/containers/*/*.log {
  rotate 7
  daily
  compress
  size=10M
  missingok
  delaycompress
  copytruncate
}
```

### 6. Use Strong Passwords

- Set strong passwords for server SSH access
- Use SSH keys instead of passwords
- Enable two-factor authentication (2FA) if possible

### 7. Regular Backups

```bash
# Automated backup script
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/expense-tracker"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup configs
tar -czf $BACKUP_DIR/config-$DATE.tar.gz \
  docker-compose.yml nginx/ .env

# Keep last 30 days
find $BACKUP_DIR -name "config-*.tar.gz" -mtime +30 -delete
EOF

chmod +x backup.sh

# Run daily
crontab -e
# Add: 0 2 * * * /path/to/expense-tracker/backup.sh
```

---

## Maintenance Commands

### Update Application

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker compose down
docker compose build --no-cache
docker compose up -d

# Clean up old images
docker image prune -f
```

### View Resource Usage

```bash
# Container stats
docker stats expense-tracker-app

# Disk usage
docker system df

# Clean up unused resources
docker system prune -a
```

### Database Check (Future Use)

Since this version uses client-side IndexedDB, no server-side database management is needed. For future versions with backend databases, see the relevant documentation.

---

## Advanced Configuration

### Custom Port

To run on a different port:

1. Edit `docker-compose.yml`:
   ```yaml
   ports:
     - "8080:3000"  # Change 3000 to your desired port
   ```

2. Restart:
   ```bash
   docker compose up -d
   ```

### Multiple Instances

To run multiple instances (load balancing):

1. Create multiple compose files:
   ```bash
   cp docker-compose.yml docker-compose-instance2.yml
   ```

2. Edit ports in each file:
   ```yaml
   # instance 1: port 3001
   # instance 2: port 3002
   ```

3. Start instances:
   ```bash
   docker compose -f docker-compose-instance1.yml up -d
   docker compose -f docker-compose-instance2.yml up -d
   ```

4. Configure Nginx upstream:
   ```nginx
   upstream expense_tracker_backend {
       server expense-tracker-1:3000;
       server expense-tracker-2:3000;
   }
   ```

---

## Support

For issues and questions:
- Check logs: `docker compose logs expense-tracker`
- Verify health: `docker inspect expense-tracker-app`
- Review documentation: See `README.md` and `TESTING_CHECKLIST.md`

---

**Last Updated:** 2025-11-03
**Version:** 1.0.0
