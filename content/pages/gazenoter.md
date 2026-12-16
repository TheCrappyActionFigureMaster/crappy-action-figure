---
title: GazeNoter
layout: project
date: 2024-09-06T14:26:19+00:00
updated: 2026-02-24T14:26:23+00:00
---

<div class="wp-block-group has-custom-color-1-background-color has-background is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-large"><a href="/media/2024/09/teaser_page-0001.jpg"><img width="1024" height="222" src="/media/2024/09/teaser_page-0001-1024x222.jpg" alt=""></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><em><strong><em>Users swiftly select LLM-generated suggestions via gaze on an AR headset with a ring for real-time note-taking in GazeNoter.</em></strong></em></summary>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(a)</strong> An AR headset and a ring are worn for note-taking in a speech/discussion.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(b)</strong> As the speech progresses, the system extracts <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#2971e5" class="has-inline-color">context keyword</mark></strong>s</em> from the most recent sentence spoken.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(c)</strong> Users can select either these <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#2971e5" class="has-inline-color">context keyword</mark></strong>s</em> or <em><mark style="background-color:rgba(0, 0, 0, 0);color:#05dd08" class="has-inline-color"><strong>customized keyword</strong></mark>s</em>. The system then automatically generates <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#626161" class="has-inline-color">candidate sentences</mark></strong></em> based on these selections.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(d)</strong> Users could explore and select <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#ee9200" class="has-inline-color">derivative keyword</mark></strong>s</em> beyond the context of the speech, helping users generate <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#626161" class="has-inline-color">candidate sentence</mark></strong>s</em> that best align with their note-taking intentions.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(e)</strong> Users could review the notes recorded through three different processes:</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:var(--wp--preset--spacing--10);padding-bottom:0;padding-left:var(--wp--preset--spacing--10)"><strong>(Blue)</strong> Normally, a sentence is recorded as a note.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:var(--wp--preset--spacing--10);padding-bottom:0;padding-left:var(--wp--preset--spacing--10)"><strong>(Green)</strong> If no <em>candidate sentences</em> align with users’ intentions,  users could record <em>all selected keywords</em> as a note.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:var(--wp--preset--spacing--10);padding-bottom:0;padding-left:var(--wp--preset--spacing--10)"><strong>(Red)</strong> If users need to take a note hastily, they could select <em><strong><mark style="background-color:rgba(0, 0, 0, 0);color:#2971e5" class="has-inline-color">context</mark></strong>/<strong><mark style="background-color:rgba(0, 0, 0, 0);color:#05dd08" class="has-inline-color">customized keyword</mark></strong>s</em>, skipping step (d), to record these keywords as a quick note</p>
</details>
</div>

<h2 class="wp-block-heading is-style-default has-contrast-color has-text-color has-background has-link-color has-xx-large-font-size wp-elements-586e91dc854f0e0d421b1070c5b4b17a" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">GazeNoter</h2>

<p class="has-medium-font-size">GazeNoter was my graduation thesis during my master’s degree in CS, a futurist user-in-the-loop AR system designed to revolutionize how we take notes in static and dynamic scenarios.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-ed3a51f4071712dc16a173c015d95b58" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0;font-size:clamp(1.502rem, 1.502rem + ((1vw - 0.2rem) * 1.663), 2.5rem);">1. Introduction</h3>

<p class="has-medium-font-size" style="margin-top:var(--wp--preset--spacing--10);margin-bottom:var(--wp--preset--spacing--10)">In a world increasingly reliant on real-time data and swift interaction as companies like Apple push the envelope with innovations such as the Vision Pro XR headset, the landscape of how we interact with digital information is rapidly evolving. </p>

<figure class="wp-block-image size-large"><a href="/media/2024/09/heads.jpg"><img width="1024" height="301" src="/media/2024/09/heads-1024x301.jpg" alt=""></a></figure>

<details class="wp-block-details has-contrast-color has-text-color has-link-color has-medium-font-size wp-elements-ad6e3c99aad5453370ab9baf73b3d21a is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><strong><em>Human’s co-evolution with tools: entering the era of heads-up computing.</em></strong></summary>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><em>Shengdong Zhao, Felicia Tan, and Katherine Fennedy. <a href="https://doi.org/10.1145/3571722">2023. Heads-Up Computing Moving Beyond the Device-Centered Paradigm</a>.<br>Commun. ACM 66, 9 (Aug. 2023), 56–63.</em></p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"></p>
</details>

<p class="has-medium-font-size" style="margin-top:var(--wp--preset--spacing--10);margin-bottom:var(--wp--preset--spacing--10);padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">Our project GazeNoter introduces a revolutionary system blending Augmented Reality (AR) and Artificial Intelligence (AI) to transform how we take notes during speeches and meetings. </p>

<p class="has-medium-font-size">Traditional methods of jotting down pen or digital notes can be cumbersome and often distract from the actual conversation or presentation. </p>

<p class="has-medium-font-size">GazeNoter, however, simplifies this process via a <strong>user-in-the-loop AI system</strong> that allows users to select LLM-generated suggestions through gaze interactions on an AR headset.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-9c4ba15693a10dc325fa493b7d65ec91" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">2. Feature and flow</h3>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<figure class="wp-block-image aligncenter size-large"><a href="/media/2024/09/GazeNoter-flowchart-main_page-0001.jpg"><img width="1024" height="768" src="/media/2024/09/GazeNoter-flowchart-main_page-0001-1024x768.jpg" alt=""></a></figure>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><strong><em>GazeNoter</em></strong><strong><em> flowchart and usage demonstration.</em></strong></summary>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(Middle)</strong> The flowchart of GazeNoter. </p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(Right)</strong> The AR layout, is displayed only when the ring is touched.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(a)</strong> GazeNoter extracts context keywords from the latest sentence of the speech. </p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(b)</strong> Once the user selects a context keyword, “city”, the pre-defined customized keywords are shown, and 3 candidate sentences are generated based on the context keyword.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(c)</strong> The user selects a customized keyword, “what”, and the candidate sentences are updated accordingly.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(d)</strong> If the user wants to take a beyond-context note and no desired keyword is among the context keywords, the user selects the most relevant context keyword, “rallies”, to generate derivative keywords.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(e)</strong> The user selects a derivative keyword, “sign”, and the candidate sentences beyond the context are updated accordingly.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(f)</strong> The user selects the candidate sentence best matching the intention, “What signs were displayed…”, to record as a note.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(g)</strong> The recorded note is shown. </p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(h)</strong> If no candidate sentences match the intention in<br>step (f), the user could also record all selected keywords as a note (upper). If the user needs to take a note hastily, the user could select only context (or also customized) keywords to record these as a quick note (lower), only from steps (a)(b) or (a)(b)(c).</p>
</details>
</div>

<p class="has-medium-font-size">GazeNoter leverages the capabilities of Large Language Models (LLMs) with AR technology, enabling users to select suggestions through gaze interactions on an AR headset. </p>

<p class="has-medium-font-size">The core idea is to facilitate note-taking <strong>without requiring manual typing</strong> or voice inputs. This system particularly shines in contexts where maintaining attention or interacting socially is crucial, such as during speeches or interactive meetings.</p>

<p class="has-medium-font-size">In the innovative realm of GazeNoter, we explore three keyword types essential for enhancing note-taking efficiency and alignment with user intentions: Context keywords, Customized keywords, and Derivative keywords. Let’s delve into each:</p>

<p class="has-medium-font-size">1. <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#2971e5" class="has-inline-color">Context keyword</mark></strong>: These keywords are extracted directly from the audio content as it is transcribed into text by the system’s AI. By detecting and extracting critical words from spoken inputs every few seconds, context keywords capture the immediate topical elements of the speech, providing a real-time basis for notes.</p>

<p class="has-medium-font-size">2. <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#05dd08" class="has-inline-color">Customized keyword</mark></strong>: Users personalize these keywords based on their unique note-taking preferences and needs. This feature allows users to incorporate specific terms that they frequently use or that are of particular relevance to their domain of interest. By selecting a context keyword, users can bring up their pre-defined customized keywords, enhancing the note’s relevance and personal utility.</p>

<p class="has-medium-font-size">3. <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#ee9200" class="has-inline-color">Derivative keyword</mark></strong>: These are generated by prompting the AI to derive words that are contextually linked to but not directly mentioned within the user-selected context keyword. This allows for deeper exploration of related concepts or themes, extending the utility of the notes beyond the immediate context. For example, if “education” is a context keyword, derivative keywords might include related aspects like “learning methods” or “academic performance”.</p>

<p class="has-medium-font-size">Once users select any combination of <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#2971e5" class="has-inline-color">Context</mark></strong>, <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#05dd08" class="has-inline-color">Customized</mark></strong>, or <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#ee9200" class="has-inline-color">Derivative keyword</mark></strong>s, the system automatically generates a set of three <mark style="background-color:rgba(0, 0, 0, 0);color:#626161" class="has-inline-color"><strong>Candidate sentence</strong></mark>s. These sentences are dynamically crafted based on the selected keywords and displayed on the AR headset, allowing users to choose the sentence that best aligns with their intentions.</p>

<figure class="wp-block-video aligncenter"><video height="720" style="aspect-ratio: 1280 / 720;" width="1280" controls="" muted="" src="/media/2024/09/GazeNoter-note.mp4"></video></figure>

<details class="wp-block-details has-contrast-color has-text-color has-link-color has-medium-font-size wp-elements-8594aa20f7d3625529d4ae0e16fcc8e0 is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><strong><em>The complete note-taking process using GazeNoter</em></strong>.</summary>
<p class="has-small-font-size">The user selects three types of keywords and selects a candidate sentence to record as a note.</p>
</details>

<p class="has-medium-font-size">However, if users find that none of the generated <strong><mark style="background-color:rgba(0, 0, 0, 0);color:#626161" class="has-inline-color">Candidate sentence</mark></strong>s meet their needs, users can directly record all the selected keywords as a single note. This feature is particularly useful when the system-generated suggestions do not align well with the user’s objectives or when expedited note-taking is necessary. </p>

<p class="has-medium-font-size">Additionally, for quick note-taking without waiting for sentence generation or selecting from candidate sentences, users can immediately record just the context or customized keywords. This rapid recording acts as a ‘quick note,’ ensuring that critical keywords are captured instantly, thereby preserving the essence of the ongoing discussion or speech.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-f5ce7a7614aedcfe89dc4af4e5acb964" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">3. AR gaze selection</h3>

<p class="has-medium-font-size">In response to the need for a more intuitive and unobtrusive confirmation mechanism in gaze selection technologies, particularly within AR environments, the design of a specialized ring provides an elegant solution. </p>

<p class="has-medium-font-size">The ring, equipped with a button, an infrared (IR) sensor, and spiral tracks, is worn on the index finger. Its primary function is to confirm selections made by the user’s gaze, pressing the button with the thumb executes the confirmation. </p>

<div class="wp-block-group is-vertical is-content-justification-left is-layout-flex wp-container-core-group-is-layout-49170ee8 wp-block-group-is-layout-flex" style="padding-top:var(--wp--preset--spacing--10);padding-bottom:var(--wp--preset--spacing--10)">
<div class="wp-block-columns is-layout-flex wp-container-core-columns-is-layout-28f84493 wp-block-columns-is-layout-flex">
<div class="wp-block-column is-vertically-aligned-center has-global-padding is-layout-constrained wp-block-column-is-layout-constrained">
<figure class="wp-block-image alignfull size-full"><a href="/media/2024/09/Ring-v16.png"><img width="1920" height="855" src="/media/2024/09/Ring-v16.png" alt=""></a></figure>
</div>
<div class="wp-block-column is-vertically-aligned-center is-layout-flow wp-block-column-is-layout-flow">
<figure class="wp-block-image aligncenter size-full is-resized"><a href="/media/2024/09/ring.gif"><img width="1740" height="978" src="/media/2024/09/ring.gif" alt="" style="width:550px"></a></figure>
</div>
</div>
<details class="wp-block-details has-medium-font-size is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><strong><em>Design of the new gaze + ring mechanism for swift interaction.</em></strong></summary>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(a)</strong> The hardware structure of the ring. </p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(b)</strong> The button can be withdrawn on the back of the finger, preventing interference with users.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(c)</strong> The button is extended for input.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(d)</strong> The ring can be used subtly, such as in a pocket.</p>
<p class="has-small-font-size" style="padding-top:0;padding-right:0;padding-bottom:0;padding-left:0"><strong>(Right)</strong> Different input methods using the ring, including touch, click, double click, and withdrawing the ring when finishes note-taking.</p>
</details>
</div>

<p class="has-medium-font-size">This design elegantly circumvents the traditional reliance on more conspicuous and less subtle controllers or gesture-based inputs for AR interfaces, enhancing mobility and discretion.</p>

<p class="has-medium-font-size">• <strong>Button:</strong> A complementary design of the <strong>confirmation step </strong>that gaze tracking lacks. Clicking the button would select the object the user is gazing at.</p>

<p class="has-medium-font-size">• <strong>IR sensor:</strong> Only when the user’s thumb touches the button, AR content is displayed, facilitating seamless transitions between the virtual and real world.</p>

<p class="has-medium-font-size">• <strong>Spiral track:</strong> Extend and <strong>rotate the button 90°</strong> for better pressing.</p>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-12f0a90c89727e6c9e1dac68511e46eb" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">4. User studies</h3>

<p class="has-medium-font-size">We put GazeNoter to the test through two user studies: one in a static setting where users listened to speeches, and another in a mobile scenario involving walking meetings. The results were compelling. GazeNoter not only <strong>reduced the cognitive load and distraction</strong> compared to traditional note-taking methods but also improved the quality of notes and overall engagement with the task at hand.</p>

<figure class="wp-block-video aligncenter"><video height="1080" style="aspect-ratio: 1920 / 1080;" width="1920" controls="" muted="" src="/media/2024/09/Final.mp4"></video></figure>

<details class="wp-block-details has-contrast-color has-text-color has-link-color has-medium-font-size wp-elements-6db7b56baae6050830665b4cb1439396 is-layout-flow wp-container-core-details-is-layout-e3d1c41b wp-block-details-is-layout-flow"><summary><strong><em>GazeNoter usability demonstration in two scenarios.</em></strong></summary>
<p class="has-small-font-size"><strong>(Left)</strong> Attending formal speeches in a static sitting condition.</p>
<p class="has-small-font-size"><strong>(Right)</strong> Attending a walking meetings in a mobile walking condition.</p>
</details>

<h3 class="wp-block-heading has-contrast-color has-text-color has-background has-link-color wp-elements-8d1a1154b2dfecd9c950d6c75521cfe9" style="background-color:#ffffff00;margin-top:var(--wp--preset--spacing--20);margin-right:0;margin-bottom:var(--wp--preset--spacing--10);margin-left:0;padding-top:0;padding-right:0;padding-bottom:0;padding-left:0">5. Conclusion</h3>

<p class="has-medium-font-size">In conclusion, we propose a real-time note-taking system, GazeNoter, by integrating a user-in-the-loop LLM system with gaze selection on an AR headset to <strong>generate notes that are both within-context and beyond-context</strong>, <strong>aligning the users’ intentions</strong>.</p>

<p class="has-medium-font-size">GazeNoter, through simple <strong>keyword and sentence selection</strong> <strong>processes</strong> on either smartphones or the AR headset, significantly outperforms both manual note-taking and automatic notes generated by the LLM in many metrics. Furthermore, when using the AR headset, GazeNoter demands less eye, head, and hand movement, leading to <strong>less distraction and cognitive load</strong>.</p>

<p class="has-medium-font-size"><strong><em>For more detailed insights into our research and findings, feel free to delve into our </em><a href="https://dl.acm.org/doi/10.1145/3706598.3714294" data-type="link"><em>full paper</em></a><em>!</em></strong></p>
