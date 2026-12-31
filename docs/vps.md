# Pasang di VPS (Ubuntu/Debian)

Contoh ini pakai `getethstead.xyz`. Situsnya ringan buat server: AI-nya jalan di browser pengunjung, jadi VPS kecil (1 GB RAM) cukup.
**HTTPS wajib.** Tanpa HTTPS, browser mematikan akses kartu grafis (WebGPU), mode offline, dan tombol salin. Caddy di bawah ini mengurus sertifikatnya sendiri.

## 1. Domain

Di tempat beli domain, buat dua catatan DNS tipe `A`: `@` dan `www`, dua-duanya ke IP VPS.
Kalau pakai Cloudflare, pilih "DNS only" (awan abu-abu). Dengan awan oranye semua pengunjung terbaca sebagai satu alamat, jadi batas salah password ikut kena ke semua orang.

## 2. Build di komputer sendiri

Di PowerShell, dari folder proyek:

```powershell
$env:SITE_URL='https://getethstead.xyz'; npm run build
```

```powershell
tar -czf ethstead.tgz dist api src server.mjs package.json package-lock.json brand.json
```

```powershell
scp ethstead.tgz root@IP-VPS:/root/
```

`.env` sengaja tidak ikut. Isinya dibuat langsung di VPS.

## 3. Siapkan VPS (sekali saja)

Pasang Node 22.18 atau lebih baru (petunjuk: nodejs.org) dan Caddy (petunjuk: caddyserver.com/docs/install). Cek dengan `node -v` dan `caddy version`. Lalu:

```bash
useradd --system --home /opt/ethstead --shell /usr/sbin/nologin ethstead
mkdir -p /opt/ethstead/data
tar -xzf /root/ethstead.tgz -C /opt/ethstead --no-same-owner
cd /opt/ethstead && npm ci --omit=dev
nano /opt/ethstead/.env
```

Isi `.env`:

```
ADMIN_PASSWORD=password acak, minimal 20 karakter
HOST=127.0.0.1
PORT=5180
TRUST_PROXY=1
```

Kunci berkasnya. Hanya folder `data` yang boleh ditulis oleh situs:

```bash
chown root:ethstead /opt/ethstead/.env && chmod 640 /opt/ethstead/.env
chown -R ethstead:ethstead /opt/ethstead/data
```

## 4. Supaya jalan terus

Buat `/etc/systemd/system/ethstead.service`. Kalau `which node` bukan `/usr/bin/node`, sesuaikan `ExecStart`.

```ini
[Unit]
Description=Ethstead
After=network-online.target
Wants=network-online.target

[Service]
User=ethstead
WorkingDirectory=/opt/ethstead
ExecStart=/usr/bin/node server.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/opt/ethstead/data

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload && systemctl enable --now ethstead
systemctl status ethstead
curl http://127.0.0.1:5180/api/site
```

Baris terakhir harus menjawab `{"contract":null}`.

## 5. HTTPS

Isi `/etc/caddy/Caddyfile`:

```
getethstead.xyz {
	header Strict-Transport-Security "max-age=31536000"
	reverse_proxy 127.0.0.1:5180 {
		header_up X-Real-IP {remote_host}
	}
}

www.getethstead.xyz {
	redir https://getethstead.xyz{uri} permanent
}
```

Baris `X-Real-IP` jangan dihapus. Tanpa itu, pengunjung bisa mengarang alamatnya sendiri dan menebak password admin tanpa batas.

```bash
caddy validate --config /etc/caddy/Caddyfile
systemctl reload caddy
```

## 6. Firewall

```bash
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
```

Port 5180 tidak usah dibuka. Kalau SSH lu bukan di port 22, izinkan port itu dulu sebelum `ufw enable`, supaya tidak terkunci di luar.

## 7. Cek setelah online

1. `https://getethstead.xyz` terbuka dan gemboknya ada.
2. Chat: tanya, betulkan jawabannya, tanya lagi di chat kosong.
3. `/admin`: masuk, cek alamat kontrak, tekan Publish, lihat hasilnya di beranda.
4. Buka juga dari HP asli, dan dari browser di dalam Robinhood Wallet.
5. Tempel link-nya di draf post X: gambarnya harus muncul.

## Update situs

Ulangi langkah 2, lalu di VPS:

```bash
tar -xzf /root/ethstead.tgz -C /opt/ethstead --no-same-owner
cd /opt/ethstead && npm ci --omit=dev && systemctl restart ethstead
```

`.env` dan `data/` tidak tersentuh.

## Kalau ada masalah

| Gejala | Sebab |
|---|---|
| "This only works from the site itself." di `/admin` | Proxy tidak meneruskan `Host`. Caddy meneruskannya sendiri. Di nginx: `proxy_set_header Host $host;` |
| "Too many wrong passwords" | 10 kali salah. Tunggu sampai satu jam, atau `systemctl restart ethstead` |
| Halaman 502 | Situsnya mati. Lihat `journalctl -u ethstead -n 50` |
| Publish gagal terus | `data/` tidak bisa ditulis. Ulangi `chown` di langkah 3 |

Cadangkan `/opt/ethstead/data/contract.json` dan `.env`. Itu saja yang tidak ada di komputer lu.
