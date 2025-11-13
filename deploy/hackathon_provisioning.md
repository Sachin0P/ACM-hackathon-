## Hackathon Provisioning Checklist (Noida Region)

1. **Region Selection**
   - Choose the cloud provider's **Noida** region. This is non-negotiable for the event.

2. **Networking**
   - Use the default public VPC.
   - Attach the VM to the default public subnet to guarantee outbound internet.
   - Ensure a public IP is assigned automatically.

3. **Authentication**
   - Enable SSH password authentication.
   - Record username and password. These credentials will be emailed per hackathon policy.
   - Disable SSH key requirements for developer convenience.

4. **Coupon Redemption**
   - Apply coupon code **ACM2025** before provisioning resources to unlock hackathon credits.

5. **VM Specs**
   - Ubuntu 22.04 LTS.
   - 2 vCPU, 4GB RAM minimum.
   - 40GB disk.
   - Security group allows inbound 22/80/443.

6. **Initial Setup Commands**
   ```bash
   sudo apt-get update
   sudo apt-get install -y docker.io docker-compose-plugin nginx-full sshpass
   sudo systemctl enable docker
   sudo usermod -aG docker $USER
   ```

7. **Password-based SSH Instructions**
   - **Linux/macOS**:
     ```bash
     sshpass -p 'REPLACE_WITH_PASSWORD' ssh -o StrictHostKeyChecking=no ubuntu@PUBLIC_IP
     ```
   - **Windows (PuTTY)**:
     1. Launch PuTTY.
     2. Host Name: `ubuntu@PUBLIC_IP`
     3. Port `22`, SSH.
     4. Open connection, enter password when prompted.

8. **Deploy Repository**
   ```bash
   git clone https://github.com/your-org/jobtinder.git
   cd jobtinder
   cp config/prod.env.example config/prod.env
   vi config/prod.env
   docker compose -f docker-compose.prod.yml up --build -d
   ```

9. **Post-Provision Checks**
   - `docker compose ps`
   - `docker compose -f docker-compose.prod.yml exec backend python manage.py migrate`
   - `curl -I http://PUBLIC_IP`

10. **Support**
    - Keep a record of coupon usage and remaining credits.
    - Maintain password rotation log if multiple teammates share the instance.

