import { REQUIREMENT_5_LANGUAGE_NOTE, REQUIREMENT_5_LANGUAGES } from "./languages";

// Original lessons for Troop 99. Facts follow the 2025 Programming merit badge requirements
// and the 2025 Programming pamphlet (ISBN 978-0-8395-0029-2). Wording here is original.
// Trace labels such as P87 point at the pamphlet page a card is based on. No pamphlet
// text is copied.

export type LessonLink = { href: string; label: string };

export type LessonExample = {
  title: string;
  language: "python" | "javascript" | "lua";
  code: string;
};

export type LessonCard = {
  title: string;
  body: string[];
  tip?: string;
  trace?: string;
  links?: LessonLink[];
  examples?: LessonExample[];
};

export type QuestionChoice = { value: string; label: string };

export type Question = {
  id: string;
  req: string;
  prompt: string;
  help?: string;
  rows?: number;
  /** Set only on Requirement 6. The question counts only when 6.choice matches. */
  option?: "6a" | "6b";
  choices?: QuestionChoice[];
};

export type Signoff = { id: string; req: string; label: string };

export type Module = {
  id: string;
  number: number;
  title: string;
  summary: string;
  reqs: string[];
  lesson: LessonCard[];
  questions: Question[];
  signoffs: Signoff[];
  codeLab?: boolean;
};

export const DIGITAL_SAFETY_VIDEO =
  "https://filestore.scouting.org/filestore/YPSAT/YT%20Mod1%20Final%20Master%20Small.mp4";

export const MODULES: Module[] = [
  {
    id: "m1",
    number: 1,
    title: "Safety",
    summary:
      "Watch the Digital Safety video with permission, then learn how to prevent and care for programming injuries.",
    reqs: ["1a", "1b"],
    lesson: [
      {
        title: "Requirement 1(a): the Digital Safety video",
        trace: "Requirement 1(a)",
        body: [
          "Requirement 1(a) is to view the Personal Safety Awareness video called Digital Safety. Do that only with a parent or guardian's permission.",
          "This badge does not add a Cyber Chip. Watching that video, with permission, is the online-safety step. Your counselor records the check-off after you have talked about it. The app never marks it complete on its own.",
        ],
        links: [
          { href: DIGITAL_SAFETY_VIDEO, label: "Personal Safety Awareness video: Digital Safety" },
        ],
        tip: "Open the video only after a parent or guardian says you may.",
      },
      {
        title: "Security ideas that belong with digital safety",
        trace: "P71–P74, P91",
        body: [
          "Security works best when it is planned from the start, because people who break into systems — often called hackers in this discussion — look for gaps.",
          "Three goals show up together: confidentiality (only the right people see the information), integrity (the information stays accurate and unaltered), and availability (the system is there when it is needed). A flood of fake traffic, sometimes from computers taken over as zombies, attacks availability.",
          "Identity theft is someone using your personal information as if they were you. Malware is software meant to cause harm. A trojan pretends to be useful. A worm copies itself across a network.",
          "Home protections named in the pamphlet include encrypted Wi-Fi, installing security patches, keeping backups, and having a spare battery. Two-factor identification checks something you know, something you have, or something you are.",
        ],
      },
      {
        title: "Repetitive stress and other strains",
        trace: "P87–P88",
        body: [
          "Programming injuries can look a lot like sports injuries. A repetitive stress injury (RSI) starts when the same motion pulls on a tendon or muscle faster than the body can recover. The area gets irritated, and the body sends extra fluid there.",
          "Carpal tunnel syndrome is swelling in the narrow tunnel of the wrist that surrounds nerves. It can cause pain, tingling, or numbness. Cervical radiculopathy is a squeezed disk in the neck, sometimes from cradling a phone on the shoulder. Epicondylitis is what people call tennis elbow. Reflex sympathetic dystrophy can leave the hands dry and swollen, with less muscle control. Tendonitis is a tendon that is torn or inflamed.",
          "Dehydration, back pain, eyestrain, and headaches show up alongside RSIs.",
        ],
      },
      {
        title: "Ergonomics: set up the workstation",
        trace: "P86, P89",
        body: [
          "Ergonomics is the science of designing equipment so people tire less and hurt less. A useful setup looks like this: the monitor is about an arm's length away (roughly 18 to 24 inches); the top of the screen is about eye level and you look slightly downward; knees are open at about 90 to 120 degrees; elbows are near 90 degrees; wrists are straight and supported; the mouse sits in front of the elbow; the keyboard is at elbow height; your back rests on the chair and makes about a 90-degree angle with your legs; feet are flat on the floor or a footrest; your head stays balanced instead of tipping.",
          "A kinder workstation also has enough indirect light, a monitor at eye level, a keyboard at elbow height, padding in front of the keyboard, support you can adjust at the lower back, and a footrest.",
        ],
      },
      {
        title: "Prevention, breaks, first aid, and electricity",
        trace: "P88–P89",
        body: [
          "Prevent trouble with a good setup, real posture, and breaks. Drink water — about four 8-ounce glasses a day. Soda and juice do not take water's place. Keep the room well lit, keep the monitor from glaring, and avoid a huge brightness jump between the screen and the room.",
          "On an eye break, look at something more than 20 feet away. On a typing break, rest your hands relaxed, flat, and straight. Take a rest break about every 30 minutes. An exercise break means standing up, stretching, rotating your head and shoulders, and moving your arms and legs.",
          "First aid for an RSI: an ice pack; an elastic support that is not tight enough to cut off circulation; rest; an anti-inflammatory pain reliever only as a physician recommends; heat is sometimes used after 24 hours; gentle movement as the pain eases. Get medical help if the pain is severe or will not go away.",
          "Electrical safety: keep food and drinks away from machines that are plugged in, store cords so nobody trips, use proper grounding, and unplug equipment when it is not in use — especially in a thunderstorm.",
        ],
        tip: "If something hurts and does not fade, tell an adult and a doctor. Do not try to push through it.",
      },
    ],
    questions: [
      {
        id: "1a.q1",
        req: "1a",
        prompt:
          "With a parent or guardian's permission, watch the Personal Safety Awareness video called Digital Safety. What is one idea from it you want to remember?",
        help: "The video link is on the first lesson card. Your counselor also confirms permission in person.",
        rows: 4,
      },
      {
        id: "1a.q2",
        req: "1a",
        prompt: "What did you and your parent or guardian talk about after the video?",
        rows: 4,
      },
      {
        id: "1a.q3",
        req: "1a",
        prompt:
          "In your own words, explain one security idea from the lesson: hackers, confidentiality / integrity / availability, identity theft, or malware (including a trojan or a worm).",
        rows: 4,
      },
      {
        id: "1b.q1",
        req: "1b",
        prompt:
          "How can you prevent eyestrain while programming, and what should you do on an eye break?",
        rows: 4,
      },
      {
        id: "1b.q2",
        req: "1b",
        prompt:
          "What is a repetitive stress injury? Name at least two kinds from the lesson and two ways to prevent them.",
        rows: 5,
      },
      {
        id: "1b.q3",
        req: "1b",
        prompt:
          "Describe first aid for an RSI, and one electrical-safety or hydration rule for a programming session.",
        rows: 4,
      },
    ],
    signoffs: [
      {
        id: "1a.permission",
        req: "1a",
        label:
          "Parent or guardian permission confirmed, and the Digital Safety video was discussed",
      },
      {
        id: "1b.discussion",
        req: "1b",
        label:
          "Discussed first aid and prevention for programming injuries, including repetitive stress and eyestrain",
      },
    ],
  },
  {
    id: "m2",
    number: 2,
    title: "History of Programming",
    summary: "Milestones from punched cards to the web, and how languages changed.",
    reqs: ["2"],
    lesson: [
      {
        title: "Looms, bits, and machine code",
        trace: "P12–P14 · Requirement 2",
        body: [
          "In the early 1800s, the French weaver Joseph-Marie Jacquard built a loom that followed instructions punched into cards. Swap the cards and the cloth pattern changed. That idea — stored instructions — became a root of programming.",
          "Binary, or machine code, is a machine's own language. 1 means on and 0 means off. Every modern language eventually turns human instructions into binary. Machine code is hard to read and tedious to write.",
          "A bit is one of those on/off digits. A byte is eight bits. ASCII is a code that maps characters to bytes. The letters B, S, and A are 01000010, 01010011, and 01000001.",
        ],
      },
      {
        title: "Assembly, then languages that travel",
        trace: "P15–P17",
        body: [
          "Assembly language uses names instead of raw numbers. It is tied to one kind of processor, so it is not portable. Processors still end up running higher-level languages by way of that low level.",
          "In the 1950s and 1960s, languages such as BASIC, Fortran, and LISP could move across processors and operating systems. Pascal was built to teach newer computer-science ideas. Fortran and COBOL were shaped for science and for business.",
          "FORTRAN means Formula Translation. It appeared in the 1950s for science and engineering, and it is still used on supercomputers for work such as weather and climate models. COBOL (COmmon Business-Oriented Language) processes business data for banks, utilities, manufacturers, and government. Pascal, named for Blaise Pascal, encouraged structured programming: code that is cleaner and easier to test, debug, and change. It was used for a long time to teach beginners.",
          "The pamphlet notes that more than 2,500 programming languages exist.",
        ],
        tip: "A strong milestone answer says what happened, about when, and why it mattered. You need at least three.",
      },
      {
        title: "C, shared ideas, and objects",
        trace: "P18–P21",
        body: [
          "C was designed for UNIX, a multiuser operating system from 1969. Most general-purpose operating-system code is C or C++. People also use C to build other languages, to program robots, and for scientific engineering.",
          "John von Neumann (1903–1957) described conditional control transfer. That idea led to subroutines, loops, branches such as if/then, and libraries of reusable code so programmers do not rebuild the same solution every time.",
          "Object-oriented programming organizes a program as objects that interact. The idea was visible by the mid-1960s. Simula arrived in the 1960s, Smalltalk in the 1970s, C++ and Eiffel in the 1980s, and Java in the 1990s. C++ began in 1979 as “C with Classes.” Most graphical operating systems, including Windows, are written in C++. Java, from 1995, is machine independent: write it once and run it in many places. C# is aimed at Windows environments.",
        ],
      },
      {
        title: "Hello World and the web",
        trace: "P21–P23",
        body: [
          "The Hello World tradition is traced to Brian Kernighan's 1974 tutorial for a language called B. The best-known example is in Kernighan and Ritchie's 1978 book on C.",
          "The web is files on internet servers, fetched with HTTP. HTML was the first language created specifically for the web, and it describes structure. JavaScript was released in 1995, at first under the name LiveScript, to make pages respond to people. PHP builds pages that change; the name started as Personal Home Page and later became PHP: Hypertext Preprocessor.",
        ],
      },
    ],
    questions: [
      {
        id: "2a.q1",
        req: "2",
        prompt:
          "Historical milestone #1: What happened, about when, and why was it important to programming?",
        rows: 4,
      },
      {
        id: "2a.q2",
        req: "2",
        prompt:
          "Historical milestone #2: What happened, about when, and why was it important to programming?",
        rows: 4,
      },
      {
        id: "2a.q3",
        req: "2",
        prompt:
          "Historical milestone #3: What happened, about when, and why was it important to programming?",
        rows: 4,
      },
      {
        id: "2b.q1",
        req: "2",
        prompt:
          "Describe how programming languages evolved, from machine code toward the languages people use now. What problem did each big change solve?",
        rows: 6,
      },
    ],
    signoffs: [
      {
        id: "2.discussion",
        req: "2",
        label:
          "Discussed the history of programming and the evolution of programming languages, including at least three milestones",
      },
    ],
  },
  {
    id: "m3",
    number: 3,
    title: "General Knowledge",
    summary:
      "What programming is, five languages and their industries, and three devices you rely on.",
    reqs: ["3a", "3b"],
    lesson: [
      {
        title: "A computer does exactly what it is told",
        trace: "P25",
        body: [
          "A computer does what its instructions say — nothing more and nothing less. Doing that over and over, very fast, is a big part of why programmed machines changed everyday life.",
          "Programmed devices include smartphones, DVD players, digital cameras, thermostats, garage door openers, remote controls, wristwatches, alarm clocks, traffic lights, industrial robots, and musical greeting cards.",
          "A processor turns circuits on and off and works with memory, displays, and motors. Programming is turning an idea into instructions.",
        ],
      },
      {
        title: "Plan the work, then work the plan",
        trace: "P26–P30",
        body: [
          "Instructions have to be step by step. A decision can use only what the program can sense or has been told. Flowcharts draw that path: a rectangle is a process, and a diamond is a yes/no or true/false decision. That two-way choice is one reason computers use binary.",
          "Step 1 is requirements: say what the program is for. Plan the work, then work the plan. The pamphlet's planning motto is the Six P's — a nudge to plan properly before the programming starts.",
          "Step 2 is design. You might use a flowchart, a data-flow diagram, a system diagram, a storyboard, an object-oriented design, a database design, a network diagram, plain sentences, or pseudocode. Pseudocode for a robot that should drive until it meets a wall is just the steps in order: move, read the sensor, turn around if a wall is there, otherwise keep going, and repeat. State diagrams fit machines with clear situations, such as a garage door that waits, raises, waits, and lowers. LabVIEW is an example of a data-flow way of designing.",
          "Step 3 is coding. Interpreted languages run right away. JavaScript, VBScript, PHP, and Perl are examples: quick to try, and they may not use the processor's full power. Compiled languages are turned from source code into machine code by a compiler. C++, Java, and Visual Basic are examples. Source code is the text the programmer wrote.",
          "Choose a language because of what the program must do and what hardware it must run on. The companion site is scoutlife.org/programming.",
        ],
      },
      {
        title: "Sequences, choices, and loops",
        trace: "P31, P36",
        body: [
          "A linear program is one instruction after another. A structured program also repeats and chooses: loops, go to, if/then, and while.",
          "Loops include for, while, and repeat. An infinite loop never ends and can crash the program. That is why the Code Lab has a Stop button.",
        ],
      },
      {
        title: "Five languages, and why a field uses them",
        trace: "P11–P70 · Requirement 3(a)",
        body: [
          "Pick five languages below. For each one, name an industry and a reason that comes from how the language works: portability, readability, the platform it targets, speed, or the habits of that industry.",
          "Python is a scripting language. Indentation forms its if/else blocks. It runs on many platforms, has no separate compile step, and reads clearly. It shows up in scripting and in science and engineering.",
          "JavaScript is a free scripting language for dynamic websites. It is already in the browser. It can read input from HTML and decide what to show. HTML, CSS, and XML are markup: they describe how information is structured or laid out. HTML gives a page its structure.",
          "SQL is a special-purpose language for relational databases. It runs when a person interacts with the database. Its core actions include SELECT, INSERT, UPDATE, and DELETE. Websites use it constantly.",
          "Java is free, runs on many platforms, and is described as write once, run anywhere. It dates to 1995 and is used for web applications of many sizes. C and C++ show up in operating systems, robots, and scientific engineering, and they are compiled. C# is object-oriented and used for Windows apps, including phone apps. Visual Basic .NET is object-oriented and used in Windows environments.",
          "PHP is free and open source, builds dynamic pages, can send database commands, and is often used on smaller web projects. Objective-C is a compiled, fully object-oriented language that grew from C and is used on Apple devices. Ruby is an open-source object-oriented language used for web applications. MATLAB is a scripting language with tools for numeric analysis, used in science, engineering, and math.",
          "Ladder logic looks like a drawing of relay wiring. It programs PLCs, the controllers in factories. NXT-G, EasyC, and Scratch are graphical or block languages used with LEGO Mindstorms, VEX, and with beginners learning animation and games. Fortran, COBOL, and Pascal still stand for science and supercomputing, business data, and teaching structured programming. .NET is used for large web apps on Windows-based servers.",
        ],
      },
      {
        title: "Where the code is hiding",
        trace: "P33–P75 · Requirement 3(b)",
        body: [
          "Programming shows up in almost every part of modern life. A car can carry dozens to hundreds of processors.",
          "On phones, almost everything you touch is software. The operating system is a framework. Some apps are built like websites in JavaScript. Others mix approaches, including drag-and-drop screens. An interface is how the computer and the person communicate.",
          "Businesses program point-of-sale lanes (receipt printers, card readers, cash drawers — peripherals are devices outside the computer), warehouse inventory, accounting, and office documents. A troop example is a program that tracks patrol dues.",
          "Factories use robots controlled by PLCs. Before that, relays did the switching. MODICON, in the late 1960s, was the first general-purpose PLC. Ladder logic draws a power rail, contacts, coils, and rungs. A PLC is built to be rugged, to repeat a task, and to handle many inputs and outputs.",
          "Robots sense and react. Inputs can be a keyboard, a pendant, or sensors. A robot program often has sections for safety, the user interface, actions, position, and movement. Languages include C and C++ and graphical tools. The four D's — dirty, dangerous, difficult, and dull — are jobs robots are asked to take. Competitions include BEST, FRC, FTC, FLL, MATE, and VEX.",
          "Web work uses four groups of languages: query, scripting, markup, and programming. A database is like a digital file cabinet. A request moves through layers; the programming language is the powerhouse, and the presentation layer is what you see. View Source on a page shows the markup the browser received.",
          "Graphics are pixels. Each RGB channel runs from 0 to 255, which multiplies out to 16,777,216 colors. Animation uses frames. Other pieces are streaming, 3-D, trigonometry, special effects, and tools such as Scratch.",
          "Entertainment devices include smart TVs, jump drives, game consoles, disc players, and set-top boxes (OpenTV is one system). Outdoors you meet GPS units, music players, and e-books. Careers sit in games, movies and TV, and motion capture.",
          "Science programs run chemical instruments such as a gas chromatograph, materials tests, weather models on a grid of points using supercomputers, and simulations for drug research.",
          "Engineering fields include electrical, mechanical, civil, chemical, computer, and aerospace. Computer models can stand in for wind tunnels and scale models. CAD, plus checks for flaws, fit, and stress, is everyday work. Languages named for this work include Fortran, C, C++, BASIC, Pascal, Java, and Ada, including parallel and object-oriented styles.",
          "Cars contain networks, anti-lock brakes, a remote key, and a dashboard full of software. A typical car has about 50 million lines of code, and a luxury car can reach about 100 million. Traffic lights, timers, and sensors in the road are programmed too.",
          "Airplanes, trains, ships, and mass transit depend on software, and safety-critical systems are tested heavily.",
          "Information security covers hackers, encryption, credentials, logs, biometrics, and fail-safe devices, plus the confidentiality / integrity / availability goals, home-network habits, reverse engineering, two-factor identification, and identity theft.",
          "For requirement 3(b), choose three programmed devices you rely on. They can come from any of these lists. Say what the device's software helps it do.",
        ],
        tip: "Input, decision, output — the same pattern as your Code Lab projects.",
      },
    ],
    questions: [
      {
        id: "3a.q1",
        req: "3a",
        prompt:
          "List five programming languages in use today. For each, name the industry or industries that use it most and why that language fits.",
        help: "Use languages from the lesson. Format: Language — Industry — Reason.",
        rows: 8,
      },
      {
        id: "3b.q1",
        req: "3b",
        prompt:
          "Programmed device #1 that you rely on: what is it, and what does its software help it do?",
        rows: 3,
      },
      {
        id: "3b.q2",
        req: "3b",
        prompt:
          "Programmed device #2 that you rely on: what is it, and what does its software help it do?",
        rows: 3,
      },
      {
        id: "3b.q3",
        req: "3b",
        prompt:
          "Programmed device #3 that you rely on: what is it, and what does its software help it do?",
        rows: 3,
      },
    ],
    signoffs: [],
  },
  {
    id: "m4",
    number: 4,
    title: "Intellectual Property",
    summary: "Copyright, patent, trademark, trade secret, licenses, and respecting software terms.",
    reqs: ["4a", "4b", "4c"],
    lesson: [
      {
        title: "Creations you cannot hold",
        trace: "P79 · Requirement 4(a)",
        body: [
          "Intellectual property covers creations you cannot pick up, such as ideas, plans, and designs. For a program, the value is in the programming, not in the disk or the download.",
          "Four types protect computer programs: copyright, patent, trademark, and trade secret.",
        ],
      },
      {
        title: "Copyright and patents",
        trace: "P79–P82",
        body: [
          "Copyright protects one particular expression of an idea, not the idea itself. It applies automatically once the work is created and stored in a tangible form. A game's background art and its specific instructions can be protected, while someone else may still make a different game that feels similar, as long as they do not copy yours.",
          "The Digital Millennium Copyright Act of 1998 penalizes attempts to get around copy protection.",
          "A patent protects a useful, new process, machine, manufactured item, or composition of matter. You apply at the U.S. Patent and Trademark Office. An examiner checks that the invention is new and useful. The process is long and often needs a patent attorney or agent. A patent can stop others from making, using, selling, or importing the invention.",
        ],
      },
      {
        title: "Trademarks and trade secrets",
        trace: "P82–P83",
        body: [
          "A trademark is a word, phrase, symbol, sound, or color that tells buyers who the product comes from. Rights come from using it. ™ means someone claims the mark. ® means it is registered with the USPTO. A made-up game title is the pamphlet's kind of example.",
          "A trade secret is information that is valuable because it stays secret, and the owner uses strong measures to keep it that way. It lasts only while it remains secret. Source code is a common example. Contracts such as nondisclosure agreements support that secrecy. A trade secret does not stop someone else who develops the same idea on their own.",
        ],
      },
      {
        title: "Licensing is not the same as owning",
        trace: "P84 · Requirement 4(b)",
        body: [
          "When a company sells software, it usually sells permission to use it. That permission is a license. It is closer to renting a bike than to buying the bike. The license's terms and conditions say what you may do.",
          "Owning something means you control it. Licensing means you follow the owner's rules about copying, sharing, or changing it.",
        ],
      },
      {
        title: "Freeware, open source, commercial software, and piracy",
        trace: "P84–P85, P90 · Requirement 4(c)",
        body: [
          "Freeware costs nothing, but it may limit who can use it or whether you may give it away. Shareware asks for a donation or a fee. A demo or trial stops after a time limit or locks features.",
          "Open source is a kind of freeware that covers both the program you run and the source code. It can still have restrictions you must follow.",
          "Commercial software is produced commercially and purchased for use.",
          "Software piracy is using software without permission. A 2011 study from the Business Software Alliance reported a 42 percent global piracy rate and $63.4 billion in related losses. The FBI investigates piracy and publishes a warning seal.",
          "A Scout is trustworthy. Use software you have paid for or that the license lets you use, and do not make copies for friends.",
        ],
      },
    ],
    questions: [
      {
        id: "4a.q1",
        req: "4a",
        prompt:
          "Explain the four types of intellectual property used to protect computer programs. Give an example of each in your own words.",
        rows: 7,
      },
      {
        id: "4b.q1",
        req: "4b",
        prompt: "Describe the difference between licensing software and owning it.",
        rows: 4,
      },
      {
        id: "4c.q1",
        req: "4c",
        prompt:
          "Describe the differences among freeware, open source, and commercial software. You may also say how shareware and a demo or trial fit in.",
        rows: 5,
      },
      {
        id: "4c.q2",
        req: "4c",
        prompt:
          "Why is it important to respect the terms of use for each kind of software? How does software piracy break that trust?",
        rows: 4,
      },
    ],
    signoffs: [
      {
        id: "4.discussion",
        req: "4a-4c",
        label: "Discussed intellectual property, licensing, and software terms with the counselor",
      },
    ],
  },
  {
    id: "m5",
    number: 5,
    title: "Three Programs",
    summary:
      "Learn Python, JavaScript, and Lua, then write, debug, demonstrate, and explain one program in each language.",
    reqs: ["5a", "5b", "5c"],
    codeLab: true,
    lesson: [
      {
        title: "Input, a decision, and output",
        trace: "P3–P4, P27–P28 · Requirement 5",
        body: [
          "Each program for requirement 5 must take input, make a decision from that input, and produce output from the decision. Your counselor helps you choose the languages. " +
            REQUIREMENT_5_LANGUAGE_NOTE,
          "You may modify a sample, including the starters in the Code Lab. A simulation is fine. If an AI chatbot writes some of the code, you still have to modify it, debug it, demonstrate it, and explain it.",
          "Before you code: write the requirements, then a design such as a flowchart or pseudocode. Coding comes third.",
        ],
      },
      {
        title: "Languages, tools, and bugs",
        trace: "P17, P28–P31, P36, P90",
        body: [
          "A development environment is the set of tools you use to write, test, and debug. The Code Lab is your environment for these languages. Debugging means finding and removing errors.",
          "Python, JavaScript, and Lua are interpreted: they run without a separate compile step you start yourself. A compiled language, by contrast, is translated to machine code first.",
          "Structured programs use loops and if/then or while decisions, not only a straight list of steps. A for, while, or repeat loop should end. An infinite loop can freeze the program. Use Stop in the lab if that happens.",
          "A reliable debug habit: write what you expected, what actually happened, what you changed, and whether the change worked. Change one thing at a time.",
        ],
        tip: "The counselor signs the demonstration only after seeing the program run. Saving a draft does not complete the requirement.",
      },
      {
        title: "Python: what it is, and how the code looks",
        trace: "P37 · Requirement 5(a)",
        body: [
          "Python is a readable scripting language. People use it in science, engineering, data work, and many AI tools. Indentation — the spaces at the start of a line — is part of the language. It shows which lines belong inside an if or a loop.",
          'A comment starts with #. Python ignores the rest of that line, so you can leave notes for yourself. A variable is a name that holds a value, such as temperature = 32. Text goes in quotes and is called a string, such as "tent". A number can be written without quotes, such as 40.',
          "print() produces output. It shows a value in the console.",
        ],
        examples: [
          {
            title: "Try it: comments, a variable, and print",
            language: "python",
            code: `# This line is a comment. Python skips it.
patrol = "Owls"
scouts = 8
print(patrol)
print(scouts)
print("Ready for the meeting")`,
          },
        ],
      },
      {
        title: "Python: input, decisions, loops, and output",
        trace: "P31, P36 · Requirement 5(a)",
        body: [
          "input() waits for a person to type a line. The answer comes back as text, so int() or float() turns a typed number into a number you can compare.",
          "A decision uses if, elif, and else. Comparison operators include == (equal), != (not equal), <, >, <=, and >=. Only one branch runs.",
          "A for loop repeats once for each item. A while loop repeats while a condition stays true. Change something inside the loop so the condition can become false. If the condition never becomes false, the loop is infinite. Press Stop.",
        ],
        examples: [
          {
            title: "Try it: input and a decision",
            language: "python",
            code: `answer = input("Did you pack a flashlight? (yes/no) ")
if answer == "yes":
    print("Good. The trail will be dark.")
else:
    print("Pack a flashlight before you leave.")`,
          },
          {
            title: "Try it: a loop that ends",
            language: "python",
            code: `count = 1
while count <= 3:
    print("Buddy check", count)
    count = count + 1
print("Buddy checks finished.")`,
          },
        ],
      },
      {
        title: "JavaScript: what it is, and how the code looks",
        trace: "P52 · Requirement 5(b)",
        body: [
          "JavaScript is the language browsers already know. It makes web pages respond to people, and it is also used in many apps. This lab runs JavaScript by itself, with a console, so you can practice the language before you put it on a page.",
          'A one-line comment starts with //. A block comment sits between /* and */. Use const for a value that should not be reassigned, and let for a value that will change. Strings use quotes, such as "Owls". Numbers do not, such as 8. End most statements with a semicolon.',
          "console.log() or print() produces output in this lab.",
        ],
        examples: [
          {
            title: "Try it: comments, variables, and output",
            language: "javascript",
            code: `// This is a comment. JavaScript skips it.
const patrol = "Owls";
let scouts = 8;
print(patrol);
print(scouts);
print("Ready for the meeting");`,
          },
        ],
      },
      {
        title: "JavaScript: input, decisions, loops, and output",
        trace: "P31, P36 · Requirement 5(b)",
        body: [
          "In this lab, input() waits for a typed line and returns text. Number() turns that text into a number. A blank or a word becomes NaN, which means not a number.",
          "A decision uses if, else if, and else. Use === to test equal and !== to test not equal. Other comparisons are <, >, <=, and >=. Curly braces { } hold the lines that belong to a branch.",
          "A for loop or a while loop should change its counter. If a while condition stays true forever, the loop is infinite. Press Stop.",
        ],
        examples: [
          {
            title: "Try it: input and a decision",
            language: "javascript",
            code: `const answer = input("Did you pack a flashlight? (yes/no) ");
if (answer === "yes") {
  print("Good. The trail will be dark.");
} else {
  print("Pack a flashlight before you leave.");
}`,
          },
          {
            title: "Try it: a loop that ends",
            language: "javascript",
            code: `let count = 1;
while (count <= 3) {
  print("Buddy check " + count);
  count = count + 1;
}
print("Buddy checks finished.");`,
          },
        ],
      },
      {
        title: "Lua: what it is, and how the code looks",
        trace: "Requirement 5(c)",
        body: [
          "Lua is a small, fast language that other programs can embed. Games use it so designers can change rules without rebuilding the whole game. Roblox uses a close cousin of Lua called Luau. Lua also shows up in tools such as game mods and some app plug-ins.",
          'A one-line comment starts with --. A block comment sits between --[[ and ]]. Write local before a variable name when you can, such as local patrol = "Owls". Strings use quotes. Numbers do not. Lua uses nil for a missing value.',
          "print() produces output. It can show more than one value, separated by tabs.",
        ],
        examples: [
          {
            title: "Try it: comments, variables, and print",
            language: "lua",
            code: `-- This is a comment. Lua skips it.
local patrol = "Owls"
local scouts = 8
print(patrol)
print(scouts)
print("Ready for the meeting")`,
          },
        ],
      },
      {
        title: "Lua: input, decisions, loops, and output",
        trace: "P31, P36 · Requirement 5(c)",
        body: [
          "In this lab, input() waits for a typed line and returns text. tonumber() turns that text into a number. If the text is not a number, tonumber returns nil.",
          "A decision uses if, elseif, and else, and it ends with end. Equal is ==. Not equal is ~=. Other comparisons are <, >, <=, and >=.",
          "A numeric for loop looks like for count = 1, 3 do. A while loop repeats while a condition is true. Update the counter, then close the loop with end. If the condition never becomes false, press Stop.",
        ],
        examples: [
          {
            title: "Try it: input and a decision",
            language: "lua",
            code: `local answer = input("Did you pack a flashlight? (yes/no) ")
if answer == "yes" then
  print("Good. The trail will be dark.")
else
  print("Pack a flashlight before you leave.")
end`,
          },
          {
            title: "Try it: a loop that ends",
            language: "lua",
            code: `local count = 1
while count <= 3 do
  print("Buddy check " .. count)
  count = count + 1
end
print("Buddy checks finished.")`,
          },
        ],
      },
      {
        title: "Your three projects",
        trace: "P37, P52 · Requirement 5",
        body: [
          `5(a) ${REQUIREMENT_5_LANGUAGES[0]!.name}. The starter, Campout Packing Helper, reads tonight's low temperature and chooses a packing list. The debug challenge is a patrol dues tracker.`,
          `5(b) ${REQUIREMENT_5_LANGUAGES[1]!.name}. The starter, Trail Snack Helper, reads how many miles today's hike is and chooses a snack plan. The debug challenge is a meeting roll call.`,
          `5(c) ${REQUIREMENT_5_LANGUAGES[2]!.name}. The starter, Lantern Check, reads hours until lights out and a battery percent, then chooses a lantern plan. The debug challenge is a patrol snack count.`,
          "Open the Code Lab to run each one. Explain each program in the questions below: how it reads input, how it decides, and how the output follows. Extra web-page and SQL practice stays in the Code Lab if you want it. Those extras are not the three requirement programs.",
        ],
      },
    ],
    questions: [
      {
        id: "5a.q1",
        req: "5a",
        prompt: "Python: What did you write or change, and what bug did you find and fix?",
        help: "Use the Code Lab notes for the expected result, what happened, what you changed, and whether it worked.",
        rows: 5,
      },
      {
        id: "5d.q1",
        req: "5a",
        prompt:
          "Python program: Explain how it processes input, makes decisions, and produces output.",
        rows: 4,
      },
      {
        id: "5b.js.q1",
        req: "5b",
        prompt: "JavaScript: What did you write or change, and what bug did you find and fix?",
        help: "Use the Code Lab notes for the expected result, what happened, what you changed, and whether it worked.",
        rows: 5,
      },
      {
        id: "5b.js.q2",
        req: "5b",
        prompt:
          "JavaScript program: Explain how it processes input, makes decisions, and produces output.",
        rows: 4,
      },
      {
        id: "5c.lua.q1",
        req: "5c",
        prompt: "Lua: What did you write or change, and what bug did you find and fix?",
        help: "Use the Code Lab notes for the expected result, what happened, what you changed, and whether it worked.",
        rows: 5,
      },
      {
        id: "5c.lua.q2",
        req: "5c",
        prompt:
          "Lua program: Explain how it processes input, makes decisions, and produces output.",
        rows: 4,
      },
    ],
    signoffs: [
      {
        id: "5a.demo",
        req: "5a",
        label:
          "Scout demonstrated the Python program and explained how it uses input, decisions, and output",
      },
      {
        id: "5b.demo",
        req: "5b",
        label:
          "Scout demonstrated the JavaScript program and explained how it uses input, decisions, and output",
      },
      {
        id: "5c.demo",
        req: "5c",
        label:
          "Scout demonstrated the Lua program and explained how it uses input, decisions, and output",
      },
    ],
  },
  {
    id: "m6",
    number: 6,
    title: "Careers",
    summary:
      "Do one: research a programming-related career, or plan a hobby or healthy lifestyle that uses these skills.",
    reqs: ["6"],
    lesson: [
      {
        title: "What the work asks of you",
        trace: "P76–P77 · Requirement 6",
        body: [
          "People who program lean on logical thinking, problem solving, patience, creativity, communication, teamwork, and the ability to work alone. The field keeps changing, so learning does not stop.",
          "Education can be self-taught, an online course, guidebooks, home study, and lots of practice. A merit badge counselor or a school guidance counselor can help you find training and experience that fit.",
          "Programming jobs exist in many places. Experience is the biggest factor. You can make programming the career, or use it as a tool inside another field.",
        ],
      },
      {
        title: "Places the pamphlet names",
        trace: "P34, P45, P47, P57, P59, P67, P71, P74",
        body: [
          "Career areas discussed around the pamphlet include mobile apps, robotics, animation, entertainment (games, movies, and television), engineering, and security or identity protection.",
          "Requirement 6 says do ONE option. Option (a) is a career study. Option (b) is a hobby or a healthy lifestyle that uses what you learned. Robotics competitions are one hobby the pamphlet describes.",
          "For option (a), with a parent or guardian's permission, you may search the internet or a library, interview a professional, or visit a workplace. Cover training and education, costs, job prospects, salary, job duties, and how someone advances. Also say what makes the work interesting.",
          "For option (b), find out what training you would need, what it costs, and which organizations support it. Then set short-term and long-term goals.",
        ],
        tip: "Answer only the option you choose. Your counselor reviews that option, not both.",
      },
    ],
    questions: [
      {
        id: "6.choice",
        req: "6",
        prompt: "Requirement 6 says to do ONE of the following. Which option are you completing?",
        choices: [
          { value: "6a", label: "6(a) Research one career related to this merit badge" },
          { value: "6b", label: "6(b) Plan a hobby or healthy lifestyle that uses these skills" },
        ],
      },
      {
        id: "6a.career",
        option: "6a",
        req: "6a",
        prompt:
          "Which career did you research, and how did you learn about it (internet or library search, an interview, or a visit)? Say that you had a parent or guardian's permission if you went online or met someone.",
        rows: 4,
      },
      {
        id: "6.q4",
        option: "6a",
        req: "6a",
        prompt: "What training and education does this career need?",
        rows: 4,
      },
      {
        id: "6a.costs",
        option: "6a",
        req: "6a",
        prompt: "What costs are involved in that training or education?",
        rows: 3,
      },
      {
        id: "6a.prospects",
        option: "6a",
        req: "6a",
        prompt: "What did you learn about job prospects?",
        rows: 3,
      },
      {
        id: "6a.salary",
        option: "6a",
        req: "6a",
        prompt: "What did you learn about salary or pay?",
        rows: 3,
      },
      {
        id: "6a.duties",
        option: "6a",
        req: "6a",
        prompt: "What are the main job duties?",
        rows: 4,
      },
      {
        id: "6a.advancement",
        option: "6a",
        req: "6a",
        prompt: "How can someone advance in this career?",
        rows: 3,
      },
      {
        id: "6.q5",
        option: "6a",
        req: "6a",
        prompt: "What about this profession might make it an interesting career for you?",
        rows: 4,
      },
      {
        id: "6b.activity",
        option: "6b",
        req: "6b",
        prompt:
          "What hobby or healthy lifestyle would you use your programming knowledge and skills for?",
        rows: 4,
      },
      {
        id: "6b.training",
        option: "6b",
        req: "6b",
        prompt: "What training would you need?",
        rows: 3,
      },
      {
        id: "6b.expenses",
        option: "6b",
        req: "6b",
        prompt: "What expenses should you plan for?",
        rows: 3,
      },
      {
        id: "6b.orgs",
        option: "6b",
        req: "6b",
        prompt: "Which organizations promote or support this hobby or lifestyle?",
        rows: 3,
      },
      {
        id: "6b.goals",
        option: "6b",
        req: "6b",
        prompt: "What short-term and long-term goals might you set if you pursued this?",
        rows: 4,
      },
    ],
    signoffs: [
      {
        id: "6.discussion",
        req: "6",
        label:
          "Discussed either the career research (6a) or the hobby / healthy-lifestyle plan (6b)",
      },
    ],
  },
];

export const ALL_QUESTIONS = MODULES.flatMap((m) =>
  m.questions.map((q) => ({ ...q, moduleId: m.id })),
);
export const ALL_SIGNOFFS = MODULES.flatMap((m) =>
  m.signoffs.map((s) => ({ ...s, moduleId: m.id })),
);

/** Answers kept in the database after prompts were retired. Counselors can still read them. */
export const RETIRED_QUESTION_IDS = [
  "6.q1",
  "6.q2",
  "6.q3",
  "5b.q1",
  "5d.q2",
  "5c.q1",
  "5d.q3",
] as const;

export function getModule(id: string) {
  return MODULES.find((m) => m.id === id);
}

export function questionById(id: string) {
  return ALL_QUESTIONS.find((q) => q.id === id);
}

export type ResponseStatus = "draft" | "submitted" | "returned" | "approved";
export type ModuleStatus =
  "not_started" | "in_progress" | "submitted" | "needs_revision" | "complete";

export type ResponseSnapshot = { question_id: string; status: ResponseStatus; answer: string };

/** Requirement 6 is "do one." Only 6a or 6b is a real choice. */
export function requirement6Choice(
  responses: { question_id: string; answer: string }[],
): "6a" | "6b" | null {
  const raw = responses.find((r) => r.question_id === "6.choice")?.answer.trim();
  if (raw === "6a" || raw === "6b") return raw;
  return null;
}

/** Questions that count toward completion. For module 6, that is the choice plus the chosen option. */
export function activeQuestions(
  mod: Module,
  responses: { question_id: string; answer: string }[],
): Question[] {
  if (mod.id !== "m6") return mod.questions;
  const choice = requirement6Choice(responses);
  return mod.questions.filter((q) => !q.option || q.option === choice);
}

/**
 * A module is complete only when every active question is approved by the counselor AND every
 * required counselor sign-off exists. Nothing is ever auto-completed from scout activity.
 * Requirement 6 counts only the option the Scout chose.
 */
export function moduleStatus(
  mod: Module,
  responses: ResponseSnapshot[],
  signoffIds: Set<string>,
): ModuleStatus {
  if (mod.id === "m6" && requirement6Choice(responses) === null) {
    const choice = responses.find((r) => r.question_id === "6.choice");
    if (choice?.status === "returned") return "needs_revision";
    if (choice && choice.answer.trim().length > 0) return "in_progress";
    return "not_started";
  }
  const byQ = new Map(responses.map((r) => [r.question_id, r]));
  const rs = activeQuestions(mod, responses).map((q) => byQ.get(q.id));
  if (rs.some((r) => r?.status === "returned")) return "needs_revision";
  const allApproved = rs.every((r) => r?.status === "approved");
  const allSigned = mod.signoffs.every((s) => signoffIds.has(s.id));
  if (allApproved && allSigned) return "complete";
  if (rs.every((r) => r && (r.status === "submitted" || r.status === "approved")))
    return "submitted";
  if (rs.some((r) => r && r.answer.trim().length > 0)) return "in_progress";
  return "not_started";
}

export const STATUS_LABEL: Record<ModuleStatus, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  submitted: "Awaiting review",
  needs_revision: "Needs revision",
  complete: "Complete",
};
