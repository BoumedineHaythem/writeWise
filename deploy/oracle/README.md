# Host Scrivo for free on Oracle Cloud

Oracle's "Always Free" plan gives you a small Linux server with storage that survives restarts, so
learners keep their accounts and writing. You do steps 1–5 in Oracle's website; the script does the rest.

Time: about 30 minutes. You need: an email address, a phone, and (usually) a card for identity checks.
The Always Free resources below don't cost anything.

## 0. Put the deployment files on `main`

The setup script downloads Scrivo from GitHub's `main` branch, so merge pull request #1 first.
(To deploy before merging, use the `feature/backend` versions of the commands in step 6, shown there.)

## 1. Create an Oracle Cloud account

1. Go to <https://www.oracle.com/cloud/free/> and click **Start for free**.
2. Pick a **home region** close to your learners. Free servers can only be made in your home region,
   and you can't change it later.
3. Finish the sign-up and sign in to the Oracle Cloud console.

## 2. Make an SSH key (on your computer)

In a terminal on your computer:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/scrivo -C scrivo
```

Press Enter twice for no passphrase (or set one). This makes `~/.ssh/scrivo` (private, keep it secret)
and `~/.ssh/scrivo.pub` (public, you'll paste it into Oracle).

## 3. Create the free server

In the Oracle console: **☰ menu → Compute → Instances → Create instance**.

1. **Name:** `scrivo`.
2. **Image:** click *Change image* → **Canonical Ubuntu 24.04**.
3. **Shape:** click *Change shape*:
   - **Ampere (Arm) → VM.Standard.A1.Flex** with **1 OCPU and 6 GB memory** (best), or
   - **AMD → VM.Standard.E2.1.Micro** (1 GB, also free; the script adds swap so it still builds).

   Both show the **Always Free-eligible** label. If Oracle says *Out of capacity* for Arm, try the AMD
   one, or try again later.
4. **Networking:** keep the defaults (a new virtual cloud network with a **public IPv4 address**).
5. **Add SSH keys:** choose *Paste public keys* and paste the contents of `~/.ssh/scrivo.pub`.
6. Click **Create**. When it says *Running*, copy its **Public IP address**.

## 4. Open the web ports in Oracle's firewall

On the instance page: **Primary VNIC → Subnet → Security Lists → Default Security List → Add Ingress Rules**.
Add two rules, both with **Source CIDR** `0.0.0.0/0` and **IP Protocol** TCP:

| Destination port | Why |
|---|---|
| `80` | HTTP (needed to get the HTTPS certificate) |
| `443` | HTTPS |

## 5. Connect to the server

```bash
ssh -i ~/.ssh/scrivo ubuntu@YOUR_PUBLIC_IP
```

Type `yes` the first time.

## 6. Run the setup script (on the server)

```bash
curl -fsSL https://raw.githubusercontent.com/BoumedineHaythem/writeWise/main/deploy/oracle/setup.sh -o setup.sh
bash setup.sh
```

Before merging pull request #1, use the branch instead:

```bash
curl -fsSL https://raw.githubusercontent.com/BoumedineHaythem/writeWise/feature/backend/deploy/oracle/setup.sh -o setup.sh
BRANCH=feature/backend bash setup.sh
```

It asks for your **Gemini API key** once (nothing shows while you paste) and saves it privately on the
server. When it finishes it prints your address, like `https://141-147-1-2.sslip.io`.

**Your own domain** (optional): point its DNS **A record** at the server's IP, wait a few minutes, then
run `bash setup.sh scrivo.yourdomain.com`. You can do this later; running the script again is safe.

## Afterwards

| Task | Command (on the server) |
|---|---|
| Put new code live after you push to GitHub | `bash /opt/scrivo/deploy/oracle/update.sh` |
| See the app's log | `sudo journalctl -u scrivo -f` |
| Restart the app | `sudo systemctl restart scrivo` |
| Change the Gemini key | `sudo -u scrivo nano /opt/scrivo/.env`, then restart |
| Backups | `/var/backups/scrivo/` (one a day, kept 14 days) |

**Good to know**
- Oracle may reclaim Always Free servers that stay idle for a long time. A site with visitors isn't idle,
  but keep backups somewhere else too: `scp -i ~/.ssh/scrivo ubuntu@YOUR_PUBLIC_IP:/var/backups/scrivo/*.db .`
- The free `sslip.io` address is fine to start with; your own domain looks better and is more reliable.
- Free plans change. If something here no longer matches Oracle's screens, the idea stays the same:
  an Always Free Ubuntu server with ports 80 and 443 open.
