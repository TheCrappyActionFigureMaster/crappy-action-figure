---
title: "maker - UART wiring"
date: 2023-07-18T09:30:00+08:00
categories: [note]
placeholder: true
---

Serial UART connects TX on one side to RX on the other, and both ends must agree on the baud rate. There is no clock wire, so a mismatched baud rate shows up as garbled characters.
