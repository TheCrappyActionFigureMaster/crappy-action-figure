---
title: "linux - Timers instead of cron"
date: 2025-11-28T16:30:00+08:00
categories: [note]
placeholder: true
---

A systemd `.timer` unit can start a matching `.service` on a schedule such as `OnCalendar=daily`. `systemctl list-timers` shows when each timer fires next.
