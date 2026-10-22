const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, PageBreak,
  PageNumber, Footer, Header
} = require('docx');

// --- Style Palette & Fonts ---
const FONT = "Arial";
const COLOR_PRIMARY = "0F2C59";     // Academic Navy Blue
const COLOR_SECONDARY = "1E3A8A";   // Deep Blue
const COLOR_ACCENT = "2563EB";      // Vibrant Accent Blue
const COLOR_TEXT = "1F2937";        // Off-black body text
const COLOR_MUTED = "4B5563";       // Medium gray text
const COLOR_BORDER = "CBD5E1";      // Light border slate
const COLOR_BG_HEADER = "0F2C59";   // Table header navy
const COLOR_BG_ROW_ALT = "F8FAFC";  // Table alternate row
const COLOR_BG_CALLOUT = "F1F5F9";  // Callout box light gray

function createSpacer(pt = 12) {
  return new Paragraph({
    spacing: { before: pt * 20, after: 0 },
    children: []
  });
}

function createHeading1(number, title, breakBefore = false) {
  return new Paragraph({
    pageBreakBefore: breakBefore,
    spacing: { before: breakBefore ? 140 : 320, after: 140 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 28, // 14pt
        color: COLOR_PRIMARY,
        font: FONT
      })
    ]
  });
}

function createHeading2(number, title) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 24, // 12pt
        color: COLOR_SECONDARY,
        font: FONT
      })
    ]
  });
}

function createHeading3(number, title) {
  return new Paragraph({
    spacing: { before: 160, after: 60 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 22, // 11pt
        color: COLOR_TEXT,
        font: FONT
      })
    ]
  });
}

function createParagraph(runs, options = {}) {
  const children = Array.isArray(runs) ? runs : [new TextRun({ text: runs, font: FONT, size: 21, color: COLOR_TEXT, ...options })];
  return new Paragraph({
    spacing: { before: options.spaceBefore || 40, after: options.spaceAfter || 90, line: 260 },
    alignment: options.alignment || AlignmentType.LEFT,
    children: children
  });
}

function createBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 30, after: 50, line: 250 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 21, color: boldPrefix ? COLOR_SECONDARY : COLOR_TEXT }),
      new TextRun({ text: bodyText, font: FONT, size: 21, color: COLOR_TEXT })
    ]
  });
}

function createSubBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 1 },
    spacing: { before: 20, after: 30, line: 240 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 20, color: COLOR_MUTED }),
      new TextRun({ text: bodyText, font: FONT, size: 20, color: COLOR_TEXT })
    ]
  });
}

function createRequirement(id, requirementText, rationaleText, isMandatory = true) {
  return new Paragraph({
    spacing: { before: 60, after: 60, line: 250 },
    children: [
      new TextRun({ text: `[${id}] `, bold: true, color: COLOR_SECONDARY, font: FONT, size: 21 }),
      new TextRun({ text: isMandatory ? "The system shall " : "The system should ", bold: true, font: FONT, size: 21, color: COLOR_TEXT }),
      new TextRun({ text: requirementText + " ", font: FONT, size: 21, color: COLOR_TEXT }),
      new TextRun({ text: `(Rationale: ${rationaleText})`, italics: true, color: COLOR_MUTED, font: FONT, size: 20 })
    ]
  });
}

function createCallout(title, body) {
  const cell = new TableCell({
    width: { size: 100, type: WidthType.PERCENTAGE },
    shading: { fill: COLOR_BG_CALLOUT, type: ShadingType.CLEAR },
    margins: { top: 120, bottom: 120, left: 160, right: 160 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_PRIMARY },
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 40 },
        children: [new TextRun({ text: title, bold: true, color: COLOR_PRIMARY, font: FONT, size: 21 })]
      }),
      new Paragraph({
        spacing: { before: 0, after: 0, line: 250 },
        children: [new TextRun({ text: body, font: FONT, size: 20, color: COLOR_TEXT })]
      })
    ]
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
      left: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    rows: [new TableRow({ cantSplit: true, children: [cell] })]
  });
}

function createStyledTable(headers, rowsData, colWidths = []) {
  const headerRow = new TableRow({
    tableHeader: true,
    cantSplit: true,
    children: headers.map((h, i) => new TableCell({
      width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
      shading: { fill: COLOR_BG_HEADER, type: ShadingType.CLEAR },
      margins: { top: 100, bottom: 100, left: 120, right: 120 },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: COLOR_PRIMARY },
        bottom: { style: BorderStyle.SINGLE, size: 14, color: COLOR_PRIMARY },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY }
      },
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: h, bold: true, color: "FFFFFF", font: FONT, size: 20 })]
      })]
    }))
  });

  const bodyRows = rowsData.map((row, rIndex) => {
    const isEven = rIndex % 2 === 0;
    return new TableRow({
      cantSplit: true,
      children: row.map((cellContent, i) => {
        let cellParagraphs = [];
        if (typeof cellContent === 'string') {
          cellParagraphs = [new Paragraph({
            spacing: { before: 20, after: 20, line: 230 },
            children: [new TextRun({ text: cellContent, font: FONT, size: 19, color: COLOR_TEXT })]
          })];
        } else if (Array.isArray(cellContent)) {
          cellParagraphs = cellContent;
        }

        return new TableCell({
          width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
          shading: { fill: isEven ? "FFFFFF" : COLOR_BG_ROW_ALT, type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: cellParagraphs
        });
      })
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...bodyRows]
  });
}

function createFormBasedSpec(fieldValues) {
  const rows = Object.entries(fieldValues).map(([field, val]) => {
    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 26, type: WidthType.PERCENTAGE },
          shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
          margins: { top: 70, bottom: 70, left: 110, right: 110 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            children: [new TextRun({ text: field, bold: true, color: COLOR_PRIMARY, font: FONT, size: 19 })]
          })]
        }),
        new TableCell({
          width: { size: 74, type: WidthType.PERCENTAGE },
          shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
          margins: { top: 70, bottom: 70, left: 110, right: 110 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            spacing: { before: 20, after: 20, line: 230 },
            children: [new TextRun({ text: val, font: FONT, size: 19, color: COLOR_TEXT })]
          })]
        })
      ]
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: rows
  });
}

// Clean borderless Table of Contents matching template
function createTableOfContents(tocData) {
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "auto" };
  const rows = tocData.map(item => {
    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 6, type: WidthType.PERCENTAGE },
          margins: { top: 90, bottom: 90, left: 40, right: 40 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.num, bold: true, size: 24, font: FONT })]
            })
          ]
        }),
        new TableCell({
          width: { size: 84, type: WidthType.PERCENTAGE },
          margins: { top: 90, bottom: 90, left: 40, right: 40 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({ text: item.title, bold: true, size: 24, font: FONT })
              ]
            })
          ]
        }),
        new TableCell({
          width: { size: 10, type: WidthType.PERCENTAGE },
          margins: { top: 90, bottom: 90, left: 40, right: 40 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.page, bold: true, size: 24, font: FONT })]
            })
          ]
        })
      ]
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder,
      bottom: noBorder,
      left: noBorder,
      right: noBorder,
      insideHorizontal: noBorder,
      insideVertical: noBorder
    },
    rows: rows
  });
}

function buildDocumentContent(tocData = null) {
  const elements = [];

  // ==========================================
  // PAGE 1: COVER PAGE (Strictly as specified in template)
  // ==========================================
  elements.push(new Paragraph({
    spacing: { before: 0, after: 360 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 36, color: "000000" }
    },
    children: []
  }));

  elements.push(createSpacer(36));

  elements.push(new Paragraph({
    spacing: { before: 80, after: 60 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        text: "SOFTWARE REQUIREMENTS",
        bold: true,
        size: 38,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 40, after: 360 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        text: "SPECIFICATION for",
        bold: true,
        size: 32,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  elements.push(createSpacer(24));

  elements.push(new Paragraph({
    spacing: { before: 160, after: 360 },
    alignment: AlignmentType.CENTER,
    children: [
      new TextRun({
        text: "Project name",
        bold: true,
        underline: {},
        size: 36,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  elements.push(createSpacer(36));

  elements.push(new Paragraph({
    spacing: { before: 80, after: 180 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        text: "Version 1.0",
        bold: true,
        size: 24,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 100, after: 50 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({ text: "Prepared by : ", bold: true, size: 24, font: FONT, color: "000000" }),
      new TextRun({ text: "1. (ID) Student name", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 30 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "2. (ID) Student name", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 30 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "3. (ID) Student name", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 220 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "4. (ID) Student name", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(createSpacer(16));

  elements.push(new Paragraph({
    spacing: { before: 160, after: 220 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        text: "Submitted to : Dr. ______________________________",
        bold: true,
        size: 24,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  elements.push(createSpacer(16));

  elements.push(new Paragraph({
    spacing: { before: 160, after: 80 },
    alignment: AlignmentType.LEFT,
    children: [
      new TextRun({
        text: "October 27, 2024",
        bold: true,
        size: 24,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  // Page break after Page 1
  elements.push(new Paragraph({
    children: [new PageBreak()]
  }));

  // ==========================================
  // PAGE 2: TABLE OF CONTENTS (Exact Template Format)
  // ==========================================
  elements.push(new Paragraph({
    spacing: { before: 160, after: 260 },
    children: [
      new TextRun({
        text: "Contents",
        bold: true,
        size: 36,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  const activeToc = tocData || [
    { num: "1", title: "Preface", page: "3" },
    { num: "2", title: "Introduction", page: "4" },
    { num: "3", title: "Similar systems", page: "6" },
    { num: "4", title: "Functional System Requirements", page: "8" },
    { num: "5", title: "Functional System Requirements", page: "11" },
    { num: "6", title: "Non-functional Requirements", page: "16" }
  ];

  elements.push(createTableOfContents(activeToc));

  // Page break after Page 2
  elements.push(new Paragraph({
    children: [new PageBreak()]
  }));

  // ==========================================
  // SECTION 1: PREFACE
  // ==========================================
  elements.push(createHeading1("1", "Preface", false));

  elements.push(createParagraph(
    "This document establishes the official Software Requirements Specification (SRS) for FitHub (development codename: Locked-In), an advanced cloud-ready fitness tracking, health coaching, and community engagement platform. As defined in software engineering standards (Sommerville, Chapter 4), this specification provides an unambiguous, agreed-upon description of the system services, operational behavior, and constraints under which the software operates and evolves."
  ));

  elements.push(createHeading2("1.1", "Purpose of the Specification"));
  elements.push(createParagraph(
    "The primary objective of this SRS is to bridge high-level customer expectations with technical engineering deliverables. It articulates WHAT services the system shall deliver rather than prescribing internal physical database schemes or low-level implementation code (Slide 57). It serves as the baseline for system verification, test case generation, sprint backlog grooming, and acceptance testing."
  ));

  elements.push(createHeading2("1.2", "Intended Readership"));
  elements.push(createParagraph(
    "In accordance with software requirements engineering best practices (Slide 8), different stakeholders consult this specification for distinct operational purposes:"
  ));
  elements.push(createBullet("System End-Users & Trainees:", "Review the document to confirm that daily tracking workflows, metric visualizers, and interactive session tools fulfill their personal health management requirements."));
  elements.push(createBullet("Coaches & Nutritionists (Professional Users):", "Verify that the Pro Portal accommodates client roster administration, custom routine builders, and dietary prescription workflows."));
  elements.push(createBullet("Client Managers & Product Owners:", "Utilize the document to steer release milestones, negotiate feature priority trade-offs, and plan development contracts (Slide 42, 50)."));
  elements.push(createBullet("System Architects & Software Developers:", "Use the detailed system requirements, form-based structured specifications, and decision tables to construct decoupled frontend React components and backend Django micro-services (Slide 45)."));
  elements.push(createBullet("System Test Engineers:", "Derive objective test cases and acceptance test suites directly from the verifiable functional and non-functional requirements (Slide 31, 62)."));

  elements.push(createHeading2("1.3", "Document Evolution and Change Management"));
  elements.push(createParagraph(
    "Requirements engineering is inherently an iterative activity (Slide 28, 68). As business priorities pivot, technical constraints change, and end-user feedback is harvested across sprint reviews, requirements naturally evolve. Changes to this document are governed through a systematic change control process: any proposed modification must undergo impact analysis (Slide 64, Adaptability), formal review by the Product Owner, and recorded revision tagging."
  ));

  elements.push(createHeading2("1.4", "Methodology Context: Agile Scrum & XP Integration"));
  elements.push(createParagraph(
    "Consistent with modern software engineering principles (Slide 15, 23-28), FitHub couples structured requirements specification with Agile Scrum and Extreme Programming (XP) execution. Functional services are decomposed into user stories and tangible tasks. Development proceeds in two-week timeboxed sprints, with test-first development (TDD), daily 15-minute scrums, continuous integration, and frequent refactoring to maintain software simplicity (Slide 26, 35, 56)."
  ));

  elements.push(createCallout(
    "Methodological Foundation (MIU Lecture 4 & Lecture 3 Alignment)",
    "This requirements document adheres to Ian Sommerville's Software Engineering framework as presented in Chapter 4 (Requirements Engineering) and Chapter 3 (Agile Software Development). It combines natural language user requirements ('shall/should' notation with explicit rationales) with structured form-based specifications, decision tables, use case interactions, and testable non-functional metrics."
  ));

  // ==========================================
  // SECTION 2: INTRODUCTION
  // ==========================================
  elements.push(createHeading1("2", "Introduction", false));

  elements.push(createHeading2("2.1", "System Purpose and High-Level Vision"));
  elements.push(createParagraph(
    "Physical fitness and health management frequently suffer from fragmented tools: users are forced to juggle disparate apps for workout timing, calorie calculation, social motivation, and certified coaching. FitHub solves this disconnect by providing a unified, web-based fitness ecosystem. It bridges the gap between everyday fitness enthusiasts and certified fitness professionals (personal trainers, strength coaches, and registered sports nutritionists), supported by an intelligent AI Assistant."
  ));

  elements.push(createHeading2("2.2", "System Objectives"));
  elements.push(createParagraph("The core strategic objectives of the FitHub platform include:"));
  elements.push(createBullet("Holistic Health Tracking:", "Enable users to log daily body weight, record multi-site body circumferences (chest, waist, hips, arms, thighs), set quantified milestone goals, and visualize physiological trends through high-performance client-rendered SVG charts."));
  elements.push(createBullet("Live Workout Execution:", "Provide an interactive exercise library and a distraction-free workout session engine with automated set/rep trackers, rest countdown timers, and audible completion prompts."));
  elements.push(createBullet("Dedicated Professional Portal ('Pro Portal'):", "Supply certified coaches and nutritionists with an administrative suite to manage client rosters, build tailored workout splits, configure macronutrient meal plans, and review client adherence data."));
  elements.push(createBullet("Community Socialization:", "Foster peer accountability and encouragement via a moderated community feed where members share workout accomplishments, query training advice, and exchange healthy recipes."));
  elements.push(createBullet("Administrative Governance:", "Provide platform administrators with tools to verify professional credentials, moderate flagged discussions, inspect audit logs, and enforce safety standards."));

  elements.push(createHeading2("2.3", "System Stakeholders"));
  elements.push(createParagraph(
    "In accordance with Slide 9-11 of the requirements engineering syllabus, system stakeholders represent any person or organization affected by the system with a legitimate interest. FitHub recognizes four primary stakeholder classes:"
  ));

  const stakeholderHeaders = ["Stakeholder Class", "Specific Actors", "Operational Interest / Responsibilities"];
  const stakeholderRows = [
    [
      "End Users\n(Direct Beneficiaries)",
      "• General Trainees (Alex, Sara, Omar)\n• Certified Coaches\n• Sports Nutritionists",
      "Trainees log daily weights, execute workout sessions, track macronutrients, and interact socially. Professionals manage their client roster, prescribe customized training regimens, and track client adherence."
    ],
    [
      "System Managers\n(Operational Overseers)",
      "• Platform Administrators (Nina)\n• IT Support & DevOps Staff",
      "Responsible for verifying professional certifications, overseeing role assignments, moderating reported community content, maintaining uptime, and monitoring server health."
    ],
    [
      "System Owners\n(Strategic Authorities)",
      "• Product Owner (PO)\n• Project Executive Sponsors",
      "Own the overall product vision (Slide 42), prioritize features in the product backlog according to business value, risk, and cost, and authorize release deployments (Slide 46, 50)."
    ],
    [
      "External Stakeholders\n(Compliance & Integration)",
      "• Health Data Regulators (GDPR)\n• Ethical Review Standards\n• Payment Gateway Providers",
      "Ensure adherence to international patient/consumer data privacy laws, ethical health standards, medical disclaimer enforcement, and secure financial transactions."
    ]
  ];
  elements.push(createStyledTable(stakeholderHeaders, stakeholderRows, [22, 28, 50]));

  elements.push(createHeading2("2.4", "Architectural Subsystem Overview"));
  elements.push(createParagraph(
    "To satisfy non-functional performance constraints and maintain modularity (Slide 20, 45), FitHub is organized into seven decoupled logical subsystems:"
  ));
  elements.push(createBullet("1. User Identity & Access Management (UIAM):", "Governs registration, salted cryptographic authentication, role-based route gating (Trainee, Professional, Admin), and profile bio editing."));
  elements.push(createBullet("2. Health Metrics & Goal Analytics Subsystem (HGAS):", "Handles date-indexed body metrics, unit conversions (kg/lb, cm), goal completion calculation, and client-side SVG curve generation."));
  elements.push(createBullet("3. Exercise Catalog & Live Session Subsystem (ECLSS):", "Maintains an index of exercises categorized by muscle group and difficulty, powering the real-time workout timer engine."));
  elements.push(createBullet("4. Professional Portal Subsystem (PPS):", "Empowers coaches and nutritionists with specialized dashboards to author structured workout plans and nutritional splits for assigned clients."));
  elements.push(createBullet("5. Community Hub & Socialization Subsystem (CHSS):", "Powers the public social timeline, rich post composition, engagement metrics (likes, comments), and content reporting."));
  elements.push(createBullet("6. Intelligent AI Assistant Subsystem (IAAS):", "Provides conversational guidance for workout tips, caloric baseline calculations, and navigation inquiries with mandatory medical disclaimers."));
  elements.push(createBullet("7. Administrative Governance Subsystem (AGS):", "Supplies platform oversight, professional credential verification, moderation queues, and audit log analysis."));

  elements.push(createHeading2("2.5", "Definitions, Acronyms, and Abbreviations"));
  const defHeaders = ["Term / Acronym", "Definition & Context in FitHub"];
  const defRows = [
    ["SRS", "Software Requirements Specification; this official baseline document."],
    ["RBAC", "Role-Based Access Control; security mechanism restricting portal views according to user roles (Trainee, Coach, Nutritionist, Admin)."],
    ["TDD", "Test-Driven Development; writing unit tests prior to functional implementation."],
    ["PBKDF2", "Password-Based Key Derivation Function 2; cryptographic algorithm utilizing HMAC-SHA256 and salt for password security."],
    ["SVG", "Scalable Vector Graphics; XML-based vector graphics used for lightweight, client-side dynamic chart rendering without third-party services."],
    ["Pro Portal", "Specialized platform section accessible exclusively to verified Coaches and Nutritionists."],
    ["XP", "Extreme Programming; agile software discipline emphasizing pair programming, refactoring, and test-first development."],
    ["REST", "Representational State Transfer; standard architectural pattern for API communication between the React frontend and Django backend."]
  ];
  elements.push(createStyledTable(defHeaders, defRows, [25, 75]));

  // ==========================================
  // SECTION 3: SIMILAR SYSTEMS
  // ==========================================
  elements.push(createHeading1("3", "Similar systems", false));

  elements.push(createParagraph(
    "To establish functional baselines and avoid reinventing established industry patterns, a comprehensive benchmarking study of market-leading systems was conducted. Analyzing competing products highlights unmet consumer needs and clarifies FitHub's architectural differentiators."
  ));

  elements.push(createHeading2("3.1", "Analysis of Leading Fitness Platforms"));
  elements.push(createBullet("1. MyFitnessPal (Under Armour / Francisco Partners):", "A market leader in nutrition and calorie tracking with an extensive crowd-sourced food database. However, MyFitnessPal offers minimal personal coach interaction, lacks direct trainer-to-client routine assignment, possesses no active real-time workout session runner, and suffers from a cluttered, ad-heavy interface."));
  elements.push(createBullet("2. Trainerize / TrueCoach:", "Enterprise-grade software designed strictly for personal trainers to manage paying clients. While providing robust client oversight, these platforms require steep monthly coach subscriptions ($50-$200/mo), do not offer an open self-guided tier for everyday solo gym-goers, and lack an integrated public community forum for organic peer discussion."));
  elements.push(createBullet("3. Strava:", "The benchmark in cardiovascular athletic tracking (running, cycling) with unmatched GPS mapping and social feed engagement. However, Strava is ill-suited for bodybuilding, resistance training, strength sports, or dietary macronutrient tracking, offering no tools for certified coaches or clinical nutritionists to prescribe dietary regimens."));

  elements.push(createHeading2("3.2", "Comparative Evaluation Matrix"));
  elements.push(createParagraph(
    "The following comparative matrix synthesizes the functional capabilities and constraints of existing platforms against the planned FitHub specification:"
  ));

  const compareHeaders = ["Functional Domain", "MyFitnessPal", "Trainerize", "Strava", "FitHub (Locked-In)"];
  const compareRows = [
    [
      "Target Audience",
      "Diet loggers & casual dieters",
      "Commercial personal trainers",
      "Endurance runners & cyclists",
      "Solo lifters, trainees, & certified coaches/nutritionists"
    ],
    [
      "Nutrition Tracking",
      "Advanced database & barcode scan",
      "Basic external sync (MyFitnessPal)",
      "None",
      "Integrated daily macro/calorie tracking & coach meal prescriptions"
    ],
    [
      "Active Workout Execution",
      "None (passive logging only)",
      "Exercise checklist with videos",
      "GPS tracking & route telemetry",
      "Interactive live session runner with interval timers & audio alerts"
    ],
    [
      "Professional Portal",
      "None (consumer focused)",
      "Comprehensive paid trainer portal",
      "None (club groups only)",
      "Dual-role Pro Portal (Coach, Nutritionist, or Both) with zero client fees"
    ],
    [
      "Body Metrics & Charts",
      "Standard line graph",
      "Progress photos & circumference",
      "Pace & elevation profiles",
      "Lightweight client SVG vector charts with 30d/90d/all-time filters"
    ],
    [
      "Community & Feed",
      "Basic friend timeline",
      "Direct 1-on-1 trainer chat",
      "Global athletic social feed",
      "Public community timeline with tags, tips, and workout sharing"
    ],
    [
      "AI Guidance",
      "Basic calorie algorithm",
      "None",
      "Automated route generation",
      "Context-aware AI Assistant with safety & medical disclaimers"
    ]
  ];
  elements.push(createStyledTable(compareHeaders, compareRows, [20, 20, 20, 20, 20]));

  elements.push(createHeading2("3.3", "FitHub Distinctive Innovation & Architectural Edge"));
  elements.push(createParagraph(
    "Unlike siloed commercial applications, FitHub converges three critical pillars into a unified, responsive single-page architecture:"
  ));
  elements.push(createBullet("1. Unified Trainee-Professional Bridge:", "Trainees can freely utilize the platform as a complete standalone tracker, or seamlessly connect with certified coaches and nutritionists without migrating to an external ecosystem."));
  elements.push(createBullet("2. Dual Professional Certification Support:", "Accommodates fitness trainers who only coach workouts, nutritionists who only formulate diet plans, and dual-certified professionals managing both disciplines in one dashboard."));
  elements.push(createBullet("3. Zero-Lag Responsive SVG Vector Visualizer:", "Eliminates heavy third-party charting libraries by rendering math-accurate SVG coordinate graphs directly in the browser, maximizing mobile battery life and performance."));

  // ==========================================
  // SECTION 4: FUNCTIONAL SYSTEM REQUIREMENTS (Services & Natural Language)
  // ==========================================
  elements.push(createHeading1("4", "Functional System Requirements", true));

  elements.push(createParagraph(
    "In accordance with software engineering guidelines (Slide 14, 46-48), functional requirements define the system services, how the software reacts to particular inputs, and how it behaves in specific operational situations. All requirements are stated in unambiguous natural language using 'shall' for mandatory requirements and 'should' for desirable enhancements, accompanied by the engineering rationale."
  ));

  elements.push(createHeading2("4.1", "User Identity, Authentication & Role Access Control"));
  elements.push(createRequirement(
    "FHub-FSR-1.1",
    "provide separate registration pathways for General Trainees and Certified Professionals (Coaches, Nutritionists, or Dual-Certified).",
    "Ensures that trainees and professionals are immediately provisioned with their respective role permissions upon account creation.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-1.2",
    "validate all registration input fields in real time, requiring an email address with valid domain syntax, a minimum password length of 8 characters containing uppercase, lowercase, and numeric characters, and an exact confirmation password match.",
    "Prevents malformed data from reaching backend databases and minimizes user input error (Slide 24).",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-1.3",
    "cryptographically hash all user passwords utilizing the PBKDF2 algorithm with SHA-256 and a distinct pseudo-random cryptographic salt before persistence.",
    "Protects user credentials from brute-force exposure in the event of database exfiltration.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-1.4",
    "enforce Role-Based Access Control (RBAC) across all application routes, denying regular trainees and unauthenticated visitors access to the Pro Portal (/professionals/*) and Administrative consoles (/admin/*).",
    "Guarantees security and privacy isolation between regular platform consumers, professional providers, and administrative auditors.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-1.5",
    "allow authenticated users to modify their personal profile details (display name, email, biography up to 500 characters, activity level) and change passwords with prior current-password verification.",
    "Empowers users to maintain current contact and fitness readiness information.",
    true
  ));

  elements.push(createHeading2("4.2", "Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createRequirement(
    "FHub-FSR-2.1",
    "allow authenticated users to log their daily body weight in kilograms or pounds, enforcing a strict constraint of exactly one weight record per calendar day.",
    "Prevents mathematical skew in trend graphs caused by multiple conflicting weight entries on the same date.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-2.2",
    "automatically convert weight entries between metric (kilograms) and imperial (pounds) units based on active user preferences without corrupting underlying base-unit storage.",
    "Accommodates international user demographics with differing regional measurement standards.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-2.3",
    "record dated body circumference measurements (chest, waist, hips, biceps, thighs) in centimeters with boundary validation between 10.0 cm and 300.0 cm.",
    "Prevents erroneous data entry while providing lifters with comprehensive body composition tracking.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-2.4",
    "generate dynamic SVG line charts for weight and circumference trends, featuring a calibrated vertical axis zoomed to the user's data range, explicit date markers, and selectable 30-day, 90-day, and all-time filter horizons.",
    "Delivers rapid, visually clear progress visualization without relying on external third-party chart dependencies.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-2.5",
    "enable users to formulate quantified fitness goals (e.g. Target Body Weight, Weekly Workout Frequency) and visually display percentage completion progress bars.",
    "Enhances user adherence and motivation through tangible goal tracking.",
    true
  ));

  elements.push(createHeading2("4.3", "Exercise Catalog & Interactive Workout Session Engine"));
  elements.push(createRequirement(
    "FHub-FSR-3.1",
    "provide a searchable exercise catalog filterable by primary muscle group (Chest, Back, Legs, Shoulders, Arms, Core), required equipment (Barbell, Dumbbell, Cable, Bodyweight), and difficulty level.",
    "Allows users to rapidly construct workout routines tailored to available equipment.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-3.2",
    "display detailed step-by-step instructional technique guidance, movement cues, and common execution errors for every cataloged exercise.",
    "Mitigates the risk of musculoskeletal injury through educational form cues.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-3.3",
    "provide an active workout session runner that tracks completed sets, target repetitions, resistance weight, and elapsed routine duration in real time.",
    "Replaces manual gym notebooks with an interactive digital workout logger.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-3.4",
    "execute an automated countdown rest timer upon completion of each workout set, emitting an audible and visual notification when the rest window elapses.",
    "Ensures lifters maintain physiologically optimal rest intervals between heavy resistance sets.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-3.5",
    "record completed workout sessions into the user's permanent training history, calculating total tonnage lifted and identifying personal record (PR) milestones.",
    "Supports the physiological principle of progressive overload by quantifying cumulative workout volume.",
    true
  ));

  elements.push(createHeading2("4.4", "Professional Coaching & Nutritionist Portal ('Pro Portal')"));
  elements.push(createRequirement(
    "FHub-FSR-4.1",
    "require professional applicants to submit verifiable credentials, accredited certification IDs, and specialized service classifications (Coach, Nutritionist, or Dual).",
    "Guarantees that only legitimate, certified practitioners are authorized to prescribe training and nutrition programs to trainees.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-4.2",
    "provide verified professionals with a client management roster displaying assigned trainees, onboarding status, and recent health metric synchronization timestamps.",
    "Enables coaches to efficiently manage their client caseload from a central operational dashboard.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-4.3",
    "enable coaches to construct multi-day workout split templates and directly assign them to designated client profiles.",
    "Streamlines the dissemination of customized training programming.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-4.4",
    "enable nutritionists to calculate total daily energy expenditure (TDEE), configure target caloric thresholds, and assign specific macronutrient ratios (Protein, Carbohydrate, Fat splits) to client profiles.",
    "Ensures precision dietary guidance tailored to each client's metabolic profile and body composition goals.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-4.5",
    "generate client adherence alerts for coaches when an assigned trainee fails to log scheduled workouts or dietary entries for three consecutive days.",
    "Permits proactive coach intervention to restore client engagement.",
    false
  ));

  elements.push(createHeading2("4.5", "Community Hub & Social Collaboration"));
  elements.push(createRequirement(
    "FHub-FSR-5.1",
    "provide an interactive community feed where authenticated users can publish text posts, share completed workout summaries, and attach images.",
    "Builds an encouraging social ecosystem that boosts long-term platform retention.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-5.2",
    "allow community members to interact with posts via likes, threaded comments, and categorized topic tags (#Hypertrophy, #FatLoss, #MealPrep).",
    "Facilitates peer discovery and community knowledge sharing.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-5.3",
    "provide an explicit 'Report Content' mechanism allowing users to flag abusive, misleading, or spam posts directly to the administrative moderation queue.",
    "Maintains a respectful, safe, and spam-free environment for all users.",
    true
  ));

  elements.push(createHeading2("4.6", "AI-Powered Fitness & Nutrition Assistant"));
  elements.push(createRequirement(
    "FHub-FSR-6.1",
    "provide a floating conversational assistant widget accessible from all authenticated pages to answer exercise form, macronutrient, and navigation queries.",
    "Offers instantaneous assistance to users during workouts or dietary planning without leaving the page.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-6.2",
    "programmatically display a prominent medical disclaimer stating that AI responses constitute educational suggestions and do not substitute for licensed medical or clinical advice.",
    "Guarantees legal compliance and protects user health safety.",
    true
  ));

  elements.push(createHeading2("4.7", "Administrative Governance & Content Moderation"));
  elements.push(createRequirement(
    "FHub-FSR-7.1",
    "provide administrators with a consolidated user management dashboard to search, inspect, suspend, or reactivate user accounts.",
    "Empowers staff to enforce terms of service and protect the community from malicious actors.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-7.2",
    "provide an administrative approval queue for reviewing professional licensing submissions, allowing admins to approve, request further documents, or reject applicant credentials.",
    "Ensures that only vetted professionals are granted access to prescribe regimens on the platform.",
    true
  ));
  elements.push(createRequirement(
    "FHub-FSR-7.3",
    "maintain an immutable, append-only security audit log recording administrative actions, account suspensions, and role escalations.",
    "Provides traceability and accountability for regulatory oversight (Slide 64, Traceability).",
    true
  ));

  // ==========================================
  // SECTION 5: FUNCTIONAL SYSTEM REQUIREMENTS (Structured Specifications, Scenarios & Use Cases)
  // ==========================================
  elements.push(createHeading1("5", "Functional System Requirements", true));

  elements.push(createParagraph(
    "While natural language sentences (Section 4) are expressive and intuitive, they can be vulnerable to ambiguity and misinterpretation (Slide 17, 49). To achieve precision, this section specifies core functional system requirements using the structured specification techniques detailed in the lecture syllabus: Form-Based Specifications (Slide 50-52), Tabular Decision Specifications (Slide 53-54), User Scenarios (Slide 39-41), and Use Case Modeling (Slide 55-56)."
  ));

  // 5.1 Form-based Structured Specifications
  elements.push(createHeading2("5.1", "Structured Form-Based Specifications"));
  elements.push(createParagraph(
    "Following the standard form-based specification template demonstrated in Slide 51-52, the following specifications formalize critical operational functions:"
  ));

  elements.push(createHeading3("5.1.1", "Structured Specification: Log Daily Body Weight & Compute Trend Analytics"));
  const spec1 = {
    "Function": "FitHub/Tracking/HGAS/5.1.1: Log Daily Body Weight & Compute Trend Analytics",
    "Description": "Records a daily body weight measurement for an authenticated trainee, updates user metrics, computes rolling 7-day average, and recalculates SVG chart vector coordinates.",
    "Inputs": "Target user identifier (UID), date of measurement (ISO 8601), weight value (positive float), unit flag (kg or lb), optional textual note (max 200 chars).",
    "Source": "Client Dashboard input form submitted by authenticated trainee.",
    "Outputs": "Updated weight history array, 7-day moving average float, percentage change from initial baseline, SVG path definition coordinates.",
    "Destination": "Session storage / persistent relational database and Profile SVG chart DOM node.",
    "Action": "1. Verify user authentication session.\n2. Convert entered weight to canonical kilograms if input unit is lb (kg = lb * 0.45359237).\n3. Check if an entry already exists for the specified date. If exists, prompt user to overwrite or reject.\n4. Validate that weight is within physiologically plausible limits (30.0 kg to 350.0 kg).\n5. Append record to user dataset and re-index chronologically.\n6. Recalculate minimum, maximum, and moving average.\n7. Recalculate SVG viewBox and coordinate polyline.\n8. Emit success confirmation to user interface.",
    "Requires": "Existing authenticated trainee profile; valid client session storage quota; active DOM canvas.",
    "Pre-condition": "User must be authenticated. Form input must contain valid numeric date and weight.",
    "Post-condition": "Weight record stored; SVG chart re-rendered reflecting new entry without requiring full page refresh.",
    "Side effects": "Recalculates milestone goal completion percentage bar if target weight goal is active."
  };
  elements.push(createFormBasedSpec(spec1));

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.1.2", "Structured Specification: Prescribe Customized Nutrition Plan"));
  const spec2 = {
    "Function": "FitHub/ProPortal/PPS/5.1.2: Prescribe Customized Nutrition Plan",
    "Description": "Allows a verified sports nutritionist to calculate a trainee's target caloric intake, define macronutrient splits, and publish an active dietary plan to the trainee's dashboard.",
    "Inputs": "Professional ID (PID), Trainee ID (TID), target caloric ceiling (integer kcal), protein percentage (integer), carbohydrate percentage (integer), fat percentage (integer), hydration target (liters), diet notes (text).",
    "Source": "Pro Portal Nutrition Plan Builder form submitted by verified Nutritionist.",
    "Outputs": "Prescribed Nutrition Plan record, daily macro gram targets (Protein, Carbs, Fat in grams), timestamped assignment notification.",
    "Destination": "Trainee Dashboard Nutrition Widget and Client Profile records.",
    "Action": "1. Verify that PID possesses the verified 'Nutritionist' or 'Both' role.\n2. Verify that TID exists in the professional's active assigned client roster.\n3. Validate that protein% + carb% + fat% equals exactly 100%.\n4. Calculate absolute macro grams:\n   - Protein (g) = (Caloric ceiling * (protein% / 100)) / 4\n   - Carbs (g) = (Caloric ceiling * (carb% / 100)) / 4\n   - Fat (g) = (Caloric ceiling * (fat% / 100)) / 9\n5. Archive any existing active nutrition plan to historical records.\n6. Set new plan state to 'ACTIVE' and dispatch notification to client dashboard.",
    "Requires": "Active professional-client coaching relationship; verified nutritionist credentials.",
    "Pre-condition": "Client must be onboarded and active. Macro percentages must sum to 100%.",
    "Post-condition": "New dietary targets rendered on client dashboard; previous plan archived.",
    "Side effects": "Updates automated nutrient progress bars on the Trainee's daily tracking page."
  };
  elements.push(createFormBasedSpec(spec2));

  // 5.2 Tabular Specifications
  elements.push(createHeading2("5.2", "Tabular Decision Specifications"));
  elements.push(createParagraph(
    "In accordance with Slide 53-54, tabular specifications are particularly valuable for defining complex computational logic and alternative courses of action based on varying physiological input conditions."
  ));

  elements.push(createHeading3("5.2.1", "Tabular Computation: Daily Caloric Target & Macronutrient Split Determination"));
  elements.push(createParagraph(
    "The table below formalizes the computational logic executed by the AI Assistant and Pro Portal when recommending baseline nutrition programs based on user goals and biological activity levels:"
  ));

  const macroHeaders = ["Trainee Goal", "Activity Level", "Caloric Intake Computation (TDEE Offset)", "Macronutrient Ratio (Protein / Carb / Fat)"];
  const macroRows = [
    [
      "Fat Loss / Cut",
      "Sedentary / Light\n(1.2 - 1.375x BMR)",
      "Target = TDEE - 500 kcal\n(Enforce floor of 1200 kcal for females, 1500 kcal for males)",
      "40% Protein (High Satiety)\n30% Carbohydrate\n30% Dietary Fat"
    ],
    [
      "Fat Loss / Cut",
      "Moderate / Heavy\n(1.55 - 1.725x BMR)",
      "Target = TDEE - 400 kcal",
      "35% Protein\n40% Carbohydrate (Glycogen replenishment)\n25% Dietary Fat"
    ],
    [
      "Maintenance / Recomp",
      "Any Activity Level",
      "Target = TDEE ± 0 kcal",
      "30% Protein\n45% Carbohydrate\n25% Dietary Fat"
    ],
    [
      "Hypertrophy / Bulk",
      "Moderate / High\n(1.55 - 1.9x BMR)",
      "Target = TDEE + 350 kcal (Lean surplus to minimize adipose gain)",
      "25% Protein (1.8-2.2 g/kg bodyweight)\n55% Carbohydrate (Surplus fuel)\n20% Dietary Fat"
    ],
    [
      "Endurance Performance",
      "Very Active / Athlete\n(1.9x+ BMR)",
      "Target = TDEE + 500 kcal",
      "20% Protein\n65% Carbohydrate (Endurance fueling)\n15% Dietary Fat"
    ]
  ];
  elements.push(createStyledTable(macroHeaders, macroRows, [20, 22, 30, 28]));

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.2.2", "Tabular Computation: Progressive Overload & Weight Progression Logic"));
  elements.push(createParagraph(
    "The workout engine automatically analyzes completed exercise sets to recommend load adjustments for subsequent sessions:"
  ));

  const overloadHeaders = ["Exercise Performance Condition", "Perceived Exertion (RPE)", "Automated Load Recommendation", "Engine Action"];
  const overloadRows = [
    [
      "All target sets completed; actual reps >= target reps across every set",
      "RPE <= 8\n(2+ reps in reserve)",
      "Increase resistance load by +2.5 kg (+5 lb) for upper body, +5.0 kg (+10 lb) for lower body.",
      "Prompts lifter: 'Target crushed! Auto-incrementing load for next session.'"
    ],
    [
      "Target sets completed; final set failed to reach target reps by 1-2 reps",
      "RPE == 9-10\n(Technical limit reached)",
      "Maintain current load. Focus on achieving target volume before increasing resistance.",
      "Prompts lifter: 'Load maintained. Target all reps next session before advancing.'"
    ],
    [
      "Lifter failed to achieve target reps across multiple sets (< 80% volume)",
      "RPE == 10\n(Failure with breakdown)",
      "Reduce resistance load by -10% (Deload recommendation).",
      "Prompts lifter: 'Deload recommended to facilitate neuromuscular recovery.'"
    ]
  ];
  elements.push(createStyledTable(overloadHeaders, overloadRows, [28, 18, 30, 24]));

  // 5.3 User Stories & Scenarios
  elements.push(createHeading2("5.3", "Operational Stories and Scenarios"));
  elements.push(createParagraph(
    "As articulated in Slide 39-41, user stories and scenarios ground abstract functional requirements in real-life operational situations that stakeholders can directly relate to and evaluate."
  ));

  elements.push(createHeading3("5.3.1", "Operational Scenario: Executing a Live Push-Day Workout Session"));
  const scenario1 = {
    "INITIAL ASSUMPTION": "Trainee 'Alex' is logged into FitHub on a smartphone browser, positioned in a gym facility, and has navigated to `/exercises/session?id=push-day`. The device volume is unmuted.",
    "NORMAL FLOW OF EVENTS": "1. Alex taps 'Start Workout Session'. The system starts the master workout clock and loads the first exercise: 'Barbell Incline Bench Press (Target: 4 sets x 8-10 reps @ 75kg)'.\n2. Alex performs Set 1, achieves 10 reps, and taps the checkmark button next to Set 1.\n3. The system highlights Set 1 as completed, records the tonnage (750 kg), and triggers a 90-second rest countdown timer displayed in large high-contrast numerals.\n4. When the countdown reaches 00:00, the system sounds an audible alert tone and transitions to Set 2.\n5. Alex repeats this workflow for all 4 exercises in the routine.\n6. After the final set of Tricep Pushdowns, Alex taps 'Finish Workout'.\n7. The system presents a Workout Summary card detailing: Total Duration (54 min), Total Volume Lifted (8,420 kg), and New Personal Record (Bench Press: 75kg x 10). Alex taps 'Save to History'.",
    "WHAT CAN GO WRONG": "• Network disconnection occurs during the session: The system continues running in client memory utilizing browser sessionStorage; a banner notifies Alex: 'Working offline. Your session is securely cached locally.'\n• Alex accidentally closes the browser tab: Upon reopening the URL, the system detects active session cache and prompts: 'Resume active workout in progress? (Elapsed: 24:12)'.\n• Alex enters a non-numeric or negative weight value: The input field highlights red with an error message: 'Please enter a valid positive weight'.",
    "OTHER CONCURRENT ACTIVITIES": "Background audio playback on the user's mobile device is ducked temporarily during rest timer chime; automated session auto-save executes every 30 seconds.",
    "SYSTEM STATE ON COMPLETION": "The workout session is committed to persistent workout history. The user's weekly workout frequency counter increments by 1. Alex is redirected to the Profile Overview dashboard showing updated statistics."
  };
  elements.push(createFormBasedSpec(scenario1));

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.3.2", "User Stories & Task Decomposition (Extreme Programming Alignment)"));
  elements.push(createParagraph(
    "In accordance with Slide 24-30 (Extreme Programming user stories broken into actionable tasks):"
  ));
  elements.push(createBullet("User Story US-01 (Professional Workout Assignment):", "\"As a certified Coach, I want to construct a personalized weekly workout split for my assigned trainee, so that they have structured training guidance tailored to their athletic goals.\""));
  elements.push(createSubBullet("Task 1.1:", "Design multi-day routine builder UI with exercise search and set/rep/rest input fields (Estimate: 6 hours)."));
  elements.push(createSubBullet("Task 1.2:", "Develop backend routine persistence schema linking RoutineTemplate to TraineeProfile with validation (Estimate: 5 hours)."));
  elements.push(createSubBullet("Task 1.3:", "Implement automated client dashboard notification upon routine assignment (Estimate: 3 hours)."));
  elements.push(createSubBullet("Task 1.4:", "Develop unit tests verifying that unassigned trainees cannot read another user's assigned routine (Estimate: 4 hours)."));

  // 5.4 Use Case Modeling
  elements.push(createHeading2("5.4", "Use Case Modeling & Interaction Matrix"));
  elements.push(createParagraph(
    "Following Slide 55-56, use cases identify system actors and model all possible interactions with the system."
  ));

  const ucHeaders = ["Use Case ID", "Use Case Name", "Primary Actor", "Pre-conditions", "Main Success Scenario", "Post-conditions"];
  const ucRows = [
    [
      "UC-01",
      "Authenticate & Initialize Session",
      "Trainee / Pro / Admin",
      "User holds registered credentials.",
      "User inputs email and password; system validates credentials; role-based gate renders corresponding dashboard.",
      "JWT / session token initialized; role permissions active."
    ],
    [
      "UC-02",
      "Log Daily Weight & Circumference",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee inputs weight and measurements; system validates single entry per date; updates dataset; re-renders SVG trend lines.",
      "Measurement persisted; SVG chart reflects updated trend."
    ],
    [
      "UC-03",
      "Execute Active Workout Session",
      "Trainee",
      "Exercise routine selected.",
      "Trainee launches session; logs sets and reps; rest timer countdown alerts lifter; completion summary generated.",
      "Workout session logged to history; volume tonnage recorded."
    ],
    [
      "UC-04",
      "Formulate & Assign Nutrition Plan",
      "Sports Nutritionist",
      "Nutritionist verified; client assigned.",
      "Nutritionist accesses client profile; calculates caloric target; configures macro percentages; clicks assign.",
      "Plan active on client dashboard; client notified."
    ],
    [
      "UC-05",
      "Moderate Community Content",
      "Platform Administrator",
      "Admin is authenticated.",
      "Admin opens `/admin/reports`; reviews flagged post; selects action (Dismiss / Delete Post / Ban User).",
      "Flagged post removed; audit log entry recorded."
    ]
  ];
  elements.push(createStyledTable(ucHeaders, ucRows, [12, 18, 16, 16, 22, 16]));

  // ==========================================
  // SECTION 6: NON-FUNCTIONAL REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("6", "Non-functional Requirements", true));

  elements.push(createParagraph(
    "As articulated in the lecture syllabus (Slide 14, 19-26), non-functional requirements define system properties and constraints (e.g. reliability, response time, storage capacity, standards). Non-functional requirements frequently apply to the system as a whole rather than individual features and may be more critical than functional requirements: if they are not satisfied, the system may be entirely useless (Slide 19)."
  ));

  elements.push(createHeading2("6.1", "Product Requirements"));
  elements.push(createParagraph(
    "Product requirements specify how the delivered software product must behave regarding execution speed, space, reliability, and human usability (Slide 21)."
  ));

  elements.push(createHeading3("6.1.1", "Speed and Performance Requirements"));
  elements.push(createRequirement(
    "FHub-NFR-1.1",
    "render initial page layouts and achieve Time to Interactive (TTI) within 1.5 seconds on standard broadband connections (>= 10 Mbps).",
    "Fast page load times minimize user bounce rate and maximize engagement (Slide 26, User/event response time).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.2",
    "respond to all REST API queries (weight logs, exercise filtering, profile fetches) within a 95th percentile latency of 300 milliseconds under normal server load.",
    "Ensures instantaneous responsiveness during interactive workout tracking.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.3",
    "render and update dynamic SVG weight and measurement charts within 100 milliseconds upon filtering horizon toggles (30d, 90d, All-time).",
    "Guarantees seamless, flicker-free client interaction (Slide 26, Screen refresh time).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.4",
    "sustain a backend transaction throughput of at least 250 requests per second during peak gym operational hours (06:00 - 09:00 and 17:00 - 21:00).",
    "Prevents system throttling during peak morning and evening workout periods (Slide 26, Processed transactions/sec).",
    true
  ));

  elements.push(createHeading3("6.1.2", "Space and Storage Requirements"));
  elements.push(createRequirement(
    "FHub-NFR-2.1",
    "restrict client-side session cache memory usage to less than 5.0 Megabytes per browser session.",
    "Guarantees fluid performance on low-memory mobile devices without exhausting tab storage (Slide 26, Size: Mbytes).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-2.2",
    "restrict individual user profile avatar uploads to a maximum file size of 2.0 Megabytes, automatically downscaling images exceeding 800x800 resolution.",
    "Preserves cloud storage bandwidth and accelerates image delivery across mobile networks.",
    true
  ));

  elements.push(createHeading3("6.1.3", "Usability and Human Factors (Verifiable Goals)"));
  elements.push(createParagraph(
    "In accordance with Slide 24-25, vague usability intentions (e.g. 'the system should be easy to use') are not verifiable. FitHub defines concrete, objectively testable usability metrics:"
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.1",
    "enable a novice trainee without prior orientation to complete registration, navigate to the workout tracker, and successfully log their first workout set within 3.0 minutes of initial platform access.",
    "Verifiable usability metric directly testable during user acceptance testing (Slide 25).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.2",
    "maintain an operational error rate of fewer than 1.0 user error per hour of active session use among trained users.",
    "Ensures UI controls and validation prompts prevent user confusion (Slide 25).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.3",
    "comply with Web Content Accessibility Guidelines (WCAG 2.1 Level AA), providing a minimum color contrast ratio of 4.5:1 for standard text and full keyboard navigability for dashboard tabs.",
    "Guarantees accessibility for visually impaired individuals and assistive technology users.",
    true
  ));

  elements.push(createHeading3("6.1.4", "Reliability and Availability"));
  elements.push(createRequirement(
    "FHub-NFR-4.1",
    "maintain a system availability of at least 99.9% uptime throughout the calendar year, excluding scheduled maintenance windows.",
    "Unavailability during peak gym hours disrupts real-time workout tracking (Slide 26, Availability).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-4.2",
    "achieve a Mean Time Between Failures (MTBF) of greater than 720 operating hours and a Rate of Failure Occurrence (ROCOF) of fewer than 1 failure per 1,000 operational hours.",
    "Maintains high platform dependability (Slide 26, Reliability).",
    true
  ));

  elements.push(createHeading3("6.1.5", "Robustness and Fault Tolerance"));
  elements.push(createRequirement(
    "FHub-NFR-5.1",
    "automatically preserve all active workout session logs, draft form fields, and exercise timers in client sessionStorage every 15 seconds, restoring full operational state without data loss upon page refresh or network drop.",
    "Protects user effort and data integrity against transient browser crashes (Slide 26, Robustness).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-5.2",
    "automatically recover from application crash events and restart worker processes within 10.0 seconds without corrupting persisted database records.",
    "Minimizes downtime impact on active users (Slide 26, Time to restart after failure).",
    true
  ));

  elements.push(createHeading3("6.1.6", "Portability and Cross-Platform Compatibility"));
  elements.push(createRequirement(
    "FHub-NFR-6.1",
    "render identically across major desktop and mobile web browsers, including Google Chrome (v100+), Mozilla Firefox (v100+), Apple Safari (v15+), and Microsoft Edge (v100+).",
    "Ensures broad cross-platform reach without platform lock-in (Slide 26, Portability).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-6.2",
    "fully adapt layout presentation across viewport resolutions ranging from 375x667 pixels (mobile smartphones) to 3840x2160 pixels (4K desktop monitors) utilizing responsive fluid grid structures.",
    "Guarantees seamless user experience across mobile phones in the gym and desktop computers at home.",
    true
  ));

  elements.push(createHeading2("6.2", "Organisational Requirements"));
  elements.push(createParagraph(
    "Organisational requirements arise from organizational policies, software engineering development practices, and delivery standards (Slide 21)."
  ));

  elements.push(createHeading3("6.2.1", "Agile Process & Development Standards (Chapter 3 Integration)"));
  elements.push(createRequirement(
    "FHub-NFR-7.1",
    "adopt an Extreme Programming (XP) and Scrum development methodology, operating in two-week timeboxed sprints with prioritized product backlog grooming, daily 15-minute scrums, and sprint review retrospectives.",
    "Ensures rapid delivery of tangible, potentially shippable product increments (Slide 23, 46, 56).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-7.2",
    "mandate Test-Driven Development (TDD) for all algorithmic calculations (caloric targets, TDEE, weight unit conversions, and progressive overload metrics), requiring automated unit tests to pass before merging code.",
    "Prevents mathematical calculation defects from entering production releases (Slide 26, 31).",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-7.3",
    "conduct continuous code refactoring during every sprint cycle to eliminate duplicate logic, streamline component hierarchies, and maintain codebase clarity (Slide 35-36).",
    "Prevents architectural debt accumulation and facilitates long-term software maintainability.",
    true
  ));

  elements.push(createHeading3("6.2.2", "Implementation & Technology Constraints"));
  elements.push(createRequirement(
    "FHub-NFR-8.1",
    "construct the presentation frontend utilizing modern modular React (JSX) with Vite tooling, modular CSS, and Bootstrap theme integration, strictly prohibiting inline HTML injection.",
    "Ensures modern component architecture, rapid HMR development, and design system consistency.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-8.2",
    "construct backend services using Python and the Django REST Framework, organized into isolated modular applications (accounts, coaching, nutrition, workouts, community).",
    "Maintains clear separation of concerns and facilitates independent module scaling.",
    true
  ));

  elements.push(createHeading2("6.3", "External Requirements"));
  elements.push(createParagraph(
    "External requirements arise from factors outside the direct development environment, including regulatory legislation, safety, and ethical concerns (Slide 22)."
  ));

  elements.push(createHeading3("6.3.1", "Security, Privacy & Legislative Compliance"));
  elements.push(createRequirement(
    "FHub-NFR-9.1",
    "enforce end-to-end data encryption in transit via TLS 1.3 for all HTTP communications and apply AES-256 encryption at rest for sensitive health records.",
    "Protects private user physiological data against unauthorized eavesdropping and interception.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-9.2",
    "comply with general data protection regulations (GDPR), providing users with automated self-service capabilities to export all personal training/nutrition records and irrevocably delete their account.",
    "Satisfies statutory right-to-data-portability and right-to-be-forgotten legal mandates.",
    true
  ));

  elements.push(createHeading3("6.3.2", "Ethical Guidelines & Medical Disclaimers"));
  elements.push(createRequirement(
    "FHub-NFR-10.1",
    "prominently display an explicit, unskippable health disclaimer during user onboarding stating that FitHub exercise routines and nutritional advice constitute fitness guidance and do not represent clinical medical treatment or medical diagnosis.",
    "Protects platform owners from legal liability and prevents users from treating fitness advice as medical prescriptions.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-10.2",
    "require explicit user opt-in consent before sharing personal body weight or measurement trends with an assigned professional coach or nutritionist.",
    "Upholds patient and trainee privacy ethics regarding personal bodily data.",
    true
  ));

  // 6.4 Metrics Verification Matrix (Matching Slide 26)
  elements.push(createHeading2("6.4", "Metrics for Specifying Non-functional Requirements"));
  elements.push(createParagraph(
    "The following verification matrix synthesizes FitHub's non-functional criteria directly mapped to the metrics framework established in Slide 26 of the lecture presentation:"
  ));

  const metricHeaders = ["Property (Slide 26)", "Measure", "FitHub Target Requirement", "Verification Method"];
  const metricRows = [
    [
      "Speed",
      "User/event response time",
      "API response time < 300 ms (95th percentile)",
      "Automated load testing via k6 / Locust simulating 500 concurrent users."
    ],
    [
      "Speed",
      "Screen refresh time",
      "SVG trend chart re-render < 100 ms upon filter toggle",
      "Chrome DevTools Performance profiler measuring DOM paint latency."
    ],
    [
      "Speed",
      "Processed transactions / sec",
      "Sustain >= 250 requests/second without packet drop",
      "Benchmark stress testing of backend Django REST endpoints."
    ],
    [
      "Size",
      "Memory footprint (Mbytes)",
      "Client session cache memory < 5.0 MB",
      "Memory leak profiling via browser memory snapshots."
    ],
    [
      "Ease of use",
      "Training time",
      "Novice completes initial workout log in < 3.0 minutes",
      "Usability laboratory testing with 10 untrained test participants."
    ],
    [
      "Ease of use",
      "Number of help frames / errors",
      "Operational error rate < 1.0 error per hour of active use",
      "User session telemetry logging and error tracking via Sentry."
    ],
    [
      "Reliability",
      "Availability",
      "System uptime >= 99.9% (excluding planned maintenance)",
      "External uptime ping monitors (e.g. BetterUptime / Datadog)."
    ],
    [
      "Reliability",
      "Mean Time to Failure (MTBF)",
      "MTBF > 720 continuous operating hours",
      "Continuous server monitoring log aggregation."
    ],
    [
      "Robustness",
      "Time to restart after failure",
      "Server worker process restart < 10 seconds",
      "Chaos engineering process termination and restart timer validation."
    ],
    [
      "Robustness",
      "Probability of data corruption",
      "0% unsaved workout loss on unexpected browser closure",
      "Simulated browser process kill during active workout session."
    ],
    [
      "Portability",
      "Target dependent statements",
      "100% standard web technologies (HTML5, CSS3, ES6+)",
      "Static code analysis verifying zero proprietary browser extensions."
    ],
    [
      "Portability",
      "Number of target systems",
      "Supported on Chrome, Edge, Firefox, Safari (Mobile & Desktop)",
      "Cross-browser automated test matrix via Playwright."
    ]
  ];
  elements.push(createStyledTable(metricHeaders, metricRows, [16, 24, 32, 28]));

  elements.push(createSpacer(20));

  elements.push(createCallout(
    "Document Sign-off and Requirements Validation (Slide 60-64)",
    "This Software Requirements Specification has been compiled in accordance with the verification criteria of Validity, Consistency, Completeness, Realism, and Verifiability. It stands as the authoritative system definition for FitHub Version 1.0."
  ));

  return elements;
}

// Assemble Document
async function generateDocx(tocData = null) {
  const contentElements = buildDocumentContent(tocData);

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: FONT,
            size: 21,
            color: COLOR_TEXT
          }
        }
      }
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,    // 1 inch
              bottom: 1440, // 1 inch
              left: 1440,   // 1 inch
              right: 1440   // 1 inch
            }
          }
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                spacing: { before: 100, after: 0 },
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT,
                    size: 20,
                    color: COLOR_MUTED
                  })
                ]
              })
            ]
          })
        },
        children: contentElements
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  const outputPath = path.join(__dirname, "Software_Requirements_Specification_FitHub.docx");
  fs.writeFileSync(outputPath, buffer);
  console.log(`Successfully generated SRS document at: ${outputPath}`);
}

const tocArg = process.argv[2];
let customToc = null;
if (tocArg) {
  try {
    customToc = JSON.parse(tocArg);
  } catch (e) {}
}

generateDocx(customToc).catch(err => {
  console.error("Error generating docx:", err);
});
