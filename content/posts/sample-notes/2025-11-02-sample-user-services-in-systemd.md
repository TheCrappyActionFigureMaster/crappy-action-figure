---
title: "linux - User services in systemd"
date: 2025-11-02T18:50:00+08:00
categories: [note]
placeholder: true
---

Units in `~/.config/systemd/user/` run as your own user without root. They are managed with `systemctl --user`, for example to start a sync daemon at login.
