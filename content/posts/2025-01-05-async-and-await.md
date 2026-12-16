---
title: Async and Await
date: 2025-01-05T11:32:32+00:00
updated: 2026-02-24T15:15:53+00:00
categories: [tech]
tags: [tech]
image: "/media/2025/01/THE_BEAR_207_1399R.0.jpg"
excerpt: "Why async/await in .NET raises throughput rather than speed, told with a restaurant kitchen, plus I/O-bound work, return types and refactoring tips."
---

## Async and Await

<figure class="wp-block-image size-large"><img width="1024" height="683" src="/media/2025/01/THE_BEAR_207_1399R.0-1024x683.jpg" alt=""></figure>

One of the most common misunderstandings about asynchronous programming is that it improves "performance", usually taken to mean "it makes my code run faster". It doesn't. Async code does not execute any faster than synchronous code.

What async actually does is let the same resources handle more requests at the same time. With the same number of threads, an asynchronous system can serve more concurrent requests than a synchronous one. In short, async improves throughput, not performance.

(Seen from far enough away, the result can look like the code got faster, which is where the misunderstanding comes from. In reality the system is simply doing more things at once, which lets more work through.)

Let's explain it with an analogy, which is of course a foolproof way to explain a complicated idea. :)

### Two kitchens

Picture a restaurant. Once an order is placed, it goes to the kitchen, where a team of cooks prepares the food for each order. There are two kinds of kitchen we could run: a synchronous one and an asynchronous one.

In the synchronous kitchen, each cook works on exactly one order at a time and does all of it alone. If a dish has to go in the oven, the cook stands by the oven, patiently waiting for it to finish, and does nothing else in the meantime. So this kitchen can only work on X orders at once, where X is the number of cooks.

In the asynchronous kitchen, nobody is ever idle. A cook takes an order and starts on it, but whenever they have to wait for something (the oven, say), they go and work on something else. This kitchen can handle far more orders than it has cooks, because no one is standing around waiting for something to happen. The number of orders the kitchen completes, its throughput, goes up, even though no individual cook works any faster than before.

Now, guess which kitchen looks more like the real world…

## The basics of asynchronous programming

Keeping in mind that the goal of async in ASP.NET is higher throughput, here are a few fundamentals to remember when implementing it.

### Async is not multithreading

This one matters most: asynchronous code is not the same thing as multithreaded code.

In multithreading, work runs on separate threads, each doing its own job independently of the others. In asynchronous programming, we define points where a thread can step away and come back at some later time.

While an async task runs, .NET captures something called a `SynchronizationContext`, which stores the context in which execution should resume at that point. Note that the thread that resumes the work may or may not be the same thread that ran the code before that point.

If you want a more detailed explanation of async versus multithreading, Eric Lippert has an excellent answer on Stack Overflow. His key point:

> "Threading is about workers; asynchrony is about tasks." (Eric Lippert)

### Async helps I/O-bound work, not CPU-bound work

Since async is about tasks, it's worth being specific about which tasks actually benefit from it. Those are I/O-bound tasks, as opposed to CPU-bound tasks.

CPU-bound tasks depend on how fast the machine can compute, such as heavy mathematical calculations. They keep the processor busy, and while they run the processor doesn't have to wait on any outside input. These tasks gain nothing from async.

I/O-bound tasks need a response from somewhere external: a database, a service, a REST API and so on. When calling these, the processor usually has to "wait" for an answer.

In a "normal" (synchronous) environment, the thread that made the call simply waits until the response comes back. Async lets the thread leave a marker at the point where it would otherwise wait, so that it can return to that point later, once the external source responds. (That marker includes the `SynchronizationContext` mentioned above.) In the meantime the thread is free to do other work.

For CPU-bound work, async brings no benefit, because there's no waiting involved.

### Async spreads like a virus

Once you introduce async into a .NET codebase, it quickly spreads to the code around it: a method that awaits something has to be async itself, and so do its callers. Like a virus, it tends to infect everything it touches.

This means you shouldn't mix synchronous and asynchronous code unless you know what the consequences will be. Mixing the two carelessly is a common source of problems when converting a synchronous application to async.

### Return types

Async methods in .NET use one of three return types:

– `Task`: represents work in progress that will eventually return control to the caller.

<p class="has-medium-font-size">– Task&lt;T&gt;: represents work in progress that will eventually return an object of type T to the caller.</p>

– `void`: makes the method truly fire-and-forget.

There are, however, very few valid reasons to return `void`. When an async method returns `void`, nothing can tell when (or even whether) it has finished, and exception handling becomes very awkward. So it's best not to return `void` from async methods, with one notable exception: event handlers.

## Refactoring guidelines

Everything above applies whether you're writing a new asynchronous ASP.NET application from scratch or refactoring a synchronous one into async. When refactoring, though, there's one more guideline to follow.

### Refactor from the bottom up to minimise dependencies

Because async spreads like a virus, it's best to start refactoring at the lowest level of your data architecture and work your way up.

Take a simple data model as an example. The "root" object is `User`. A `User` has `Albums` and `Posts`, and each `Album` contains `Photos`.

The guideline says to start with the lowest level of data in the architecture, which here is `Photo` (though you could make a case for starting with `Post`). That's because `Photo` doesn't depend on any other data object. With no such dependencies, we don't yet need to worry much about the "virus" when we refactor it.

From there, you work upwards one level at a time, so that each layer you convert only calls code that is already async.
