---
title: "maker - LEDs need a resistor"
date: 2023-03-15T14:40:00+08:00
categories: [note]
placeholder: true
---

An LED does not limit its own current, so it needs a resistor in series. For a red LED on 5 V, (5 V - 2 V) / 15 mA gives about 200 Ω, and 220 Ω is a common pick.
