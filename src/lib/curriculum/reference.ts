export type ReferenceSection = { title: string; trace: string; paragraphs: string[]; tip?: string };

export const INTRO_SECTIONS: ReferenceSection[] = [
  {
    title: "Programs and programmers",
    trace: "Pamphlet pp. 9–10",
    paragraphs: [
      "Phones, games, maps, and the apps you open all follow instructions. Those instructions are programs, and the people who write them are programmers.",
      "This badge is about going behind the screen. You do not need to be an expert already. The point is to see how instructions become something a device can do, and to try that yourself.",
    ],
  },
  {
    title: "What your counselor is looking for",
    trace: "Pamphlet pp. 3–4",
    paragraphs: [
      "Projects should be fun and fairly simple. A program for this badge takes some input, makes a decision from that input, and produces an output from the decision.",
      "A simulated machine or a make-believe world is fine. Sample programs may be used for requirement 5. If an AI chatbot helps you write one, that is allowed only when you can modify it, debug it, demonstrate it, and explain how it works.",
    ],
    tip: "Nothing in this app marks a requirement complete for you. Your counselor decides that in person.",
  },
  {
    title: "The same job in different languages",
    trace: "Pamphlet pp. 10–11",
    paragraphs: [
      "The pamphlet compares one kind of task written in more than one language. One of those examples is Visual Basic .NET, an object-oriented language used for Windows programs.",
      "Requirement 5 uses three different languages, with counselor approval. This site teaches Python, JavaScript, and Lua. The Code Lab starts each one with a small camp example so you can see input, a decision, and output side by side.",
    ],
  },
];

export const TEMPERATURE_COMPARE: { language: string; code: string }[] = [
  {
    language: "Python",
    code: `f = int(input("Degrees F? "))
c = round((f - 32) * 5 / 9)
if f < 40:
    print(c, "C — cold")
else:
    print(c, "C")`,
  },
  {
    language: "JavaScript",
    code: `const f = Number(input("Degrees F? "));
const c = Math.round((f - 32) * 5 / 9);
if (f < 40) {
  print(c + " C — cold");
} else {
  print(c + " C");
}`,
  },
  {
    language: "Lua",
    code: `local f = tonumber(input("Degrees F? "))
local c = math.floor((f - 32) * 5 / 9 + 0.5)
if f < 40 then
  print(c, "C — cold")
else
  print(c, "C")
end`,
  },
];

export type GlossaryEntry = { term: string; definition: string };

/** Original short definitions for every term in the pamphlet glossary. */
export const GLOSSARY: GlossaryEntry[] = [
  {
    term: "binary code",
    definition:
      "A way of writing numbers with only two digits. In a computer those digits are 1 and 0, standing for a circuit that is on or off.",
  },
  {
    term: "bit",
    definition:
      "A binary digit, the smallest piece of information. One bit is one switch in the processor, either on or off.",
  },
  { term: "byte", definition: "A group of eight bits." },
  {
    term: "client",
    definition:
      "The side of a client-server pair that asks for work, such as a mail app on your computer. The server is the other computer that helps it, for example by sending the message.",
  },
  {
    term: "coding",
    definition: "Writing instructions that follow the rules of a programming language.",
  },
  {
    term: "commercial software",
    definition: "Software a business produces and that people purchase in order to use.",
  },
  {
    term: "compiled programming language",
    definition:
      "A language whose instructions are translated from a human-friendly form into another form, usually machine code, before they run.",
  },
  {
    term: "compiler",
    definition:
      "A program that reads instructions written in a language people can read and translates them into machine language.",
  },
  {
    term: "development environment",
    definition: "The set of tools used to write, test, and debug a program.",
  },
  { term: "embedded processor", definition: "A small computer built for one special job." },
  {
    term: "ergonomics",
    definition:
      "Designing tools and furniture so people can use them with less strain, more comfort, and more safety.",
  },
  {
    term: "flowchart",
    definition:
      "A step-by-step diagram. A rectangle is a process step, a diamond is a yes-or-no decision, a flattened oval is the start or end, and a circle connects to another page.",
  },
  {
    term: "macro",
    definition:
      "A saved sequence of commands that a program can play again whenever you need that same series of steps.",
  },
  {
    term: "malware",
    definition:
      "Software meant to harm a computer or a network. Viruses, worms, and trojans are kinds of malware.",
  },
  {
    term: "operating system",
    definition:
      "Software that lets a computer do its basic work, and that other programs run on top of.",
  },
  {
    term: "portability",
    definition:
      "How well a program runs on different processors. A portable, or machine-independent, program is not locked to one kind of hardware.",
  },
  { term: "program", definition: "A set of instructions for a processor." },
  {
    term: "programming language",
    definition: "The language used to write instructions a processor can run or interpret.",
  },
  { term: "protocol", definition: "The rules processors follow when they communicate." },
  {
    term: "pseudocode",
    definition:
      "A plain-language outline of a program that you can later turn into real statements.",
  },
  {
    term: "source code",
    definition:
      "The original instructions a programmer wrote. A compiler may turn them into machine code, or an interpreter may run them as they are.",
  },
  {
    term: "state diagram",
    definition:
      "A drawing of the situations a program can be in, and the paths it can take from one situation to another.",
  },
  {
    term: "structured programming",
    definition:
      "A way of writing clearer programs by grouping instructions into blocks and subroutines.",
  },
  {
    term: "subroutine",
    definition:
      "A named group of instructions that does one job and can be used wherever that job is needed. Languages may call it a function, a routine, or a subprogram. It can live inside a program or in a library shared by many programs.",
  },
  {
    term: "trojan",
    definition: "A harmful program disguised as something useful, such as a screensaver.",
  },
  {
    term: "workstation",
    definition:
      "A computer or terminal, often on a network, including a powerful one used for science or engineering.",
  },
  {
    term: "worm",
    definition:
      "A program that, once on a computer, copies itself and sends those copies across a network.",
  },
];

export type ResourceLink = { title: string; href: string; detail: string };

export const RESOURCE_LINKS: ResourceLink[] = [
  {
    title: "Programming merit badge companion site",
    href: "https://scoutlife.org/programming",
    detail: "Examples, tutorials, and tools for this badge.",
  },
  {
    title: "Scout Shop",
    href: "https://www.scoutshop.org/",
    detail: "Merit badge pamphlets and other Scouting supplies.",
  },
  {
    title: "Android developer guides",
    href: "https://developer.android.com/guide",
    detail: "Tutorials for building Android apps.",
  },
  { title: "Code.org", href: "https://code.org/", detail: "Free introductions to programming." },
  {
    title: "InterConnecting Automation",
    href: "https://interconnectingautomation.com/",
    detail: "PLC lessons. The pamphlet says Scouts can send them a note to ask about free access.",
  },
  {
    title: "Learn C++",
    href: "https://www.learncpp.com/",
    detail: "Tutorials for the C++ language.",
  },
  {
    title: "Learnpython.org",
    href: "https://www.learnpython.org/",
    detail: "An interactive Python tutorial.",
  },
  {
    title: "Oracle Java tutorials",
    href: "https://docs.oracle.com/javase/tutorial/",
    detail: "Official tutorials for the Java language.",
  },
  {
    title: "Carnegie Mellon Robotics Academy",
    href: "https://www.cs2n.org/",
    detail: "Activities in robotics, animation, web design, and game design.",
  },
  {
    title: "Scratch",
    href: "https://scratch.mit.edu/",
    detail: "Free examples of block-based programs.",
  },
  {
    title: "U.S. Copyright Office",
    href: "https://www.copyright.gov/",
    detail: "Official information about copyright.",
  },
  {
    title: "U.S. Patent and Trademark Office",
    href: "https://www.uspto.gov/",
    detail: "Official information about patents and trademarks.",
  },
  {
    title: "W3Schools",
    href: "https://www.w3schools.com/",
    detail: "Tutorials for web languages and tools.",
  },
];

export const RESOURCE_BOOKS: { citation: string }[] = [
  {
    citation:
      "Foxall, James. Sams Teach Yourself Visual Basic 2015 in 24 Hours. Sams Publishing, 2015.",
  },
  {
    citation:
      "Henney, Kevlin. 97 Things Every Programmer Should Know: Collective Wisdom From the Experts. O’Reilly Media, 2010.",
  },
  { citation: "Horstmann, Cay S. C++ for Everyone, 2nd ed. Wiley, 2010." },
  { citation: "Newsome, Bryan. Beginning Visual Basic 2015. Wrox, 2015." },
  { citation: "Sharp, John. Microsoft Visual C#, 9th ed. Microsoft Press, 2018." },
  { citation: "Watson, Karli, and others. Beginning Visual C# 2012 Programming. Wrox, 2012." },
];

export const RELATED_PAMPHLETS = [
  "Animation",
  "Communication",
  "Digital Technology",
  "Electronics",
  "Game Design",
  "Robotics",
];

export const PERMISSION_NOTE =
  "Ask a parent, guardian, or counselor before you open an outside link. This app does not control those sites.";
