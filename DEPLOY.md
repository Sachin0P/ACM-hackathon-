## JobTinder Deployment Guide

### Pre-requisites
- Target cloud region: **Noida** (mandatory).
- Use password-based SSH authentication. Credentials will be provided over email.
- Ensure coupon code **ACM2025** is applied to the project for credits.
- Provision infrastructure inside the default public VPC and corresponding public subnet.

### 1. Provision Server
1. Launch an Ubuntu 22.04 VM in the **Noida** region.
2. Place it on the default public VPC & subnet.
3. Enable inbound ports 22, 80, 443.
4. Set a strong SSH password; record it securely.

### 2. Connect via Password
#### Using `sshpass`
```bash
sshpass -p 'YOUR_PASSWORD' ssh -o StrictHostKeyChecking=no ubuntu@YOUR_SERVER_IP
```
#### Using PuTTY (Windows)
1. Open PuTTY.
2. Host Name: `ubuntu@YOUR_SERVER_IP`
3. Set Port `22`, Connection type `SSH`.
4. Click **Open** and enter the provided password.

### 3. Install Dependencies
On the server:
```bash
sudo apt-get update
sudo apt-get install -y docker.io docker-compose-plugin nginx-full sshpass
sudo usermod -aG docker $USER
newgrp docker
```

### 4. Fetch Source Code
```bash
git clone https://github.com/your-org/jobtinder.git
cd jobtinder
```

### 5. Configure Environment
```bash
cp config/prod.env.example config/prod.env
vi config/prod.env  # update SECRET_KEY, database credentials, hosts
```

### 6. Build & Start Containers
```bash
docker compose -f docker-compose.prod.yml up --build -d
```

### 7. Collect Static & Run Migrations
```bash
docker compose -f docker-compose.prod.yml exec backend python manage.py migrate
docker compose -f docker-compose.prod.yml exec backend python manage.py collectstatic --no-input
docker compose -f docker-compose.prod.yml exec backend python manage.py seed_demo
```

### 8. Nginx Static Frontend
- The production `nginx` container uses `infra/nginx/default.conf` to:
  - Serve `/static/` and `/media/` from the Django container volumes.
  - Serve the vanilla frontend from `/usr/share/nginx/html/app`.
  - Reverse proxy API calls to `backend:8000`.

Reload to apply config:
```bash
docker compose -f docker-compose.prod.yml exec nginx nginx -s reload
```

### 9. Health Checks
```bash
curl -I http://YOUR_SERVER_IP
curl -I http://YOUR_SERVER_IP/api/jobs/
```

### 10. Troubleshooting
- `docker compose ps`
- `docker compose logs backend`
- `docker compose logs nginx`

> Remember: All infrastructure must remain in the **Noida** region and use password-authenticated SSH access per hackathon policy.

