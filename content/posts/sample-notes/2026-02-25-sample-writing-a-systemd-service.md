---
title: "Writing a systemd service"
date: 2026-02-25T16:30:00+08:00
categories: [note]
placeholder: true
---

A unit file in `/etc/systemd/system/` with `[Unit]`, `[Service]` and `[Install]` sections describes a service. After `systemctl daemon-reload`, `systemctl enable --now name` starts it and enables it at boot.
