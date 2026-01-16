# ☁️ Oracle Cloud Deployment Guide (Free Tier)

Ye guide specifically **Oracle Cloud Always Free VM** ke liye hai.

## Step 1: VM Create Karna (Oracle Console)
1.  **Oracle Cloud** me login karein.
2.  **"Compute"** -> **"Instances"** -> **"Create Instance"** par click karein.
3.  **Image**: "Canonical Ubuntu 22.04" select karein.
4.  **Processor**: "Ampere" (ARM) select karein (Isme 4 OCPU aur 24GB RAM free milti hai).
5.  **SSH Key**: "Save Private Key" par click karke key download kar lein (`ssh-key-2024.key`).
6.  **Create** dabayein.

## Step 2: Ports Open Karna (Zaroori Hai!)
By default, Oracle sab kuch block rakhta hai.
1.  Instance details page par, **"Virtual Cloud Network"** (VCN) par click karein.
2.  **"Security Lists"** -> **"Default Security List"** par click karein.
3.  **"Add Ingress Rule"** dabayein:
    -   **Source CIDR**: `0.0.0.0/0`
    -   **Destination Port Range**: `80, 443, 3000, 5173`
    -   **Description**: "Allow Web Traffic"
4.  **Add Ingress Rules** par click karein.

## Step 3: Terminal Me Login (Apne PC Se)
Apne downloaded key ki permission set karein aur login karein:
```bash
chmod 400 ssh-key-2024.key
ssh -i ssh-key-2024.key ubuntu@YOUR_PUBLIC_IP
```

## Step 4: Software Install Karna (Server Par)
Ek saath ye saare commands copy-paste kar dein:
```bash
# System Update
sudo apt update && sudo apt upgrade -y

# Docker Install
curl -fsSL https://get.docker.com | sh

# User ko Docker rights dena
sudo usermod -aG docker $USER
newgrp docker
```

## Step 5: Code Setup
```bash
# Code Clone karein
git clone https://github.com/Suraj-1233/bulkmailx-engine.git
cd bulkmailx-engine

# Worker ko configure karein (Gmail/External SMTP)
# Note: Oracle par Local MTA fail ho sakta hai, isliye Gmail SMTP use karein
export SMTP_HOST=smtp.gmail.com
export SMTP_PORT=587
export SMTP_USER=your_email@gmail.com
export SMTP_PASS=your_app_password
```

## Step 6: Server Start 🚀
```bash
docker compose up -d --build
```

Ab aap browser me apna IP daal kar check karein: `http://YOUR_PUBLIC_IP:5173`

---
**Note**: Agar IP open nahi ho raha, toh server par ye run karein (Ubuntu Firewall fix):
```bash
sudo iptables -F
sudo netfilter-persistent save
```
