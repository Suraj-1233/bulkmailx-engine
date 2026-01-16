# 🚀 BulkMailX Deployment Guide

This guide will help you deploy **BulkMailX** on a Virtual Machine (VPS) like DigitalOcean Droplet, AWS EC2, or Google Cloud VM.

## 📋 Prerequisites
- A server running **Ubuntu 20.04 LTS** or **22.04 LTS**.
- Root access or sudo privileges.
- A domain name (e.g., `bulkmailx.io`) pointing to your server IP.

---

## 🛠️ Step 1: Server Preparation

SSH into your server:
```bash
ssh root@your_server_ip
```

Update packages and install Docker:
```bash
# Update system
apt update && apt upgrade -y

# Install Docker & Docker Compose
curl -fsSL https://get.docker.com | sh
```

---

## 📥 Step 2: Clone Repository

Clone your project from GitHub:
```bash
git clone https://github.com/Suraj-1233/bulkmailx-engine.git
cd bulkmailx-engine
```

---

## ⚙️ Step 3: Production Configuration

### 1. Configure MTA (Postfix)
If you are using the self-hosted MTA, ensure your server provider allows **Port 25** (DigitalOcean usually blocks it for new accounts; you may need to ask support to unblock it).

### 2. Environment Variables (Optional)
If you want to use an external SMTP (like Amazon SES or SendGrid) instead of the local MTA, edit the `docker-compose.yml` file:

```yaml
  worker:
    environment:
      - REDIS_URL=redis://redis:6379
      # Change these for AWS SES / SendGrid
      - SMTP_HOST=email-smtp.us-east-1.amazonaws.com
      - SMTP_PORT=587 
      - SMTP_USER=your_user
      - SMTP_PASS=your_pass
```

---

## 🚀 Step 4: Launch the System

Run the application in detached mode:
```bash
docker compose up -d --build
```

Check if everything is running:
```bash
docker compose ps
```

---

## 🌐 Step 5: Expose to the World (Nginx Reverse Proxy)

By default, the app runs on Port `3000` (API) and `5173` (Frontend). For production, you want to access it via your domain (Port 80/443).

### Install Nginx
```bash
apt install nginx -y
```

### Configure Nginx
Create a config file: `/etc/nginx/sites-available/bulkmailx`

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

Enable it and restart Nginx:
```bash
ln -s /etc/nginx/sites-available/bulkmailx /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
service nginx restart
```

---

## 🛡️ Step 6: Security (SSL)

Secure your domain with free Let's Encrypt SSL:

```bash
apt install certbot python3-certbot-nginx -y
certbot --nginx -d your-domain.com
```

---

## ✅ You are Live!
Visit `https://your-domain.com` to see your BulkMailX engine in action.
