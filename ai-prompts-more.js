/* Additional prompt collections, ordered from foundational to advanced. */
const additionalGroups = {
  "Image generation · Essentials": [
    [
      "Text to image",
      "Create an image of [subject] in [style]. Specify the setting, composition, lighting and colors. Use [aspect ratio]."
    ],
    [
      "Illustration",
      "Illustrate [story or concept] for [audience] in a [medium] style. Keep the main subject clear and the palette consistent."
    ],
    [
      "Photorealistic scene",
      "Create a photorealistic image of [subject] at [location]. Describe natural light, camera viewpoint, textures and depth of field."
    ],
    [
      "Consistent character",
      "Develop a character sheet for [character]. Show front, side and three-quarter views with consistent clothing, proportions and colors."
    ],
    [
      "Controlled image series",
      "Plan a four-image series of [subject] with consistent visual identity. Specify references, composition, lighting and what changes in each frame."
    ]
  ],
  "AI photography": [
    [
      "Portrait",
      "Create a portrait of [subject] with [background], soft lighting and a natural expression. Specify framing and lens perspective."
    ],
    [
      "Landscape",
      "Create a landscape photograph of [place] at [time of day]. Describe foreground, atmosphere, color and composition."
    ],
    [
      "Product photography",
      "Create a studio product image of [product] on [surface] with controlled reflections, soft shadows and accurate packaging."
    ],
    [
      "Editorial photography",
      "Create an editorial image for [story]. Specify the visual narrative, camera angle, lighting and image crop."
    ],
    [
      "Lighting study",
      "Design three lighting variations for [subject] using [light sources]. Keep framing fixed and explain the intended visual differences."
    ]
  ],
  "AI art & illustration": [
    [
      "Watercolor",
      "Create a watercolor illustration of [subject] on textured paper with [palette] and soft edges."
    ],
    [
      "Vector illustration",
      "Create a clean vector-style illustration of [concept] using simple shapes, a limited palette and a readable silhouette."
    ],
    [
      "Fantasy environment",
      "Design a fantasy environment featuring [location]. Describe architecture, scale, atmosphere and a clear focal point."
    ],
    [
      "Comic panel",
      "Create a comic panel of [scene] with expressive poses, clear silhouettes and space for dialogue."
    ],
    [
      "Art direction",
      "Develop an original visual style guide for [project]. Include shape language, palette, texture, composition and consistency rules."
    ]
  ],
  "AI logos & branding": [
    [
      "Logo concepts",
      "Propose five original logo concepts for [brand] in [industry]. Explain symbolism, colors and readability at small sizes."
    ],
    [
      "Brand palette",
      "Suggest a brand color palette for [brand] and [audience]. Provide hex values, contrast considerations and usage guidance."
    ],
    [
      "Logo image prompt",
      "Write an image-generation prompt for a simple, original emblem for [brand]. Specify geometry, colors, flat background and no mockup."
    ],
    [
      "Brand guidelines",
      "Draft a concise brand guide for [brand] including logo spacing, typography, color use and examples."
    ],
    [
      "Identity system",
      "Design a coherent identity system for [brand] across website, social and print. Define reusable rules and accessibility checks."
    ]
  ],
  "AI image editing": [
    [
      "Background replacement",
      "Edit the supplied image of [subject] to replace the background with [setting]. Preserve the subject and match lighting."
    ],
    [
      "Remove an object",
      "Remove [object] from the supplied image. Reconstruct the background naturally and preserve surrounding details."
    ],
    [
      "Color grading",
      "Apply a [mood] color grade to the supplied image. Preserve skin tones and important brand colors."
    ],
    [
      "Outpainting",
      "Extend the supplied image toward [direction] to [aspect ratio]. Continue perspective, lighting and texture naturally."
    ],
    [
      "Editing plan",
      "Create a non-destructive editing plan for [image goal]. Specify masks, adjustments, consistency checks and export sizes."
    ]
  ],
  "AI product & ecommerce images": [
    [
      "Catalog image",
      "Create a clean catalog image of [product] against [background]. Show accurate shape, scale and packaging."
    ],
    [
      "Lifestyle scene",
      "Place [product] in a realistic [lifestyle setting]. Match lighting and ensure the product remains recognizable."
    ],
    [
      "Feature graphic",
      "Plan a product feature graphic highlighting [benefits]. Leave space for accurate text labels to be added later."
    ],
    [
      "Product variants",
      "Create a consistent image series for [product variants]. Keep angle, scale, background and lighting fixed."
    ],
    [
      "Campaign assets",
      "Plan an ecommerce image set for [product] across [channels]. Include shot list, aspect ratios and visual consistency checks."
    ]
  ],
  "AI video generation": [
    [
      "Short clip",
      "Write a video-generation prompt for a [duration]-second clip of [subject] doing [action]. Specify setting, camera and lighting."
    ],
    [
      "Camera movement",
      "Create a video prompt featuring [subject] with a slow [camera movement]. Keep motion natural and composition stable."
    ],
    [
      "Product video",
      "Plan a short product video for [product] with an opening shot, detail shots and closing frame."
    ],
    [
      "Storyboard",
      "Create a shot-by-shot storyboard for [story]. Include duration, camera angle, action, sound and transitions."
    ],
    [
      "Continuity",
      "Write a multi-shot video prompt for [scene]. Maintain character, wardrobe, lighting and spatial continuity across shots."
    ]
  ],
  "AI animation & motion": [
    [
      "Motion graphic",
      "Plan a short motion graphic explaining [concept]. Specify shapes, timing, transitions and text."
    ],
    [
      "Character animation",
      "Describe a natural animation of [character] performing [action]. Include anticipation, timing and follow-through."
    ],
    [
      "Animated explainer",
      "Write a storyboard for a [duration]-second animated explainer about [topic] with clear visual steps."
    ],
    [
      "Loop animation",
      "Create a seamless looping animation prompt for [scene]. Match the first and last frames and specify the motion path."
    ],
    [
      "Motion system",
      "Develop motion guidelines for [product]. Define durations, easing, reduced-motion alternatives and interaction feedback."
    ]
  ],
  "AI 3D & rendering": [
    [
      "3D object",
      "Describe a 3D render of [object] with [material], studio lighting and a clean background."
    ],
    [
      "Interior render",
      "Create an architectural visualization prompt for [interior]. Specify layout, materials, lighting and camera viewpoint."
    ],
    [
      "Material study",
      "Describe a physically plausible material study for [surface], including roughness, reflections and texture scale."
    ],
    [
      "Isometric scene",
      "Create an isometric 3D scene of [place] with consistent scale, a limited palette and readable details."
    ],
    [
      "Render brief",
      "Write a production brief for a 3D asset of [object]. Include geometry, materials, lighting, camera and export requirements."
    ]
  ],
  "Web development": [
    [
      "HTML page",
      "Write semantic HTML for [page]. Include accessible headings, forms and navigation. Explain how to run it."
    ],
    [
      "Responsive CSS",
      "Create responsive CSS for [layout] with mobile, tablet and desktop behavior. Include keyboard focus styles."
    ],
    [
      "JavaScript interaction",
      "Write JavaScript for [interaction]. Include input validation, accessible state updates and a small test example."
    ],
    [
      "Frontend component",
      "Build a [framework] component for [feature]. Define props, loading and error states, and tests."
    ],
    [
      "Web architecture",
      "Propose a maintainable architecture for [web app]. Cover routing, data flow, security, performance and deployment."
    ]
  ],
  "Backend & APIs": [
    [
      "API basics",
      "Explain how an API works using [example]. Show a simple request and response."
    ],
    [
      "REST endpoint",
      "Implement a [language] REST endpoint for [resource]. Include validation, status codes and tests."
    ],
    [
      "Database schema",
      "Design a relational schema for [application]. Include keys, constraints, indexes and example queries."
    ],
    [
      "Authentication design",
      "Review authentication options for [app]. Explain session handling, authorization and common risks."
    ],
    [
      "Service design",
      "Design a reliable service for [workflow]. Address retries, idempotency, observability and failure recovery."
    ]
  ],
  "Programming languages": [
    [
      "Python script",
      "Write a Python script to [task]. Include usage instructions, input validation and an example."
    ],
    [
      "JavaScript function",
      "Write a JavaScript function for [task] with clear inputs, outputs and tests."
    ],
    [
      "Java or C#",
      "Implement [task] in [Java or C#]. Explain the design and include tests for edge cases."
    ],
    [
      "Refactor code",
      "Refactor this [language] code [code] for clarity and testability while preserving behavior."
    ],
    [
      "Performance review",
      "Analyze the time and space complexity of [code]. Suggest improvements and explain trade-offs."
    ]
  ],
  "Data analysis": [
    [
      "Explore a dataset",
      "Inspect [dataset] and describe columns, missing values and basic distributions. Ask for missing context."
    ],
    [
      "Clean data",
      "Propose a reproducible cleaning workflow for [dataset]. Include duplicate, type and missing-value checks."
    ],
    [
      "Chart selection",
      "Recommend charts for [question] using [data columns]. Explain the encodings and limitations."
    ],
    [
      "Statistical analysis",
      "Analyze [data] for [question]. State assumptions, calculate suitable statistics and explain uncertainty."
    ],
    [
      "Analysis pipeline",
      "Design a reproducible analysis pipeline for [dataset]. Include validation, transformations, tests and reporting."
    ]
  ],
  "AI automation & agents": [
    [
      "Workflow outline",
      "Map the steps to automate [task]. Identify inputs, outputs and points requiring human review."
    ],
    [
      "Automation script",
      "Write a [language] script to automate [repetitive task]. Include a dry-run mode and error handling."
    ],
    [
      "Workflow integration",
      "Design a workflow connecting [tools]. Specify triggers, data mapping, failure handling and permissions."
    ],
    [
      "Agent instructions",
      "Draft instructions for an assistant handling [task]. Define permitted actions, boundaries and escalation rules."
    ],
    [
      "Evaluate automation",
      "Create test cases for an AI workflow that performs [task]. Include failure cases, safety checks and success criteria."
    ]
  ],
  "Office documents": [
    [
      "Word document",
      "Draft a Word-ready document about [topic] with a title, headings, clear paragraphs and a summary."
    ],
    [
      "Meeting minutes",
      "Turn these notes [notes] into meeting minutes with decisions, owners and action dates. Flag missing details."
    ],
    [
      "SOP",
      "Write a standard operating procedure for [process]. Include purpose, prerequisites, steps and quality checks."
    ],
    [
      "Report",
      "Create a professional report outline for [topic]. Include an executive summary, evidence and recommendations."
    ],
    [
      "Document template",
      "Design a reusable document template for [workflow] with placeholders, styles and review guidance."
    ]
  ],
  "Presentations": [
    [
      "Slide outline",
      "Create a [number]-slide presentation outline on [topic] for [audience]. Include one main idea per slide."
    ],
    [
      "Speaker notes",
      "Write speaker notes for these slides [content]. Use clear transitions and examples."
    ],
    [
      "Pitch deck",
      "Outline a pitch deck for [business]. Include problem, solution, market, traction and a clearly stated ask."
    ],
    [
      "Training slides",
      "Design a training presentation about [topic] with learning objectives, exercises and a recap."
    ],
    [
      "Visual presentation",
      "Plan a cohesive slide system for [presentation]. Define layouts, typography, charts and accessibility checks."
    ]
  ],
  "SEO & websites": [
    [
      "Page title",
      "Suggest five accurate page titles and meta descriptions for [page topic] targeting [audience]."
    ],
    [
      "Content outline",
      "Create a helpful article outline for [search query]. Include likely questions and original examples."
    ],
    [
      "Technical SEO review",
      "Review the supplied page HTML [HTML] for indexing, metadata, canonical and accessibility issues."
    ],
    [
      "Internal links",
      "Plan an internal linking structure for [pages]. Suggest descriptive anchor text and identify orphan pages."
    ],
    [
      "Search performance",
      "Analyze this Search Console export [data]. Identify opportunities using clicks, impressions and position with caveats."
    ]
  ],
  "Marketing & advertising": [
    [
      "Campaign brief",
      "Write a campaign brief for [product] targeting [audience]. Include objective, message and channels."
    ],
    [
      "Ad copy",
      "Draft five truthful ad variations for [offer]. Include a clear call to action and avoid unsupported claims."
    ],
    [
      "Email campaign",
      "Draft a three-email sequence for [audience] about [offer]. Include subject lines and clear next steps."
    ],
    [
      "Content calendar",
      "Create a [duration] content calendar for [brand] with topics, formats, channels and goals."
    ],
    [
      "Campaign analysis",
      "Evaluate this campaign data [data]. Calculate relevant metrics, identify limitations and suggest experiments."
    ]
  ],
  "Social media": [
    [
      "Post ideas",
      "Suggest ten useful post ideas about [topic] for [audience] on [platform]."
    ],
    [
      "Caption",
      "Write three captions for [image or topic] with a [tone] voice and a clear call to action."
    ],
    [
      "Carousel",
      "Outline a social carousel about [topic] in [number] slides. Include concise text and visual direction."
    ],
    [
      "Short video script",
      "Write a [duration]-second social video script about [topic] with a hook, body and closing."
    ],
    [
      "Channel strategy",
      "Create a social content strategy for [brand]. Include audience, themes, cadence and measurement."
    ]
  ],
  "Career & recruitment": [
    [
      "Resume bullets",
      "Rewrite these experience notes [notes] into concise resume bullets. Use only achievements supported by my notes."
    ],
    [
      "Cover letter",
      "Draft a cover letter for [role] using this job description [description] and my experience [experience]."
    ],
    [
      "Interview practice",
      "Ask me [number] practice interview questions for [role]. Give feedback after each response."
    ],
    [
      "Skills plan",
      "Create a learning plan for [career goal] based on my current skills [skills] and available time [time]."
    ],
    [
      "Job comparison",
      "Compare these job descriptions [details] against my priorities [priorities]. Explain trade-offs without inventing facts."
    ]
  ],
  "Language & translation": [
    [
      "Translate text",
      "Translate [text] from [source language] to [target language]. Preserve meaning and explain ambiguous phrases."
    ],
    [
      "Grammar review",
      "Correct the grammar of [text] and explain the most important changes."
    ],
    [
      "Vocabulary tutor",
      "Teach [number] words in [language] about [topic] with pronunciation guidance and examples."
    ],
    [
      "Conversation practice",
      "Role-play a [language] conversation about [situation] at [level]. Correct my mistakes after each turn."
    ],
    [
      "Localization",
      "Adapt [content] for [locale]. Explain changes to tone, dates, units and cultural references."
    ]
  ],
  "Audio & podcasts": [
    [
      "Podcast outline",
      "Create a podcast episode outline about [topic] for [audience]. Include segments and approximate timing."
    ],
    [
      "Voiceover script",
      "Write a [duration]-second voiceover script for [video] with a [tone] delivery."
    ],
    [
      "Interview questions",
      "Draft thoughtful interview questions for a guest who works in [field]. Include follow-up questions."
    ],
    [
      "Audio editing plan",
      "Plan edits for this transcript [transcript]. Identify pauses, cuts and transitions without altering meaning."
    ],
    [
      "Sound design brief",
      "Describe an original sound design for [scene]. Specify layers, timing, dynamics and delivery format."
    ]
  ],
  "AI music prompts": [
    [
      "Instrumental mood",
      "Describe an original instrumental track with [mood], [tempo] and [instrumentation]. Specify structure and duration."
    ],
    [
      "Background music",
      "Write a music-generation brief for [video type]. Keep the arrangement unobtrusive and specify dynamics."
    ],
    [
      "Genre blend",
      "Describe an original track blending [genres]. Specify rhythm, instrumentation and production texture."
    ],
    [
      "Song structure",
      "Plan an original song structure for [theme]. Specify sections, energy and instrumentation."
    ],
    [
      "Audio production brief",
      "Write an original soundtrack brief for [scene]. Include tempo changes, motifs described in words and mixing goals."
    ]
  ],
  "Research & summaries": [
    [
      "Summarize text",
      "Summarize [text] in [length]. Preserve key claims and identify the main takeaway."
    ],
    [
      "Research questions",
      "Develop focused research questions about [topic]. Explain what evidence would answer each."
    ],
    [
      "Compare sources",
      "Compare these sources [sources] by claims, methods and limitations. Cite only information available."
    ],
    [
      "Literature review",
      "Create a literature review outline using [sources]. Group findings by theme and identify gaps."
    ],
    [
      "Evidence assessment",
      "Evaluate the evidence in [materials] for [claim]. Separate verified facts, assumptions and unresolved questions."
    ]
  ],
  "Data visualization & dashboards": [
    [
      "Chart brief",
      "Specify a chart for [dataset] to answer [question]. Include axis labels and accessible colors."
    ],
    [
      "Dashboard wireframe",
      "Design a dashboard layout for [audience] using [metrics]. Explain placement and filters."
    ],
    [
      "Excel chart",
      "Explain how to build a [chart type] in Excel using [data range]. Include steps and labels."
    ],
    [
      "Interactive dashboard",
      "Plan a dashboard with filters for [dimensions] and measures [metrics]. Include empty and error states."
    ],
    [
      "Visualization audit",
      "Review this chart specification [specification]. Identify misleading scales, accessibility issues and improvements."
    ]
  ],
  "Productivity & planning": [
    [
      "Task list",
      "Turn [notes] into a prioritized task list with owners, deadlines and dependencies."
    ],
    [
      "Weekly plan",
      "Build a weekly schedule around [commitments] and [goals]. Include realistic breaks."
    ],
    [
      "Project plan",
      "Create a project plan for [goal] with milestones, risks and acceptance criteria."
    ],
    [
      "Decision matrix",
      "Compare [options] using criteria [criteria]. Explain weights and uncertainty."
    ],
    [
      "Process improvement",
      "Analyze this workflow [workflow]. Identify bottlenecks and propose measurable improvements."
    ]
  ],
  "Presenting formulas & tutoring": [
    [
      "Formula explanation",
      "Explain [formula] in plain language. Define each variable and show one worked example."
    ],
    [
      "Step-by-step solution",
      "Solve [problem] step by step. State assumptions and verify the result."
    ],
    [
      "Practice worksheet",
      "Create [number] practice problems for [topic and level]. Provide answers in a separate section."
    ],
    [
      "Mistake analysis",
      "Review my solution [work] to [problem]. Identify the first mistake and explain how to fix it."
    ],
    [
      "Adaptive tutoring",
      "Tutor me in [subject]. Start by assessing my level, then adapt exercises based on my answers."
    ]
  ],
  "Design & UI/UX": [
    [
      "Wireframe",
      "Describe a wireframe for [page] with navigation, content hierarchy and mobile layout."
    ],
    [
      "Design system",
      "Define colors, typography, spacing and components for [product]. Include accessibility guidance."
    ],
    [
      "Usability review",
      "Review this interface description [description] for usability issues. Prioritize issues and suggest fixes."
    ],
    [
      "Onboarding flow",
      "Design an onboarding flow for [product]. Include steps, copy, empty states and error recovery."
    ],
    [
      "Prototype brief",
      "Write a prototype brief for [feature] with user flows, interaction states and usability test tasks."
    ]
  ],
  "Cybersecurity basics": [
    [
      "Security checklist",
      "Create a defensive security checklist for [application]. Include access control, updates and backups."
    ],
    [
      "Phishing awareness",
      "Explain common signs of phishing using safe examples and reporting steps."
    ],
    [
      "Secure code review",
      "Review [code] for security weaknesses. Explain risks and provide defensive fixes."
    ],
    [
      "Incident response",
      "Draft an incident response checklist for [organization]. Include containment, recovery and communications."
    ],
    [
      "Threat model",
      "Create a defensive threat model for [system]. Identify assets, trust boundaries and mitigations."
    ]
  ],
  "Legal document comprehension": [
    [
      "Plain language",
      "Explain this document [text] in plain language. Flag terms to verify with a qualified professional."
    ],
    [
      "Clause summary",
      "Summarize the obligations and deadlines in [clause]. Identify ambiguity without giving definitive legal advice."
    ],
    [
      "Comparison",
      "Compare these document versions [texts]. List substantive changes and questions for review."
    ],
    [
      "Meeting preparation",
      "Prepare questions for a qualified adviser about [document or situation]. State missing context."
    ],
    [
      "Policy outline",
      "Draft a general policy outline for [topic] in [jurisdiction]. Flag areas requiring local legal review."
    ]
  ],
  "Health information literacy": [
    [
      "Explain a term",
      "Explain the general meaning of [medical term] in plain language. Include questions to ask a clinician."
    ],
    [
      "Visit preparation",
      "Help me prepare questions for a clinician about [concern]. Organize symptoms and relevant history I provide."
    ],
    [
      "Source review",
      "Summarize this health information [source]. Distinguish evidence from claims and note limitations."
    ],
    [
      "Wellness information",
      "Explain general public-health guidance about [topic]. Cite authoritative sources where available and note uncertainty."
    ],
    [
      "Medical report glossary",
      "Define unfamiliar terms in this report [redacted text]. Avoid diagnosing and suggest questions for a clinician."
    ]
  ],
  "AI prompt engineering": [
    [
      "Prompt structure",
      "Turn [goal] into a prompt with role, context, task, constraints and output format."
    ],
    [
      "Few-shot examples",
      "Create a prompt for [task] with three representative input-output examples based on [requirements]."
    ],
    [
      "Structured response",
      "Write a prompt that returns [task] in [JSON or table] with a clear schema and validation rules."
    ],
    [
      "Prompt evaluation",
      "Design a test set for this prompt [prompt]. Include normal, edge and ambiguous inputs with scoring criteria."
    ],
    [
      "Iterative refinement",
      "Develop a prompt refinement plan for [task]. Compare variants against a fixed test set and document failures."
    ]
  ],
  "Research coding & documentation": [
    [
      "README",
      "Write a README for [project] with setup, usage, examples and troubleshooting."
    ],
    [
      "API documentation",
      "Document [API] with endpoints, parameters, responses and examples."
    ],
    [
      "Test plan",
      "Create a test plan for [feature]. Include normal, boundary and failure cases."
    ],
    [
      "Code explanation",
      "Explain this code [code] for [audience]. Describe data flow and important assumptions."
    ],
    [
      "Architecture decision",
      "Draft an architecture decision record for [decision] with context, alternatives and consequences."
    ]
  ]
};
