---
title: "User services in systemd"
date: 2026-03-18T13:00:00+08:00
categories: [note]
placeholder: true
---

Units in `~/.config/systemd/user/` run as your own user without root. They are managed with `systemctl --user`, for example to start a sync daemon at login.
