---
title: "Timers instead of cron"
date: 2026-03-31T17:50:00+08:00
categories: [note]
placeholder: true
---

A systemd `.timer` unit can start a matching `.service` on a schedule such as `OnCalendar=daily`. `systemctl list-timers` shows when each timer fires next.
