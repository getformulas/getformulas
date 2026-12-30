/* Original prompt briefs. Five distinct workflows per topic, 775 additions. */
const expansionWorkflows = {
  image: [
    ["Create a scene", "Create an original image of {topic}. Specify the focal subject, environment, lighting, composition and a 3:2 frame. Keep details coherent."],
    ["Art direction", "Develop an art-direction brief for {topic}. Propose a restrained palette, material textures, framing and three visual references described in words. Include a square crop plan."],
    ["Variation study", "Create three distinct image variations of {topic}. Keep the subject consistent while changing camera angle, lighting and background. Label each variation."],
    ["Campaign image", "Design a wide campaign image for {topic}. Leave clean space on the left for a headline added later. Describe the visual hierarchy and accessible contrast."],
    ["Revision brief", "Write an image-editing brief for a supplied image of {topic}. Preserve the main subject and perspective. Improve exposure and distracting background details; list checks before export."]
  ],
  video: [
    ["Single shot", "Write a video-generation prompt for {topic}. Describe one continuous six-second shot, subject motion, camera movement, lighting and the final frame."],
    ["Storyboard", "Create a three-shot storyboard for {topic}. Give each shot a duration, framing, action and transition. Maintain visual continuity across shots."],
    ["Image to video", "Using my supplied still of {topic}, write a motion prompt that preserves its composition. Describe subtle subject motion, camera movement and a stable ending."],
    ["Vertical short", "Plan a 15-second vertical video about {topic}. Include a clear opening, three timed beats and a closing frame. Keep key visuals inside the central safe area."],
    ["Continuity review", "Create a video prompt and review checklist for {topic}. Define the subject appearance, scene geography, camera direction and lighting for three shots. Flag continuity risks."]
  ],
  music: [
    ["Instrumental brief", "Write an original instrumental music-generation prompt for {topic}. Specify mood, tempo, instrumentation, arrangement and an ending. Avoid imitating existing songs."],
    ["Sound palette", "Develop an original sound palette for {topic}. Describe acoustic and electronic layers, texture, dynamics and stereo placement. Include a short generation prompt."],
    ["Timed arrangement", "Write an original 60-second music brief for {topic}. Describe the opening, development and resolution with timestamps, tempo and instrumentation. Avoid recognizable melodies."],
    ["Background score", "Create an original background-score prompt for {topic}. Keep the arrangement sparse enough for speech, with controlled dynamics and a clean loop point."],
    ["Alternate versions", "Write three original music prompts for {topic}: calm, energetic and reflective. Specify instrumentation and tempo for each without referencing existing tracks or artists."]
  ],
  audio: [
    ["Sound effect", "Write a sound-generation brief for {topic}. Specify the source, duration, distance, texture and clean start and end points."],
    ["Ambience", "Create an environmental audio prompt for {topic}. Describe foreground and background layers, spatial perspective and a seamless loop."],
    ["Audio edit", "Plan a non-destructive audio edit for a supplied recording of {topic}. List noise, level and continuity checks. Preserve the original meaning."],
    ["Narration brief", "Write a voiceover direction brief for {topic}. Specify audience, pacing, pronunciation and tone. Use a generic voice and include a short original sample script."],
    ["Mix plan", "Plan an audio mix for {topic}. Identify dialogue, effects and background layers, relative levels and quality checks. State assumptions about the source files."]
  ],
  code: [
    ["Build", "Create a small working implementation for {topic}. State the language and assumptions, validate inputs and include a runnable example."],
    ["Review", "Review a proposed implementation of {topic}. Provide a checklist for correctness, accessibility or security as relevant, and explain the highest-priority fixes."],
    ["Test", "Design tests for {topic}. Include normal, boundary and invalid inputs, expected results and a minimal automated test example."],
    ["Debug", "Describe a systematic debugging plan for {topic}. Ask for missing logs or code, list likely causes and show how to verify each hypothesis."],
    ["Document", "Draft developer documentation for {topic}. Include setup, an example request or input, expected output, limitations and troubleshooting steps."]
  ],
  sheet: [
    ["Build table", "Design a spreadsheet for {topic}. Specify column names, data types, five fictional sample rows and formulas with cell references."],
    ["Calculate", "Develop spreadsheet formulas for {topic}. Explain each formula, show sample input and output, and handle blank or zero values."],
    ["Dashboard", "Plan a spreadsheet dashboard for {topic}. Define three metrics, their formulas, suitable charts and refresh steps using sample data."],
    ["Clean data", "Write a spreadsheet data-cleaning workflow for {topic}. Include duplicate checks, date and number validation, and formulas for common errors."],
    ["Audit", "Create a spreadsheet audit checklist for {topic}. Include reconciliation formulas, error flags and a worked example with fictional numbers."]
  ],
  work: [
    ["Plan", "Create a practical plan for {topic}. Define the goal, audience, milestones, resources and measurable success criteria. Label assumptions."],
    ["Compare", "Compare three approaches to {topic}. Use a decision table with costs, benefits, risks and evidence needed. Avoid inventing statistics."],
    ["Draft", "Draft a concise working document for {topic}. Include an executive summary, recommended actions, owners and next steps."],
    ["Analyze", "Design an analysis of {topic}. Specify the data needed, calculation methods, limitations and a worked example using fictional data."],
    ["Improve", "Develop an improvement checklist for {topic}. Prioritize actions by impact and effort, and define a way to measure progress."]
  ],
  study: [
    ["Explain", "Teach {topic} to a beginner using a clear explanation, a worked example and a short comprehension check."],
    ["Practice", "Create eight original practice questions about {topic}, from basic to advanced. Include a separate answer key with reasoning."],
    ["Study plan", "Build a seven-day study plan for {topic} with 30 minutes per day. Include spaced review, practice and a final self-check."],
    ["Common mistakes", "Identify five common misconceptions about {topic}. Explain each correction with a concrete example and a quick exercise."],
    ["Assessment", "Create a short assessment on {topic}. Include learning objectives, a mix of question types, a marking guide and explanations."]
  ]
};
const expansionTopics = [
  ["AI image · Product studios","image",["a ceramic coffee cup on a stone plinth","a matte wireless headphone case","a botanical skincare bottle","a brushed steel desk lamp","a colorful running shoe"]],
  ["AI image · Editorial photography","image",["an independent bookshop at opening time","a textile artist in a sunlit studio","a street food stall in the rain","a gardener arranging seedlings","a maker repairing a vintage radio"]],
  ["AI image · Illustration","image",["a mountain village in watercolor","a playful underwater classroom","a geometric botanical poster","a friendly robot in a library","a seasonal harvest illustration"]],
  ["AI image · Branding","image",["a fictional tea shop emblem","a modern study app identity","a neighborhood bakery wordmark concept","a minimal travel journal cover","a circular renewable energy emblem"]],
  ["AI image · Architecture","image",["a compact reading room","a tropical courtyard house","a timber community library","a small urban rooftop garden","a sunlit museum atrium"]],
  ["AI image · 3D renders","image",["an iridescent twisted torus","a translucent geometric sculpture","a miniature botanical greenhouse","a playful clay desk organizer","a modular abstract object"]],
  ["AI image · Social creative","image",["a fictional cafe launch","a weekend reading challenge","a stationery collection","a community science fair","a reference-guided travel journal campaign"]],
  ["AI image · Learning visuals","image",["the water cycle","a geometric cross section","a plant cell diagram","a map of basic fractions","a simple electrical circuit"]],
  ["AI video · Product films","video",["a ceramic cup rotating on a plinth","a lamp switching on in a studio","headphones emerging from a case","a sneaker on a rotating display","a bottle in a soft-lit setting"]],
  ["AI video · Cinematic scenes","video",["a train crossing a misty valley","a lighthouse at dusk","a bookshop opening in morning light","a forest path after rain","a city street at blue hour"]],
  ["AI video · Animation","video",["a paper bird unfolding its wings","a clay character planting a seed","a geometric shape changing color","a playful robot stacking blocks","a hand-drawn wave becoming a cloud"]],
  ["AI video · Explainers","video",["how fractions combine","the water cycle","a spreadsheet chart updating","a simple circuit lighting a bulb","the stages of seed germination"]],
  ["AI video · Social shorts","video",["a morning coffee ritual","a quick desk organization routine","a stationery unboxing","a book club invitation","a small garden tour"]],
  ["AI video · Environment loops","video",["rain on a window","clouds over a mountain lake","a warm reading nook","a slow-moving aquarium scene","sunlight through a greenhouse with a seamless loop"]],
  ["AI music · Instrumental","music",["a focused study session","a quiet morning cafe","a scenic travel montage","a calm reading room","a playful science lesson"]],
  ["AI music · Film scoring","music",["a gentle lighthouse scene","a train journey through hills","a hopeful community story","a quiet mystery scene","a futuristic city reveal with timed scene changes"]],
  ["AI music · Background tracks","music",["a software tutorial","a product walkthrough","a classroom presentation","a cooking demonstration","a short documentary"]],
  ["AI music · Arrangement","music",["an original piano and strings piece","a light electronic instrumental","a warm acoustic ensemble","a restrained ambient texture","a bright percussion-led cue"]],
  ["AI music · Sonic branding","music",["a fictional learning app intro","a podcast opening","a short product reveal","a community event ident","a digital notebook outro"]],
  ["AI audio · Sound design","audio",["a ceramic cup placed on wood","a pencil writing on paper","rain on a glass roof","a soft interface confirmation","a book opening and closing"]],
  ["AI audio · Podcasts","audio",["a conversation about spreadsheets","a science interview","a study skills episode","a travel journal reading","a small business discussion"]],
  ["Coding · Web interfaces","code",["a responsive formula search page","an accessible expense dashboard","a percentage calculator","a keyboard-friendly menu","a sortable product table"]],
  ["Coding · Python","code",["a CSV sales summary","a monthly budget script","a unit conversion module","a study quiz command-line app","a missing-data report"]],
  ["Coding · JavaScript","code",["a searchable prompt library","a tax calculator","a local favorites list","a paginated directory","a form validation module"]],
  ["Coding · APIs and testing","code",["a public product catalog API","a weather data client","a reporting endpoint","a rate-limited search endpoint","a document upload validator"]],
  ["Excel · Worksheets","sheet",["a monthly household budget","a small shop invoice register","a student marksheet","a purchase order tracker","a travel expense report"]],
  ["Excel · Analysis","sheet",["regional sales performance","inventory turnover","monthly revenue trends","customer order frequency","project cost variance"]],
  ["Google Sheets · Collaboration","sheet",["a shared team schedule","a community event budget","a volunteer roster","a content calendar","a feedback tracker"]],
  ["Business · Planning","work",["a neighborhood stationery shop","a tutoring service","a digital template store","a local cafe","a small online bookshop"]],
  ["Business · Marketing","work",["a fictional learning website launch","a newsletter campaign","a product page refresh","a community workshop","a seasonal stationery promotion"]],
  ["Business · Finance","work",["a monthly cash flow review","a break-even estimate","a vendor cost comparison","a subscription budget","a pricing sensitivity analysis"]],
  ["Education · Mathematics","study",["equivalent fractions","linear equations","percentage change","areas of triangles","introductory probability"]],
  ["Education · Science","study",["the water cycle","conservation of mass","Ohm's law","plant photosynthesis","speed and distance"]]
];
const expandedGroups = Object.fromEntries(expansionTopics.map(([category,family,topics]) => [
  category, topics.flatMap(topic => expansionWorkflows[family].map(([task,pattern],i) => ({
    title: task + " · " + topic,
    prompt: pattern.replace("{topic}",topic),
    level: i < 2 ? "Beginner" : i < 4 ? "Intermediate" : "Advanced",
    family
  })))
]));
function expansionVisual(record) {
  if (record.family !== "image") return null;
  const topic=record.title.split(" · ").slice(1).join(" · ");
  if (topic==="a mountain village in watercolor") return ["watercolor.jpg",null];
  if (topic==="an iridescent twisted torus") return ["torus.jpg",null];
  return null;
}
function expansionDirection(record) {
  const topic=record.title.split(" · ").slice(1).join(" · ");
  const examples={
    image:"Frame "+topic+" with a clear focal point, soft side light and a restrained teal-and-amber palette. Check edges and proportions before export.",
    video:"For "+topic+", open with a wide establishing frame, move slowly toward the subject, then hold the final composition. Check motion and continuity between frames.",
    music:"For "+topic+", try a 90 BPM instrumental with soft piano, warm bass and light percussion. Introduce layers gradually and resolve with a clean ending.",
    audio:"For "+topic+", record or generate a clean foreground layer and a quieter room-tone layer. Check peaks, background noise and the edit points.",
    code:"For "+topic+", define the input and expected output first. Test a normal case, an empty input and an invalid input before documenting the result.",
    sheet:"For "+topic+", use columns A: Item, B: Quantity, C: Unit cost and D: Total. With 3 and 120 in B2 and C2, =B2*C2 returns 360. Adapt the columns to the task.",
    work:"For "+topic+", define the goal, assign an owner and set a review date. Compare options using cost, effort and measurable outcomes.",
    study:"For "+topic+", begin with a simple explanation, work through one example and finish with three practice questions and an answer check."
  };
  return examples[record.family] || "";
}
