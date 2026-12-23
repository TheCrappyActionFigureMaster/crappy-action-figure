---
title: "maker - Arduino's built-in pull-up"
date: 2023-03-23T21:50:00+08:00
categories: [note]
placeholder: true
---

`pinMode(pin, INPUT_PULLUP)` turns on an internal pull-up resistor, so a button can go straight from the pin to ground. The logic flips: the pin reads `HIGH` when released and `LOW` when pressed.
