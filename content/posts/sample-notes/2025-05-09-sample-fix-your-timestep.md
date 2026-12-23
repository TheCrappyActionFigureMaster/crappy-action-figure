---
title: "gd - Fix your timestep"
date: 2025-05-09T15:50:00+08:00
categories: [note]
placeholder: true
---

Accumulate real frame time, step the simulation in fixed chunks while enough time is stored, then interpolate the leftover fraction for drawing. Physics stays stable at any frame rate.
