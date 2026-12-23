---
title: "Motors need their own supply"
date: 2023-08-09T23:10:00+08:00
categories: [note]
placeholder: true
---

Motors draw large and spiky currents that a microcontroller's 5 V pin is not made for. Power them from a separate supply through a driver, and connect the grounds together.
