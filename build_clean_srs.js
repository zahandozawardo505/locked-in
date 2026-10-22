const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, PageBreak,
  PageNumber, Footer, Header
} = require('docx');

// --- Style Palette & Typography ---
const FONT = "Arial";
const COLOR_PRIMARY = "0F2C59";     // Academic Navy Blue
const COLOR_SECONDARY = "1E3A8A";   // Deep Blue
const COLOR_TEXT = "1F2937";        // Charcoal Body Text
const COLOR_MUTED = "4B5563";       // Slate Gray Text
const COLOR_BORDER = "CBD5E1";      // Clean Border Slate
const COLOR_BG_HEADER = "0F2C59";   // Navy Table Header
const COLOR_BG_ROW_ALT = "F8FAFC";  // Light Gray Row Alternate
const COLOR_BG_CALLOUT = "F1F5F9";  // Callout Box Background

function createSpacer(pt = 12) {
  return new Paragraph({
    spacing: { before: pt * 20, after: 0 },
    children: []
  });
}

function createHeading1(number, title, breakBefore = false) {
  return new Paragraph({
    pageBreakBefore: breakBefore,
    spacing: { before: breakBefore ? 120 : 280, after: 120 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 26, // 13pt
        color: COLOR_PRIMARY,
        font: FONT
      })
    ]
  });
}

function createHeading2(number, title) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 23, // 11.5pt
        color: COLOR_SECONDARY,
        font: FONT
      })
    ]
  });
}

function createHeading3(number, title) {
  return new Paragraph({
    spacing: { before: 140, after: 50 },
    children: [
      new TextRun({
        text: `${number}  ${title}`,
        bold: true,
        size: 21, // 10.5pt
        color: COLOR_TEXT,
        font: FONT
      })
    ]
  });
}

function createParagraph(text, options = {}) {
  const children = Array.isArray(text) ? text : [new TextRun({ text, font: FONT, size: 20, color: COLOR_TEXT, ...options })];
  return new Paragraph({
    spacing: { before: options.spaceBefore || 30, after: options.spaceAfter || 80, line: 250 },
    alignment: options.alignment || AlignmentType.LEFT,
    children: children
  });
}

function createBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 25, after: 45, line: 240 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 20, color: boldPrefix ? COLOR_SECONDARY : COLOR_TEXT }),
      new TextRun({ text: bodyText, font: FONT, size: 20, color: COLOR_TEXT })
    ]
  });
}

function createSubBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 1 },
    spacing: { before: 20, after: 30, line: 230 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 19, color: COLOR_MUTED }),
      new TextRun({ text: bodyText, font: FONT, size: 19, color: COLOR_TEXT })
    ]
  });
}

function createRequirement(id, requirementText, rationaleText, isMandatory = true, subject = "The system") {
  return new Paragraph({
    spacing: { before: 50, after: 50, line: 240 },
    children: [
      new TextRun({ text: `[${id}] `, bold: true, color: COLOR_SECONDARY, font: FONT, size: 20 }),
      new TextRun({ text: `${subject} ${isMandatory ? "shall" : "should"} `, bold: true, font: FONT, size: 20, color: COLOR_TEXT }),
      new TextRun({ text: requirementText + " ", font: FONT, size: 20, color: COLOR_TEXT }),
      new TextRun({ text: `(Rationale: ${rationaleText})`, italics: true, color: COLOR_MUTED, font: FONT, size: 19 })
    ]
  });
}

function createCallout(title, body) {
  const cell = new TableCell({
    width: { size: 100, type: WidthType.PERCENTAGE },
    shading: { fill: COLOR_BG_CALLOUT, type: ShadingType.CLEAR },
    margins: { top: 100, bottom: 100, left: 140, right: 140 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 20, color: COLOR_PRIMARY },
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 30 },
        children: [new TextRun({ text: title, bold: true, color: COLOR_PRIMARY, font: FONT, size: 20 })]
      }),
      new Paragraph({
        spacing: { before: 0, after: 0, line: 240 },
        children: [new TextRun({ text: body, font: FONT, size: 19, color: COLOR_TEXT })]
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
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: COLOR_PRIMARY },
        bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY }
      },
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: h, bold: true, color: "FFFFFF", font: FONT, size: 19 })]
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
            spacing: { before: 15, after: 15, line: 220 },
            children: [new TextRun({ text: cellContent, font: FONT, size: 18, color: COLOR_TEXT })]
          })];
        } else if (Array.isArray(cellContent)) {
          cellParagraphs = cellContent;
        }

        return new TableCell({
          width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
          shading: { fill: isEven ? "FFFFFF" : COLOR_BG_ROW_ALT, type: ShadingType.CLEAR },
          margins: { top: 70, bottom: 70, left: 100, right: 100 },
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
          width: { size: 24, type: WidthType.PERCENTAGE },
          shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
          margins: { top: 60, bottom: 60, left: 90, right: 90 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            children: [new TextRun({ text: field, bold: true, color: COLOR_PRIMARY, font: FONT, size: 18 })]
          })]
        }),
        new TableCell({
          width: { size: 76, type: WidthType.PERCENTAGE },
          shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
          margins: { top: 60, bottom: 60, left: 90, right: 90 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            spacing: { before: 15, after: 15, line: 220 },
            children: [new TextRun({ text: val, font: FONT, size: 18, color: COLOR_TEXT })]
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

function createTableOfContents(tocData) {
  const noBorder = { style: BorderStyle.NONE, size: 0, color: "auto" };
  const rows = tocData.map(item => {
    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 8, type: WidthType.PERCENTAGE },
          margins: { top: 70, bottom: 70, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.num, bold: true, size: 22, font: FONT })]
            })
          ]
        }),
        new TableCell({
          width: { size: 82, type: WidthType.PERCENTAGE },
          margins: { top: 70, bottom: 70, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({ text: item.title, bold: true, size: 22, font: FONT })
              ]
            })
          ]
        }),
        new TableCell({
          width: { size: 10, type: WidthType.PERCENTAGE },
          margins: { top: 70, bottom: 70, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.page, bold: true, size: 22, font: FONT })]
            })
          ]
        })
      ]
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: noBorder, bottom: noBorder, left: noBorder, right: noBorder,
      insideHorizontal: noBorder, insideVertical: noBorder
    },
    rows: rows
  });
}

function buildDocumentContent(tocData = null) {
  const elements = [];

  // ==========================================
  // PAGE 1: COVER PAGE (Strictly as specified in template with filled details)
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
        text: "Locked-In",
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
      new TextRun({ text: "1. (ID: 2405087) Marwan Mohamed", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 30 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "2. (ID: 2406387) Adham Ahmed", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 30 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "3. (ID: 2405102) Youssef Sherif", bold: true, size: 24, font: FONT, color: "000000" })
    ]
  }));

  elements.push(new Paragraph({
    spacing: { before: 30, after: 220 },
    indent: { left: 1600 },
    children: [
      new TextRun({ text: "4. (ID: 2405214) Abdelrahman Yasser", bold: true, size: 24, font: FONT, color: "000000" })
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
  // PAGE 2: TABLE OF CONTENTS
  // ==========================================
  elements.push(new Paragraph({
    spacing: { before: 160, after: 240 },
    children: [
      new TextRun({
        text: "Contents",
        bold: true,
        size: 34,
        font: FONT,
        color: "000000"
      })
    ]
  }));

  const activeToc = tocData || [
    { num: "1", title: "Preface", page: "3" },
    { num: "2", title: "Introduction", page: "4" },
    { num: "3", title: "Similar systems", page: "6" },
    { num: "4", title: "User Requirements", page: "7" },
    { num: "5", title: "System Requirements", page: "10" },
    { num: "6", title: "Non-functional Requirements", page: "15" }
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
    "This document establishes the official Software Requirements Specification (SRS) for Locked-In, an integrated web-based fitness tracking, professional coaching, and community health management platform. Following software engineering standards (Sommerville, Chapter 4), this specification provides an unambiguous, agreed-upon description of system services, operational behavior, and constraints."
  ));

  elements.push(createHeading2("1.1", "Purpose and Scope"));
  elements.push(createParagraph(
    "The primary objective of this SRS is to define WHAT services the system shall deliver to stakeholders without prescribing low-level physical database schemas or implementation code. Concrete technology stack choices (React, Vite, Bootstrap, and Django) represent organizational implementation constraints that are explicitly documented as constraints in Section 6.2. This specification serves as the formal baseline for sprint planning, test-case development, and acceptance testing."
  ));

  elements.push(createHeading2("1.2", "Document Revision History"));
  const revHeaders = ["Version", "Date", "Author(s)", "Description of Changes"];
  const revRows = [
    ["1.0-draft", "October 15, 2024", "Development Team", "Initial requirements elicitation and natural language draft."],
    ["1.0-final", "October 27, 2024", "Engineering Team", "Formal release: harmonized modular monolith architecture, validated nutrition models, offline storage specifications, and full traceability matrix."]
  ];
  elements.push(createStyledTable(revHeaders, revRows, [14, 18, 22, 46]));

  elements.push(createHeading2("1.3", "Intended Readership"));
  elements.push(createParagraph("In accordance with software engineering practice, distinct stakeholder groups consult this document for specific operational purposes:"));
  elements.push(createBullet("System End-Users & Trainees:", "Verify that daily tracking workflows, food logging, and interactive workout tools fulfill everyday fitness needs."));
  elements.push(createBullet("Coaches & Nutritionists (Professionals):", "Confirm that the Pro Portal accommodates client roster administration, routine building, and dietary prescription."));
  elements.push(createBullet("Product Owners & Project Managers:", "Steer release milestones, prioritize backlog items according to business value, and validate project scope."));
  elements.push(createBullet("Developers & Architects:", "Use user and system requirements, structured form-based specifications, and decision tables to construct decoupled frontend components and backend modular Django applications."));
  elements.push(createBullet("Test Engineers:", "Derive objective test suites directly from verifiable functional and non-functional requirements."));

  elements.push(createHeading2("1.4", "Methodology Context: Agile Scrum"));
  elements.push(createParagraph(
    "Locked-In couples structured requirements specification with an Agile Scrum delivery framework. Requirements are expressed as user stories broken into actionable development tasks. Software is constructed in two-week timeboxed sprints utilizing Test-Driven Development (TDD) for computational routines, continuous integration, and frequent refactoring to maintain software maintainability."
  ));

  // ==========================================
  // SECTION 2: INTRODUCTION
  // ==========================================
  elements.push(createHeading1("2", "Introduction", true));

  elements.push(createHeading2("2.1", "System Purpose and Vision"));
  elements.push(createParagraph(
    "Physical fitness and health management frequently suffer from fragmented tools: users are forced to juggle disparate applications for workout timing, meal logging, social accountability, and personal coaching. Locked-In provides a unified, web-based fitness ecosystem connecting everyday trainees with certified fitness professionals (personal trainers, strength coaches, and sports nutritionists), supported by an intelligent AI Assistant."
  ));

  elements.push(createHeading2("2.2", "System Objectives"));
  elements.push(createParagraph("The core strategic objectives of the Locked-In platform include:"));
  elements.push(createBullet("Holistic Health & Metric Tracking:", "Enable users to log daily body weight with duplicate prevention, record multi-site body circumferences with anatomical boundary checks, log meal macronutrients against targets, and view physiological trends via lightweight client-rendered SVG charts."));
  elements.push(createBullet("Offline-Resilient Workout Runner:", "Provide an interactive workout session engine with rest countdown timers, audio alerts, and durable IndexedDB local storage that preserves active workout state with a verifiable recovery rate of at least 99.5% of completed sets across mobile gym signal drops or accidental tab closures."));
  elements.push(createBullet("Dedicated Professional Portal ('Pro Portal'):", "Supply certified coaches and nutritionists with dedicated tooling to manage client rosters, formulate workout splits, configure macronutrient meal plans, and review client adherence data."));
  elements.push(createBullet("Trainee-Coach Lifecycle Management:", "Provide a transparent discovery, request, and consent framework allowing trainees to link with certified professionals while maintaining granular privacy controls."));
  elements.push(createBullet("Community Socialization & Governance:", "Foster peer accountability via a moderated community feed and supply platform administrators with tools to verify professional credentials, inspect audit logs, and enforce community safety standards."));

  elements.push(createHeading2("2.3", "System Stakeholders"));
  elements.push(createParagraph("Locked-In recognizes four primary stakeholder classes with distinct operational interests:"));

  const stakeholderHeaders = ["Stakeholder Class", "Specific Actors", "Operational Interest / Responsibilities"];
  const stakeholderRows = [
    [
      "End Users\n(Direct Beneficiaries)",
      "• General Trainees (Alex, Sara, Omar)\n• Certified Coaches\n• Sports Nutritionists",
      "Trainees log daily weights, meals, and workouts, and interact in the community. Professionals manage their client roster, prescribe customized training regimens, and track client adherence."
    ],
    [
      "System Managers\n(Operational Overseers)",
      "• Platform Administrators (Nina)\n• IT Support & DevOps Staff",
      "Responsible for verifying professional certifications, overseeing role assignments, moderating reported community content, maintaining uptime, and monitoring server health."
    ],
    [
      "System Owners\n(Strategic Authorities)",
      "• Product Owner (PO)\n• Project Academic Evaluators",
      "Own the overall product vision, prioritize features in the product backlog according to business value, and evaluate delivery compliance against course rubrics."
    ],
    [
      "External Stakeholders\n(Compliance)",
      "• Health Data Regulators (GDPR)\n• Ethical Review Standards",
      "Ensure adherence to user data privacy rights, ethical health data handling, and mandatory medical disclaimer enforcement."
    ]
  ];
  elements.push(createStyledTable(stakeholderHeaders, stakeholderRows, [22, 28, 50]));

  elements.push(createHeading2("2.4", "Architecture Baseline: Modular Monolith"));
  elements.push(createParagraph(
    "To ensure high engineering maintainability without operational microservice complexity, Locked-In explicitly adopts a Modular Monolith architecture. The backend is implemented as a single, cohesive Django service structured into encapsulated, domain-driven applications (accounts, coaching, nutrition, workouts, community, messaging, and administration) sharing a unified relational database. The frontend is a single-page application (SPA) built with modern modular React. Communication between the frontend SPA and backend applications is mediated through versioned RESTful APIs."
  ));

  elements.push(createHeading2("2.5", "Definitions, Acronyms, and Abbreviations"));
  const defHeaders = ["Term / Acronym", "Definition & Context in Locked-In"];
  const defRows = [
    ["SRS", "Software Requirements Specification; this official baseline document."],
    ["RBAC", "Role-Based Access Control; security mechanism restricting portal views according to user roles (Trainee, Coach, Nutritionist, Admin)."],
    ["TDD", "Test-Driven Development; writing automated unit tests prior to functional code implementation."],
    ["PBKDF2", "Password-Based Key Derivation Function 2; cryptographic algorithm utilizing HMAC-SHA256 and unique salts for password storage."],
    ["IndexedDB", "Durable client-side transactional database embedded in modern web browsers used for reliable offline workout session caching."],
    ["SVG", "Scalable Vector Graphics; XML-based vector format used for lightweight, client-side dynamic chart rendering without third-party services."],
    ["Pro Portal", "Specialized platform section accessible exclusively to verified Coaches and Nutritionists."],
    ["RPE", "Rating of Perceived Exertion; 1-10 subjective scale quantifying resistance training set intensity."],
    ["TDEE", "Total Daily Energy Expenditure; estimated daily caloric expenditure based on basal metabolic rate and physical activity multiplier."],
    ["RTM", "Requirements Traceability Matrix; mapping connecting user requirements to system requirements, use cases, and verification test cases."]
  ];
  elements.push(createStyledTable(defHeaders, defRows, [20, 80]));

  // ==========================================
  // SECTION 3: SIMILAR SYSTEMS
  // ==========================================
  elements.push(createHeading1("3", "Similar systems", true));

  elements.push(createParagraph(
    "To establish functional baselines, an evaluation of leading commercial systems was conducted. Analyzing competing products highlights unmet user needs and clarifies Locked-In's functional differentiators."
  ));

  const compareHeaders = ["Functional Domain", "MyFitnessPal [1]", "Trainerize [2]", "Strava [3]", "Locked-In (Proposed)"];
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
      "Food database & barcode scan",
      "Basic external sync only",
      "None",
      "Integrated daily food logging, macro tracker & coach meal prescriptions"
    ],
    [
      "Active Workout Execution",
      "Passive logging only",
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

  elements.push(createHeading2("3.1", "Locked-In Differentiators"));
  elements.push(createBullet("1. Unified Trainee-Professional Bridge:", "Trainees can freely utilize the platform as a complete standalone tracker, or seamlessly connect with certified coaches and nutritionists without migrating to an external ecosystem."));
  elements.push(createBullet("2. Dual Professional Certification Support:", "Accommodates fitness trainers who only coach workouts, nutritionists who only formulate diet plans, and dual-certified professionals managing both disciplines in one dashboard."));
  elements.push(createBullet("3. Low-Latency Client Vector Graphics:", "Renders math-accurate SVG coordinate graphs directly in the browser with sub-100 millisecond response times, avoiding external dependencies."));

  elements.push(createHeading2("3.2", "Benchmarking Sources and References"));
  elements.push(createBullet("[1] MyFitnessPal Inc. (2024):", "MyFitnessPal Nutrition Database & Calorie Tracking System. Under Armour / Francisco Partners. Available at: https://www.myfitnesspal.com"));
  elements.push(createBullet("[2] ABC Fitness Solutions (2024):", "Trainerize Personal Training Platform & Client Management Documentation. Available at: https://www.trainerize.com"));
  elements.push(createBullet("[3] Strava Inc. (2024):", "Strava Athletic Telemetry and Social Platform Overview. Available at: https://www.strava.com"));
  elements.push(createBullet("[4] Sommerville, Ian (2016):", "Software Engineering, 10th Edition. Pearson Education. Chapters 3 & 4."));

  // ==========================================
  // SECTION 4: USER REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("4", "User Requirements", true));

  elements.push(createParagraph(
    "User Requirements are high-level statements in natural language describing what services the system is expected to provide to its users and operational constraints. Requirements are formulated using 'shall' for mandatory core services and 'should' for desirable enhancements, accompanied by an explicit engineering rationale."
  ));

  elements.push(createHeading2("4.1", "User Identity, Authentication & Account Security"));
  elements.push(createRequirement(
    "LI-UR-1.1",
    "provide separate registration pathways for General Trainees and Certified Professionals (Coaches, Nutritionists, or Dual-Certified).",
    "Ensures that trainees and professionals are immediately provisioned with their respective role permissions upon account creation.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.2",
    "validate all registration input fields in real time, requiring an email address with valid domain syntax, a minimum password length of 8 characters containing uppercase, lowercase, and numeric characters, and an exact confirmation password match.",
    "Prevents malformed data from reaching backend databases and minimizes user input errors.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.3",
    "cryptographically hash all user passwords utilizing the PBKDF2 algorithm with SHA-256 and a distinct pseudo-random cryptographic salt before persistence.",
    "Protects user credentials from brute-force exposure in the event of database exfiltration.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.4",
    "enforce Role-Based Access Control (RBAC) across all application routes, denying regular trainees and unauthenticated visitors access to the Pro Portal (/professionals/*) and Administrative consoles (/admin/*).",
    "Guarantees security and privacy isolation between regular platform consumers, professional providers, and administrative auditors.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.5",
    "allow authenticated users to modify their personal profile details (display name, email, biography up to 500 characters, activity level) and change passwords with prior current-password verification.",
    "Empowers users to maintain current contact and fitness readiness information.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.6",
    "provide a self-service password reset mechanism via time-limited cryptographic email tokens and enforce an automated account lockout for 15 minutes following 5 consecutive failed login attempts.",
    "Mitigates automated brute-force credential stuffing while providing legitimate users with account recovery.",
    true
  ));

  elements.push(createHeading2("4.2", "Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createRequirement(
    "LI-UR-2.1",
    "allow authenticated users to log their daily body weight with physiological boundary validation between 30.0 kg and 350.0 kg (66 lb to 770 lb), ensuring that logging an entry on a date with an existing record updates and overwrites the prior record rather than creating duplicates.",
    "Prevents mathematical skew in trend graphs while permitting legitimate corrections.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.2",
    "automatically convert weight entries between metric (kilograms) and imperial (pounds) units based on active user preferences without corrupting underlying canonical base-unit storage.",
    "Accommodates international user demographics with differing regional measurement standards.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.3",
    "record dated body circumference measurements with anatomically realistic per-site validation boundaries: Neck (25-60 cm), Chest (60-180 cm), Waist (50-200 cm), Hips (60-200 cm), Biceps (20-65 cm), Thighs (35-100 cm), and Calves (25-65 cm).",
    "Prevents erroneous data entry while providing lifters with comprehensive body composition tracking.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.4",
    "generate dynamic SVG line charts for weight and circumference trends, featuring a calibrated vertical axis zoomed to the user's data range, explicit date markers, and selectable 30-day, 90-day, and all-time filter horizons.",
    "Delivers rapid, visually clear progress visualization without relying on external third-party chart dependencies.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.5",
    "enable users to formulate quantified fitness goals (e.g. Target Body Weight, Weekly Workout Frequency) and visually display percentage completion progress bars.",
    "Enhances user adherence and motivation through tangible goal tracking.",
    true
  ));

  elements.push(createHeading2("4.3", "Daily Food Logging & Macronutrient Tracking"));
  elements.push(createRequirement(
    "LI-UR-3.1",
    "allow trainees to log consumed daily food items categorized by meal periods (Breakfast, Lunch, Dinner, Snacks), specifying food item name, serving size, calories (kcal), and macronutrient quantities (Protein, Carbohydrates, and Dietary Fat in grams).",
    "Enables trainees to actively record nutritional intake to complement training regimens.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-3.2",
    "display a real-time daily nutrition dashboard summarizing total consumed calories and macronutrient splits against prescribed daily targets with color-coded progress bars.",
    "Provides immediate visual feedback regarding dietary adherence.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-3.3",
    "allow users to edit, correct, or delete previously logged food entries, maintaining an auditable chronological food diary accessible across date ranges.",
    "Permits users to rectify logging errors and review past nutritional patterns.",
    true
  ));

  elements.push(createHeading2("4.4", "Exercise Catalog & Interactive Workout Session Engine"));
  elements.push(createRequirement(
    "LI-UR-4.1",
    "provide a searchable exercise catalog filterable by primary muscle group (Chest, Back, Legs, Shoulders, Arms, Core), required equipment (Barbell, Dumbbell, Cable, Bodyweight), and difficulty level.",
    "Allows users to rapidly construct workout routines tailored to available equipment.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.2",
    "allow solo trainees to build, name, and save personalized workout routines composed of selected exercises, target sets, rep ranges, and intended rest intervals.",
    "Supports self-guided trainees who do not employ a personal coach.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.3",
    "provide an active workout session runner that tracks completed sets, target repetitions, actual repetitions, resistance weight, and allows recording an optional Rating of Perceived Exertion (RPE on a 1-10 scale).",
    "Replaces manual gym notebooks with an interactive digital workout logger.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.4",
    "execute an automated countdown rest timer upon completion of each workout set, emitting an audible alert chime and high-contrast visual display when the rest window elapses.",
    "Ensures lifters maintain physiologically optimal rest intervals between heavy resistance sets.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.5",
    "support full offline workout execution, durably caching active workout drafts, set logs, and rest timers in client IndexedDB storage, and automatically synchronizing records with backend services once network connectivity is re-established, maintaining a verifiable recovery rate of at least 99.5% of locally recorded set entries across unexpected tab closures.",
    "Prevents data loss during mobile gym signal drops or transient browser interruptions.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.6",
    "record completed workout sessions into the user's permanent training history, calculating total tonnage lifted and identifying personal record (PR) milestones.",
    "Supports the physiological principle of progressive overload by quantifying cumulative workout volume.",
    true
  ));

  elements.push(createHeading2("4.5", "Professional Coaching & Nutritionist Portal ('Pro Portal')"));
  elements.push(createRequirement(
    "LI-UR-5.1",
    "require professional applicants to submit verifiable credentials, accredited certification IDs, and specialized service classifications (Coach, Nutritionist, or Dual).",
    "Guarantees that only legitimate, certified practitioners are authorized to prescribe training and nutrition programs to trainees.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.2",
    "provide a coach-client linking lifecycle allowing trainees to browse certified professional profiles, submit coaching requests, and establish an active coaching relationship upon professional acceptance, with either party retaining the right to terminate the relationship.",
    "Provides a formal, transparent protocol for client acquisition and engagement.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.3",
    "enable coaches to construct multi-day workout split templates and directly assign them to designated client profiles.",
    "Streamlines the dissemination of customized training programming.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.4",
    "enable nutritionists to calculate total daily energy expenditure (TDEE), configure target caloric thresholds, and assign specific macronutrient ratios to client profiles using a validated grams-per-kilogram and percentage model, requiring that target calories exceed the sum of protein and fat calories to ensure positive carbohydrate quantities (>= 50 g minimum).",
    "Ensures precision dietary guidance tailored to each client's metabolic profile while mathematically preventing negative carbohydrate allocations.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.5",
    "restrict professional access to trainee weight and measurement charts based on explicit trainee opt-in consent, displaying anonymized compliance indicators if consent is withheld.",
    "Upholds trainee privacy ethics and regulatory standards.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.6",
    "generate client adherence alerts for coaches when an assigned trainee fails to log scheduled workouts or dietary entries for three consecutive days.",
    "Permits proactive coach intervention to restore client engagement.",
    false
  ));

  elements.push(createHeading2("4.6", "Community Hub, Social Collaboration & AI Assistant"));
  elements.push(createRequirement(
    "LI-UR-6.1",
    "provide an interactive community feed where authenticated users can publish text posts, share completed workout summaries, and attach images.",
    "Builds an encouraging social ecosystem that boosts long-term platform retention.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-6.2",
    "allow community members to interact with posts via likes, threaded comments, and categorized topic tags (#Hypertrophy, #FatLoss, #MealPrep), with an explicit abuse reporting mechanism.",
    "Facilitates peer discovery while maintaining platform safety.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-6.3",
    "provide a floating conversational assistant widget accessible from all authenticated pages to answer exercise form, macronutrient, and navigation queries, accompanied by a prominent medical disclaimer.",
    "Offers instantaneous assistance without replacing licensed clinical advice.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-6.4",
    "provide in-app notifications alerting users to routine assignments, coaching request decisions, missed workout reminders, and community replies.",
    "Maintains continuous communication across the platform ecosystem.",
    true
  ));

  elements.push(createHeading2("4.7", "Administrative Governance & Content Moderation"));
  elements.push(createRequirement(
    "LI-UR-7.1",
    "provide administrators with a consolidated user management dashboard to search, inspect, suspend, or reactivate user accounts.",
    "Empowers staff to enforce terms of service and protect the community from malicious actors.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-7.2",
    "provide an administrative approval queue for reviewing professional licensing submissions, allowing admins to approve, request further documents, or reject applicant credentials.",
    "Ensures that only vetted professionals are granted access to prescribe regimens on the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-7.3",
    "maintain an immutable, append-only security audit log recording administrative actions, account suspensions, and role escalations.",
    "Provides traceability and accountability for regulatory oversight.",
    true
  ));

  // ==========================================
  // SECTION 5: SYSTEM REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("5", "System Requirements", true));

  elements.push(createParagraph(
    "System Requirements provide a detailed technical specification of software functions, operational constraints, and computational models. This section formalizes core platform functions using standard structured specification techniques: Form-Based Specifications, Tabular Decision Specifications, User Scenarios, Key Use Cases, and a Requirements Traceability Matrix."
  ));

  // 5.1 Form-based Structured Specifications
  elements.push(createHeading2("5.1", "Structured Form-Based Specifications"));

  elements.push(createHeading3("5.1.1", "Structured Specification: Log Daily Body Weight & Compute Trend Analytics"));
  const spec1 = {
    "Function": "LockedIn/Tracking/5.1.1: Log Daily Body Weight & Compute Trend Analytics",
    "Description": "Records a daily body weight measurement for an authenticated trainee, updates user metrics, computes rolling 7-day average, and recalculates SVG chart vector coordinates.",
    "Inputs": "Target user identifier (UID), date of measurement (ISO 8601), weight value (positive float), unit flag (kg or lb), optional textual note (max 200 chars).",
    "Source": "Client Dashboard input form submitted by authenticated trainee.",
    "Outputs": "Updated weight history array, 7-day moving average float, percentage change from initial baseline, SVG path definition coordinates.",
    "Destination": "Client IndexedDB storage, synchronized asynchronously to backend relational database, and Profile SVG chart DOM node.",
    "Action": "1. Verify user authentication session.\n2. Convert entered weight to canonical kilograms if input unit is lb (kg = lb * 0.45359237).\n3. Validate that weight is within limits (30.0 kg to 350.0 kg / 66.0 lb to 770.0 lb).\n4. Check if an entry already exists for the specified date. If exists, prompt user to overwrite (replacing existing record) or cancel.\n5. Commit record to local IndexedDB and dispatch background API sync.\n6. Re-index chronological dataset and recalculate 7-day rolling average.\n7. Recompute SVG coordinate scale and polyline path.\n8. Emit success confirmation to user interface.",
    "Requires": "Authenticated trainee profile; active browser DOM; IndexedDB support.",
    "Pre-condition": "User must be authenticated. Form input must contain valid numeric date and weight within limits.",
    "Post-condition": "Weight record stored; SVG chart re-rendered reflecting new entry without full page refresh.",
    "Side effects": "Recalculates milestone goal completion percentage bar if target weight goal is active."
  };
  elements.push(createFormBasedSpec(spec1));

  elements.push(createSpacer(10));

  elements.push(createHeading3("5.1.2", "Structured Specification: Prescribe Customized Nutrition Plan"));
  const spec2 = {
    "Function": "LockedIn/ProPortal/5.1.2: Prescribe Customized Nutrition Plan",
    "Description": "Allows a verified sports nutritionist to calculate a trainee's target caloric intake, define macronutrient splits, and publish an active dietary plan to the trainee's dashboard.",
    "Inputs": "Professional ID (PID), Trainee ID (TID), target caloric ceiling (integer kcal), protein multiplier (float g/kg bodyweight), fat percentage (integer % of calories), hydration target (liters), diet notes (text).",
    "Source": "Pro Portal Nutrition Plan Builder form submitted by verified Nutritionist.",
    "Outputs": "Prescribed Nutrition Plan record, daily macro gram targets (Protein, Carbs, Fat in grams), timestamped assignment notification.",
    "Destination": "Trainee Dashboard Nutrition Widget and Client Profile records.",
    "Action": "1. Verify that PID possesses the verified 'Nutritionist' or 'Both' role.\n2. Verify that TID exists in the professional's active assigned client roster.\n3. Validate target caloric ceiling >= SafetyFloor (1200 kcal female / 1500 kcal male).\n4. Calculate absolute macro grams:\n   - Protein (g) = Trainee Weight (kg) * protein multiplier\n   - Protein (kcal) = Protein (g) * 4\n   - Fat (kcal) = Target Calories * (fat percentage / 100)\n   - Fat (g) = Fat (kcal) / 9\n   - Carb (kcal) = Target Calories - (Protein kcal + Fat kcal)\n   - Validate that Carb (kcal) >= 200 kcal (50 g minimum carbohydrate floor). If Carb (kcal) < 200, reject submission with error: 'Target calories insufficient for specified protein and fat targets. Increase caloric ceiling or reduce protein/fat allocation.'\n   - Carb (g) = Carb (kcal) / 4\n5. Archive existing active nutrition plan to historical records.\n6. Set new plan state to 'ACTIVE' and dispatch notification to client dashboard.",
    "Requires": "Active professional-client coaching relationship; verified nutritionist credentials.",
    "Pre-condition": "Client must be onboarded and active. Fat percentage between 20% and 35%. Target calories must be sufficient to yield >= 50 g carbohydrates.",
    "Post-condition": "New dietary targets rendered on client dashboard; previous plan archived.",
    "Side effects": "Updates automated nutrient progress bars on Trainee's daily tracking page."
  };
  elements.push(createFormBasedSpec(spec2));

  // 5.2 Tabular Specifications
  elements.push(createHeading2("5.2", "Tabular Decision Specifications"));
  elements.push(createParagraph(
    "Tabular decision specifications define algorithmic logic across mutually exclusive and collectively exhaustive (MECE) conditions using a consistent computational model."
  ));

  elements.push(createHeading3("5.2.1", "Tabular Computation: Daily Caloric Target & Macronutrient Split Determination"));
  elements.push(createParagraph(
    "The table below formalizes the baseline nutrition calculation logic executed by the AI Assistant and Pro Portal based on trainee goals and Mifflin-St Jeor activity multipliers. The calorie safety floor (minimum 1,200 kcal female / 1,500 kcal male) and positive carbohydrate requirement (minimum 50 g / 200 kcal) apply universally across all conditions:"
  ));

  const macroHeaders = ["Trainee Goal", "Physical Activity Level (PAL Multiplier)", "Caloric Intake Computation (TDEE Offset)", "Macronutrient Allocation Rule"];
  const macroRows = [
    [
      "Fat Loss / Cut",
      "Sedentary (PAL <= 1.2)\nLightly Active (1.2 < PAL <= 1.375)",
      "Target = Max(TDEE - 500 kcal, SafetyFloor)\n[SafetyFloor: 1200 kcal female / 1500 kcal male]",
      "Protein: 2.0 g/kg bodyweight\nDietary Fat: 25% of target calories\nCarbohydrates: Remainder (validated >= 50 g)"
    ],
    [
      "Fat Loss / Cut",
      "Moderately Active (1.375 < PAL <= 1.55)\nVery Active (1.55 < PAL <= 1.725)\nExtremely Active (PAL > 1.725)",
      "Target = Max(TDEE - 400 kcal, SafetyFloor)\n[SafetyFloor: 1200 kcal female / 1500 kcal male]",
      "Protein: 2.0 g/kg bodyweight\nDietary Fat: 25% of target calories\nCarbohydrates: Remainder (validated >= 50 g)"
    ],
    [
      "Maintenance / Recomp",
      "Any Activity Level (PAL > 1.0)",
      "Target = TDEE ± 0 kcal\n(Energy Balance)",
      "Protein: 1.6 g/kg bodyweight\nDietary Fat: 25% of target calories\nCarbohydrates: Remainder (validated >= 50 g)"
    ],
    [
      "Hypertrophy / Muscle Gain",
      "Moderately Active to Extremely Active\n(PAL > 1.375)",
      "Target = TDEE + 300 kcal\n(Lean hypercaloric surplus)",
      "Protein: 2.0 g/kg bodyweight\nDietary Fat: 20% of target calories\nCarbohydrates: Remainder (validated >= 50 g)"
    ],
    [
      "Endurance Performance",
      "Very Active to Extremely Active\n(PAL > 1.55)",
      "Target = TDEE ± 0 kcal\n(High-flux energy balance)",
      "Protein: 1.4 g/kg bodyweight\nDietary Fat: 20% of target calories\nCarbohydrates: Remainder (60%+ for glycogen replenishment)"
    ]
  ];
  elements.push(createStyledTable(macroHeaders, macroRows, [18, 26, 26, 30]));

  elements.push(createSpacer(10));

  elements.push(createHeading3("5.2.2", "Tabular Computation: Progressive Overload & Load Progression Logic"));
  elements.push(createParagraph(
    "The workout engine evaluates completed exercise sets to formulate load recommendations for subsequent sessions based on Rep Completion Rate and Perceived Exertion (RPE):"
  ));
  elements.push(createParagraph(
    "Rep Completion Rate = (Total Reps Completed / Total Reps Scheduled) * 100%."
  ));

  const overloadHeaders = ["Rep Completion Rate", "Set Perceived Exertion (RPE)", "Automated Load Recommendation", "Engine UI Notification"];
  const overloadRows = [
    [
      "Completion Rate >= 100%\n(All target reps achieved)",
      "RPE <= 8.0\n(2+ reps in reserve)",
      "Increase resistance load by +2.5 kg (+5 lb) for upper-body; +5.0 kg (+10 lb) for lower-body.",
      "Green badge: 'Target achieved with reserve. Load increased for next session.'"
    ],
    [
      "Completion Rate >= 100%\n(All target reps achieved)",
      "RPE > 8.0\n(Near maximal exertion)",
      "Maintain current resistance load. Focus on technical consolidation and repetition quality.",
      "Blue badge: 'Target achieved at high intensity. Maintain current weight next session.'"
    ],
    [
      "80.0% <= Completion Rate < 100.0%\n(Minor volume shortfall)",
      "Any recorded RPE (1.0 to 10.0)",
      "Maintain current resistance load. Re-attempt target volume prior to advancing load.",
      "Amber badge: 'Volume near target. Hold load steady to master reps.'"
    ],
    [
      "Completion Rate < 80.0%\n(Substantial volume failure)",
      "Any recorded RPE (1.0 to 10.0)",
      "Deload recommendation: reduce resistance load by -10.0% to restore technical form.",
      "Purple badge: 'Deload recommended. Load adjusted down by 10% for recovery.'"
    ]
  ];
  elements.push(createStyledTable(overloadHeaders, overloadRows, [24, 20, 28, 28]));

  // 5.3 Operational Scenarios
  elements.push(createHeading2("5.3", "Operational Scenario: Active Workout Session"));
  const scenario1 = {
    "INITIAL ASSUMPTION": "Trainee 'Alex' is authenticated on a mobile device at `/exercises/session?id=push-day` inside a gym. Audio is unmuted and IndexedDB storage is available.",
    "NORMAL FLOW OF EVENTS": "1. Alex taps 'Start Workout Session'. The master workout timer initializes and loads Exercise 1: 'Barbell Incline Bench Press (Target: 4 sets x 10 reps @ 75 kg)'.\n2. Alex performs Set 1, completes 10 reps, enters RPE 8, and taps the checkmark button next to Set 1.\n3. The system records Set 1 (750 kg volume) into local IndexedDB and starts a 90-second countdown rest timer in large high-contrast numerals.\n4. When the countdown reaches 00:00, the system emits an audible Web Audio chime and activates the Set 2 input card.\n5. Alex completes the remaining sets across all 4 scheduled exercises (Incline Bench: 4x10 @ 75kg = 3,000 kg; DB Shoulder Press: 4x10 @ 40kg total = 1,600 kg; Cable Flyes: 3x12 @ 30kg = 1,080 kg; Tricep Pushdowns: 3x12 @ 25kg = 900 kg).\n6. Alex taps 'Finish Workout'. The system calculates exact cumulative volume (6,580 kg) and duration (48 min).\n7. Alex taps 'Save Workout'. The session commits to IndexedDB, dispatches to the server, and redirects to the Profile Overview dashboard.",
    "WHAT CAN GO WRONG": "• Network disconnection: The session continues seamlessly in offline mode using client IndexedDB; a badge indicates 'Offline Mode - Session Cached Locally'.\n• Accidental tab closure: Upon reopening the session URL, the system detects active cached draft in IndexedDB and prompts: 'Active workout in progress detected (Elapsed: 22:15). Resume session?' Alex taps Resume, successfully restoring completed set logs and elapsed time with at least 99.5% data fidelity.\n• Invalid input: Entering a negative load value (-75 kg) triggers an immediate inline rejection warning.",
    "OTHER CONCURRENT ACTIVITIES": "Background auto-save persists active workout state to IndexedDB every 15 seconds; rest timer chime plays through standard Web Audio API without muting device playback.",
    "SYSTEM STATE ON COMPLETION": "The workout session is committed to persistent workout history. The user's weekly workout frequency counter increments by 1. Alex is redirected to the Profile Overview dashboard showing updated statistics."
  };
  elements.push(createFormBasedSpec(scenario1));

  // 5.4 Key Use Cases
  elements.push(createHeading2("5.4", "Key Use Cases"));
  const ucHeaders = ["Use Case ID", "Use Case Name", "Primary Actor", "Pre-conditions", "Main Success Scenario", "Post-conditions"];
  const ucRows = [
    [
      "UC-01",
      "Authenticate & Initialize Session",
      "Trainee / Pro / Admin",
      "User holds registered credentials.",
      "User inputs email and password; system validates credentials; role-based gate renders corresponding dashboard.",
      "Session initialized; role permissions active."
    ],
    [
      "UC-02",
      "Log Daily Weight & Circumference",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee inputs weight and measurements; system validates boundaries and single entry per date; updates dataset; re-renders SVG trend lines.",
      "Measurement persisted; SVG chart reflects updated trend."
    ],
    [
      "UC-03",
      "Log Daily Food Items",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee selects meal period; inputs food name, calories, and macros; system tallies daily totals and updates target comparison meters.",
      "Food item persisted; remaining caloric budget recalculated."
    ],
    [
      "UC-04",
      "Execute Active Workout Session",
      "Trainee",
      "Exercise routine selected.",
      "Trainee launches session; logs sets, reps, and RPE; rest timer alerts lifter; completion summary saved to IndexedDB and synchronized.",
      "Workout logged to history; volume tonnage recorded."
    ],
    [
      "UC-05",
      "Formulate & Assign Nutrition Plan",
      "Sports Nutritionist",
      "Nutritionist verified; client assigned.",
      "Nutritionist accesses client profile; calculates caloric target; validates positive carb allocation; clicks assign.",
      "Plan active on client dashboard; client notified."
    ],
    [
      "UC-06",
      "Request Coaching Relationship",
      "Trainee",
      "Trainee authenticated; coach listed.",
      "Trainee browses coach profile; clicks 'Request Coaching'; coach receives notification; coach accepts; relationship created.",
      "Client added to coach roster; shared access initialized."
    ],
    [
      "UC-07",
      "Moderate Community Content & Reports",
      "Platform Administrator",
      "Admin is authenticated.",
      "Admin opens `/admin/reports`; inspects flagged post/user; selects action (Dismiss / Delete Post / Suspend Account).",
      "Flagged post removed; security audit log entry recorded."
    ],
    [
      "UC-08",
      "Interact in Community & Query AI Assistant",
      "Trainee / Member",
      "User is authenticated.",
      "User posts a workout completion update to feed, likes peer posts, or queries the AI assistant for form cues with medical disclaimer.",
      "Post published to feed; assistant response rendered."
    ]
  ];
  elements.push(createStyledTable(ucHeaders, ucRows, [10, 18, 14, 16, 26, 16]));

  // 5.5 Requirements Traceability Matrix
  elements.push(createHeading2("5.5", "Requirements Traceability Matrix (RTM)"));
  elements.push(createParagraph("The RTM establishes verifiable traceability connecting User Requirements to System Specifications, Use Cases, and Verification Test Suites:"));

  const rtmHeaders = ["User Requirement", "System Specification", "Primary Use Case", "Verification Test Suite"];
  const rtmRows = [
    ["LI-UR-1.1 to 1.6 (Registration, Auth & Security)", "Auth & Session Controller / RBAC Gate", "UC-01 (Authenticate)", "TC-AUTH-01 (PBKDF2 Hash, Lockout & Token Expiry)"],
    ["LI-UR-2.1 to 2.5 (Weight & Body Measurements)", "Form Spec 5.1.1 (Weight & Trends)", "UC-02 (Log Metrics)", "TC-METRIC-01 (Boundary Validation & Overwrite Logic)"],
    ["LI-UR-3.1 to 3.3 (Daily Food Logging)", "Nutrition Dashboard / Macro Calculator", "UC-03 (Log Food)", "TC-NUTRI-01 (Macro Summation & Target Comparison)"],
    ["LI-UR-4.1 to 4.6 (Workout Execution & Offline Engine)", "Scenario 5.3 / Overload Table 5.2.2", "UC-04 (Execute Workout)", "TC-WORKOUT-01 (IndexedDB Cache & Rest Timer Audio)"],
    ["LI-UR-5.1 to 5.6 (Pro Portal & Client Linking)", "Form Spec 5.1.2 (Nutrition Plan) / Table 5.2.1", "UC-05 (Assign Plan) & UC-06 (Request Coach)", "TC-PRO-01 (Credential Check & Client Consent Gating)"],
    ["LI-UR-6.1 to 6.4 (Community, AI Assistant & Alerts)", "Community Feed & Assistant Controller", "UC-08 (Community & AI)", "TC-COMM-01 (Feed Engagement & Medical Disclaimer)"],
    ["LI-UR-7.1 to 7.3 (Admin Moderation & Audit Logs)", "Audit Logging Service", "UC-07 (Moderate Reports)", "TC-ADMIN-01 (Report Resolution & Append-Only Log)"]
  ];
  elements.push(createStyledTable(rtmHeaders, rtmRows, [24, 26, 22, 28]));

  // ==========================================
  // SECTION 6: NON-FUNCTIONAL REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("6", "Non-functional Requirements", true));

  elements.push(createParagraph(
    "Non-functional requirements specify operational constraints, performance properties, and regulatory boundaries governing Locked-In. These criteria define quality attributes that apply across the entire architecture."
  ));

  elements.push(createHeading2("6.1", "Product Requirements"));

  elements.push(createHeading3("6.1.1", "Speed and Performance Requirements"));
  elements.push(createRequirement(
    "LI-NFR-1.1",
    "render initial application page shells and achieve Time to Interactive (TTI) within 2.0 seconds on standard broadband connections (>= 5 Mbps).",
    "Fast page load times minimize user bounce rate and maintain engagement.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-1.2",
    "respond to standard REST API queries (weight logs, food diary updates, exercise filtering) within a 95th percentile latency of 500 milliseconds under normal usage.",
    "Ensures smooth responsiveness during interactive gym session tracking.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-1.3",
    "render and update dynamic SVG weight and measurement charts within 100 milliseconds upon filtering horizon toggles (30d, 90d, All-time).",
    "Guarantees seamless, flicker-free client interaction.",
    true
  ));

  elements.push(createHeading3("6.1.2", "Space and Storage Requirements"));
  elements.push(createRequirement(
    "LI-NFR-2.1",
    "restrict client-side IndexedDB cache usage to less than 15.0 Megabytes per browser profile.",
    "Guarantees fluid performance on low-memory mobile devices without exhausting tab storage.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-2.2",
    "restrict user profile avatar uploads to a maximum file size of 2.0 Megabytes, automatically downscaling images exceeding 800x800 resolution.",
    "Preserves cloud storage bandwidth and accelerates image delivery across mobile networks.",
    true
  ));

  elements.push(createHeading3("6.1.3", "Usability and Human Factors"));
  elements.push(createRequirement(
    "LI-NFR-3.1",
    "enable a novice trainee without prior orientation to complete registration, navigate to the workout tracker, and successfully log their first workout set within 3.0 minutes of initial platform access.",
    "Verifiable usability metric directly testable during user acceptance testing.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-3.2",
    "maintain an operational user error rate of fewer than 1.0 user error per hour of active session use among trained users, where a user error is formally defined as an unassisted action resulting in a client-side form validation rejection or navigation to an unintended view followed by an immediate reversal within 5 seconds.",
    "Ensures UI controls and validation prompts prevent user confusion.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-3.3",
    "comply with Web Content Accessibility Guidelines (WCAG 2.1 Level AA), providing a minimum color contrast ratio of 4.5:1 for standard text and full keyboard navigability for dashboard tabs.",
    "Guarantees accessibility for visually impaired individuals and assistive technology users.",
    true
  ));

  elements.push(createHeading3("6.1.4", "Reliability, Availability & Recovery"));
  elements.push(createRequirement(
    "LI-NFR-4.1",
    "maintain a system availability of at least 99.0% uptime during operational academic testing and evaluation periods, excluding scheduled maintenance.",
    "Ensures dependable platform availability for evaluators and active test cohorts.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-4.2",
    "preserve at least 99.5% of locally completed workout set entries across unexpected browser tab closures or connectivity interruptions through durable IndexedDB state caching, verified through simulated process-termination crash tests.",
    "Protects user effort and data integrity against transient browser crashes.",
    true
  ));

  elements.push(createHeading3("6.1.5", "Portability and Cross-Platform Compatibility"));
  elements.push(createRequirement(
    "LI-NFR-5.1",
    "maintain consistent functionality and acceptable visual presentation across supported major web browsers, including Google Chrome (v100+), Mozilla Firefox (v100+), Apple Safari (v15+), and Microsoft Edge (v100+).",
    "Ensures broad cross-platform reach without proprietary platform lock-in.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-5.2",
    "fully adapt layout presentation across viewport resolutions ranging from 375x667 pixels (mobile smartphones) to 3840x2160 pixels (4K desktop monitors) utilizing responsive fluid grid structures.",
    "Guarantees seamless user experience across mobile phones in the gym and desktop computers at home.",
    true
  ));

  elements.push(createHeading2("6.2", "Organisational & Implementation Constraints"));
  elements.push(createParagraph(
    "Organisational requirements arise from engineering development policies and imposed technology stack constraints:"
  ));
  elements.push(createRequirement(
    "LI-NFR-6.1",
    "operate under an Extreme Programming (XP) and Scrum development methodology, executing in two-week timeboxed sprints with prioritized product backlog grooming, daily scrums, and sprint reviews.",
    "Ensures rapid delivery of tangible, potentially shippable product increments.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "LI-NFR-6.2",
    "mandate Test-Driven Development (TDD) for all mathematical calculations (caloric targets, TDEE, weight unit conversions, and progressive overload metrics), requiring automated unit tests to pass before merging code.",
    "Prevents calculation defects from entering releases.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "LI-NFR-6.3",
    "be constructed with the frontend presentation layer implemented in modern modular React (JSX) utilizing Vite build tooling, modular CSS, and Bootstrap theme integration, strictly prohibiting unsafe innerHTML injection.",
    "Enforces component modularity, rapid hot-module replacement, and design system consistency.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-6.4",
    "be constructed with backend services implemented in Python utilizing the Django REST Framework, structured as a modular monolith organized into isolated domain applications.",
    "Maintains clear separation of concerns and facilitates independent module maintenance.",
    true
  ));

  elements.push(createHeading2("6.3", "External Requirements"));
  elements.push(createRequirement(
    "LI-NFR-7.1",
    "enforce data encryption in transit via TLS 1.3 for all HTTP communications between the client and application server, and apply AES-256 encryption at rest for sensitive health records stored in the database.",
    "Protects private user physiological data against unauthorized eavesdropping and interception.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-7.2",
    "comply with general data protection regulations (GDPR), providing users with automated self-service capabilities to export all personal training/nutrition records and delete their account.",
    "Satisfies statutory right-to-data-portability and right-to-be-forgotten legal mandates.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-7.3",
    "prominently display an explicit, unskippable health disclaimer during user onboarding stating that Locked-In exercise routines and nutritional advice constitute fitness guidance and do not represent clinical medical treatment or medical diagnosis.",
    "Protects platform owners from legal liability and prevents users from treating fitness advice as medical prescriptions.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-7.4",
    "require explicit user opt-in consent before sharing personal body weight or measurement trends with an assigned professional coach or nutritionist.",
    "Upholds patient and trainee privacy ethics regarding personal bodily data.",
    true
  ));

  elements.push(createHeading2("6.4", "Metrics for Specifying Non-functional Requirements"));
  const metricHeaders = ["Property", "Measure", "Locked-In Target Requirement", "Verification Method"];
  const metricRows = [
    [
      "Speed",
      "User/event response time",
      "API response time < 500 ms (95th percentile)",
      "Automated load testing simulating 50 concurrent active users."
    ],
    [
      "Speed",
      "Screen refresh time",
      "SVG trend chart re-render < 100 ms upon filter toggle",
      "Chrome DevTools Performance profiler measuring DOM paint latency."
    ],
    [
      "Size",
      "Memory footprint",
      "Client IndexedDB and cache memory < 15.0 MB",
      "Memory profiling via browser memory heap snapshots."
    ],
    [
      "Ease of use",
      "Training time",
      "Novice completes initial workout log in < 3.0 minutes",
      "Usability laboratory testing with 5 untrained test participants."
    ],
    [
      "Ease of use",
      "Number of errors",
      "Operational user error rate < 1.0 error per hour of use",
      "User session error telemetry logging."
    ],
    [
      "Reliability",
      "Availability",
      "System uptime >= 99.0% during testing/demo periods",
      "Uptime ping monitoring via automated probe."
    ],
    [
      "Robustness",
      "Data preservation",
      ">= 99.5% active workout preservation across browser crashes",
      "Simulated browser process kill during active workout session."
    ],
    [
      "Portability",
      "Standards compliance",
      "100% standard web technologies (HTML5, CSS3, ES6+)",
      "Static code analysis verifying zero proprietary extensions."
    ],
    [
      "Portability",
      "Target systems",
      "Supported on Chrome, Edge, Firefox, Safari (Mobile & Desktop)",
      "Cross-browser automated test matrix via Playwright."
    ]
  ];
  elements.push(createStyledTable(metricHeaders, metricRows, [16, 24, 32, 28]));

  elements.push(createSpacer(16));

  elements.push(createCallout(
    "Document Sign-off and Requirements Validation",
    "This Software Requirements Specification has been compiled in accordance with the verification criteria of Validity, Consistency, Completeness, Realism, and Verifiability. It stands as the authoritative system definition for Locked-In Version 1.0."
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
            size: 20,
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
                spacing: { before: 80, after: 0 },
                children: [
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT,
                    size: 19,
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
  const outputPath = path.join(__dirname, "Software_Requirements_Specification_LockedIn.docx");
  fs.writeFileSync(outputPath, buffer);
  
  // Also write to legacy file path if unlocked
  try {
    fs.writeFileSync(path.join(__dirname, "Software_Requirements_Specification_FitHub.docx"), buffer);
  } catch (e) {}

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
