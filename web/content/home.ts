import type { IconName } from "@/components/home/Icon";

// All words on the home page. Copied from the approved design.

export interface Job {
  time: string;
  name: string;
  status: string;
  headline: string;
  from: string;
  source: {
    lines?: string[];
    rows?: [label: string, value: string][];
    total?: [label: string, value: string];
    rule?: string;
  };
  did: string[];
  /** Present when the agent stopped and needs a decision. */
  decision?: {
    stopped: string;
    question: string;
    later: string;
    approve: string;
    /** What changes once it is approved. */
    approvedStatus: string;
    approvedStep: string;
    approvedNote: string;
  };
}

export interface TeamMember {
  name: string;
  role: string;
  quote?: string;
  /** Full address of the photo. Without one, a drawn stone takes its place. */
  photo?: string;
}

export interface Question {
  question: string;
  answer: string;
}

const contact = {
  email: "ramwanikirtan@gmail.com",
  whatsappUrl: "https://wa.me/36705342407",
  whatsappLabel: "WhatsApp +36 70 534 2407",
};

const jobs: Job[] = [
  {
    time: "23:52",
    name: "Cleaning enquiry",
    status: "Quote drafted",
    headline: "A new customer asked for a price at 23:52",
    from: "Email from Anna Minta",
    source: {
      lines: [
        "Hello, we need our office cleaned twice a week from March. It is about 180 square metres.",
        "What would it cost?",
        "Anna",
      ],
    },
    did: [
      "Saved Anna and her request in the CRM",
      "Told her the message arrived and when to expect a price",
      "Drafted a quote from your price list: €420 a month",
    ],
    decision: {
      stopped: "Stopped here, because prices are your call",
      question: "Send this quote to Anna?",
      later: "Keep for later",
      approve: "Approve and send",
      approvedStatus: "Quote sent",
      approvedStep: "Sent the quote after you approved it",
      approvedNote: "Quote sent. The agent will follow up on Friday if Anna is quiet.",
    },
  },
  {
    time: "01:20",
    name: "Order questions",
    status: "Four answered",
    headline: "Four webshop customers asked where their parcel was",
    from: "Website chat",
    source: {
      lines: [
        "“Has my order shipped yet?”",
        "“When does it arrive?”",
        "“Can I get the tracking link again?”",
        "“Did you get my payment?”",
      ],
    },
    did: [
      "Looked up all four orders in the shop",
      "Sent each customer their status and tracking link",
      "No complaints, so nobody was woken up",
    ],
  },
  {
    time: "02:14",
    name: "Supplier invoice",
    status: "Filed and matched",
    headline: "An invoice landed in the inbox and is already filed",
    from: "PDF attachment, INV-2041",
    source: {
      rows: [
        ["Supplier", "Példa Kft."],
        ["Issued", "30 December"],
        ["Due", "14 January"],
        ["Net", "€1,011.02"],
        ["VAT 27%", "€272.98"],
      ],
      total: ["Total", "€1,284.00"],
    },
    did: [
      "Read the supplier, dates, VAT and total",
      "Matched it to December’s purchase order",
      "Added it to Thursday’s payment list",
    ],
  },
  {
    time: "04:30",
    name: "Cancelled appointment",
    status: "Slot refilled",
    headline: "Thursday 09:30 opened up and is full again",
    from: "Text message from a client",
    source: { lines: ["Sorry, I can’t make Thursday morning. Could we do next week?"] },
    did: [
      "Moved the client to next Tuesday at 10:00",
      "Offered Thursday 09:30 to the waiting list",
      "Booked the first person who said yes, and updated your calendar",
    ],
  },
  {
    time: "05:10",
    name: "Quiet quotes",
    status: "Two reminders sent",
    headline: "Two customers had not answered their quotes",
    from: "Sales list",
    source: {
      rows: [
        ["Roof repair", "6 days quiet"],
        ["Office move", "4 days quiet"],
      ],
      rule: "Your rule: remind after 4 days, twice at most.",
    },
    did: [
      "Wrote each customer a short, friendly reminder",
      "Sent them in your name for 08:00 delivery",
      "Will stop as soon as they answer",
    ],
  },
  {
    time: "06:05",
    name: "Weekly report",
    status: "Ready to read",
    headline: "Last week in three sentences",
    from: "CRM, calendar and invoicing",
    source: {
      lines: [
        "81 enquiries came in, most of them on Thursday.",
        "Every one got an answer the same day.",
        "Five quotes are still open. The largest is the office move.",
      ],
    },
    did: [
      "Collected the numbers from three tools",
      "Compared them with the week before",
      "Wrote the summary and sent it to you",
    ],
  },
];

const team: TeamMember[] = [
  {
    name: "Kirtan Ramwani",
    role: "CEO & Founder · Computer Science Graduate · AI Automation Architect",
    quote: "“We started Zen Automation because great teams shouldn’t lose their evenings to repetitive admin. As computer science graduates, we build reliable AI agents that quietly handle the busywork inside the tools you already use.”",
    photo: "/team/kirtan-ramwani-v2.jpg",
  },
  {
    name: "Umer Shehzad",
    role: "Co-Founder · Computer Science Graduate · AI & Workflow Automation Specialist",
    quote: "“Good automation feels calm—fast replies, clean integrations and clear human handoffs so nothing ever slips through the cracks.”",
    photo: "/team/umer-shehzad.jpg",
  },
  {
    name: "Workflow & API Engineering",
    role: "Computer Science & Systems · CRM, Calendar, Invoicing & Webhook Integrations",
  },
  {
    name: "Conversational AI & Voice",
    role: "AI Solutions Design · Bilingual EN/HU Chatbots, Guardrails & Voice Agents",
  },
  {
    name: "Client Onboarding & Care",
    role: "Implementation & Support · Free Automation Checks, Testing & Ongoing Monitoring",
  },
];

const tools: { name: string; icon?: IconName }[] = [
  { name: "Gmail", icon: "gmail" },
  { name: "Google Calendar", icon: "googleCalendar" },
  { name: "WhatsApp", icon: "whatsapp" },
  { name: "HubSpot", icon: "hubspot" },
  { name: "Notion", icon: "notion" },
  { name: "Shopify", icon: "shopify" },
  { name: "Stripe", icon: "stripe" },
  { name: "Számlázz.hu" },
  { name: "Billingo" },
];

const heroJobs: { at: number; title: string; detail: string; icon: IconName; colour: string }[] = [
  { at: 0.1, title: "Enquiry answered", detail: "Office cleaning, 23:52", icon: "chat", colour: "--sky" },
  { at: 0.34, title: "Invoice filed", detail: "Példa Kft., 02:14", icon: "file", colour: "--sand" },
  { at: 0.58, title: "Empty slot refilled", detail: "Thursday 09:30", icon: "calendar", colour: "--sun" },
  { at: 0.8, title: "Weekly report ready", detail: "Sent at 06:05", icon: "chart", colour: "--sky" },
];

export const homeEn = {
  language: "en" as "en" | "hu",
  brand: "Zen Automation",
  skip: "Skip to content",
  nav: {
    label: "Main",
    menu: "Menu",
    cta: "Book a free check",
    ctaShort: "Free check",
    links: [
      { href: "#morning", label: "How it helps" },
      { href: "#services", label: "Services" },
      { href: "#process", label: "Process" },
      { href: "#people", label: "Team" },
      { href: "#questions", label: "Questions" },
    ],
  },
  hero: {
    title: "Wake up to finished work.",
    text: "We build AI agents that answer customers, file invoices, fill your calendar and chase quotes, in the tools you already use.",
    primary: "Book a free automation check",
    secondary: "See a night’s work",
    onShift: "Agents on shift",
    finishedOne: "job finished",
    finishedMany: "jobs finished",
    sample: "Example night with sample data",
    jobs: heroJobs,
  },
  tools: { label: "Tools we connect", title: "Connects to what you use", list: tools },
  morning: {
    title: "Your morning starts with a list that is already done.",
    text: "Agents work through the routine jobs and stop when a decision is yours. Pick a job to see what came in and what the agent did.",
    when: "Tuesday, 06:30",
    summary: "5 jobs finished, 1 needs you",
    summaryDone: "6 jobs finished, nothing waiting",
    listLabel: "Jobs from last night",
    needsYou: "Needs you",
    done: "Done",
    didTitle: "What the agent did",
    nothingLeft: "Nothing left for you to do here.",
    jobs,
  },
  services: {
    title: "Ten jobs our agents take off your desk.",
    text: "Start with one. Add the next when the first is working. The small screens show sample data.",
    leads: {
      title: "AI Lead Capture & Follow-up Automation",
      text: "Every enquiry is recorded, answered and followed up until the customer decides.",
      channels: ["Website", "WhatsApp", "Email"],
      name: "Nóra Szalai",
      request: "Kitchen renovation, Győr",
      steps: [
        ["Today", "Answered, quote sent"],
        ["Day 3", "Friendly reminder"],
        ["Day 5", "She said yes"],
      ],
    },
    booking: {
      title: "AI Appointment Booking & Scheduling",
      text: "Customers pick a time. Confirmations and reminders send themselves.",
      days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      newTime: "09:30",
    },
    crm: {
      title: "CRM & Sales Pipeline Automation",
      text: "Every lead in one place, with the next step always visible.",
      newColumn: "New",
      quotedColumn: "Quoted",
      wonColumn: "Won",
      moving: ["Office move", "Call today"],
      waiting: ["Tiling job", "Reply sent"],
      quoted: ["Roof repair", "Reminder Fri"],
      won: ["Garden wall", "Starts 12 Jan"],
    },
    support: {
      title: "AI Customer Support & Website Chatbots",
      text: "Answers the common questions at any hour and hands the rest to a person.",
      question: "Hi, can I still change the address on my order?",
      answer: "Yes, it hasn’t shipped yet. What is the new address?",
      complaint: "And one of the last mugs arrived broken…",
      personInitial: "D",
      passed: "Passed to Dóra with the whole conversation",
      passedNote: "Complaints always go to a person",
    },
    reviews: {
      title: "AI Review & Reputation Management",
      text: "Asks for a review at the right moment and flags new ones.",
      question: "How did we do, Anna?",
      note: "One tap opens your Google page",
    },
    email: {
      title: "AI Email & Administrative Automation",
      text: "Sorts the inbox, drafts replies and clears routine admin.",
      mails: [
        { subject: "Delivery date?", status: "Reply drafted", tag: "Customer", colour: "var(--sky)" },
        { subject: "December statement", status: "Saved to folder", tag: "Finance", colour: "var(--sand)" },
        { subject: "50% off toner", status: "Archived", tag: "Newsletter", colour: "#e2dee7" },
        { subject: "Contract question", status: "Waiting for you", tag: "Needs you", colour: "var(--sun)" },
      ],
    },
    documents: {
      title: "AI Document & Invoice Processing",
      text: "Reads PDFs and invoices and puts the data where it belongs.",
      fields: [
        ["Supplier", "Példa Kft."],
        ["Total", "€1,284.00"],
        ["Due", "14 January"],
      ],
    },
    reporting: {
      title: "AI Business Intelligence & Automated Reporting",
      text: "Your key numbers, collected and explained in plain words every week.",
      finding: "Thursday brought the most enquiries: 22 of 81.",
      days: [
        { day: "Mon", value: 14 },
        { day: "Tue", value: 18 },
        { day: "Wed", value: 11 },
        { day: "Thu", value: 22 },
        { day: "Fri", value: 16 },
      ],
    },
    voice: {
      title: "AI Voice Agents & Virtual Receptionists",
      text: "Answers calls, takes the details and books the appointment.",
      quote: "“Thursday at half past nine is free. Shall I put you down for that?”",
      booked: "Booked while you worked",
      time: "Thu 09:30",
    },
    custom: {
      title: "Custom AI Solutions & Business Automation Systems",
      text: "For the job that fits no package. For example, a webshop that checks supplier prices every night:",
      steps: [
        "Supplier list arrives",
        "Compared with your shop",
        "Three prices have changed",
        "You approve them",
        "Shop is updated",
      ],
    },
  },
  process: {
    title: "One small job first. The rest follows.",
    steps: [
      {
        name: "Check",
        text: "We look at where your hours go and pick the job worth fixing first.",
        result: "You get a one-page answer, free",
      },
      {
        name: "Plan",
        text: "We write down what the agent will do, what it may not do and what it costs.",
        result: "You get a fixed price and a date",
      },
      {
        name: "Build",
        text: "We connect it to your tools and test it on real examples with your team.",
        result: "You get an agent you have tried",
      },
      {
        name: "Care",
        text: "We watch how it works, fix what changes and suggest the next job.",
        result: "You get someone to call",
      },
    ],
  },
  team: { title: "You talk to the people who build it.", photoToCome: "Photo to come", members: team },
  faq: {
    title: "Before you ask us.",
    items: [
      {
        question: "What does it cost?",
        answer:
          "You get a fixed price in writing after the free check. If automation would not pay off for you, we say so.",
      },
      {
        question: "Do we have to change our tools?",
        answer:
          "Usually not. We connect to the calendar, inbox, CRM and invoicing you already have, and tell you early if something can’t be connected.",
      },
      {
        question: "What happens when the AI is unsure?",
        answer:
          "It stops and asks you. Together we decide which jobs it may finish alone and which always need a person.",
      },
      {
        question: "How long does a first project take?",
        answer:
          "It depends on the job and the tools involved. Your written plan has a date in it before you agree to anything.",
      },
      {
        question: "Where is our data kept?",
        answer:
          "We list every service that would touch your data in the plan, so you can approve it before we build.",
      },
      {
        question: "What does an AI automation agency actually build?",
        answer:
          "We build practical workflows and AI agents for recurring work—lead replies, booking, CRM updates, support, reviews, email sorting, invoices, reporting and custom jobs—so your team spends less time on routine admin.",
      },
      {
        question: "Do we need technical staff to run it?",
        answer:
          "No. We set everything up, test it with you and leave simple controls in plain language. When your process or tools change, we adjust it with you.",
      },
      {
        question: "Will the AI sound robotic or make mistakes with customers?",
        answer:
          "You approve the tone, rules and facts it may answer from before anything goes live. Quotes, complaints and unusual requests always stop for a person.",
      },
      {
        question: "Can we start with just one small automation?",
        answer:
          "Yes. Most teams start with one recurring task that costs hours every week, verify that it works smoothly and expand only where it clearly pays off.",
      },
      {
        question: "Can the automations work in both English and Hungarian?",
        answer:
          "Yes. Replies, chat assistants, reminders and follow-ups can run in English, Hungarian or both, matching the language each customer uses.",
      },
      {
        question: "Are there long-term contracts or lock-ins?",
        answer:
          "No. Every project has a written scope and a fixed price before we begin, and your accounts, data and workflows stay yours.",
      },
    ] as Question[],
  },
  contact: {
    ...contact,
    title: "What should be done by tomorrow?",
    text: "Tell us about one job that eats your week. We look at it for free and tell you honestly whether an agent can do it.",
    form: {
      about: "What is it about?",
      project: "Start a project",
      question: "Ask a question",
      name: "Your name",
      email: "Work email",
      company: "Company",
      message: "Which job eats your week?",
      submit: "Send my message",
      sending: "Sending",
      note: "We use your details only to answer you.",
      results: {
        sent: "Your message has arrived. We will answer you by email.",
        invalid: "Please check your name, email address and message, then send again.",
        tooMany: "You have sent several messages in a short time. Please try again in an hour, or write to ramwanikirtan@gmail.com.",
        error: "Your message could not be sent. Please try again, or write to ramwanikirtan@gmail.com.",
      },
    },
  },
  footer: {
    links: [
      { href: "#services", label: "Services" },
      { href: "#process", label: "Process" },
      { href: "#people", label: "Team" },
      { href: "#questions", label: "Questions" },
      { href: "#contact", label: "Contact" },
    ],
    legal: "© 2026 Zen Automation, Hungary",
  },
};

export type HomeContent = typeof homeEn;
