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
    { num: "4", title: "User Requirements", page: "8" },
    { num: "5", title: "System Requirements", page: "11" },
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
    "This document establishes the official Software Requirements Specification (SRS) for Locked-In, a web-based fitness tracking, professional coaching directory, and community health platform delivered as a frontend demonstration application. Following software engineering standards (Sommerville, Chapter 4), this specification provides an unambiguous description of implemented system services, operational behavior, and constraints as realized in the current Version 1.0 deliverable."
  ));

  elements.push(createHeading2("1.1", "Purpose and Scope"));
  elements.push(createParagraph(
    "The primary objective of this SRS is to define WHAT services the system delivers to stakeholders, documenting the implemented features of the Locked-In frontend demonstration. The application is built as a client-side single-page application (SPA) using React with Vite, Bootstrap for styling, and browser sessionStorage for data persistence. All functionality operates entirely within the browser without a live backend server or database. This specification serves as the formal baseline for evaluation, testing, and acceptance review."
  ));

  elements.push(createHeading2("1.2", "Document Revision History"));
  const revHeaders = ["Version", "Date", "Author(s)", "Description of Changes"];
  const revRows = [
    ["1.0-draft", "October 15, 2024", "Development Team", "Initial requirements elicitation and natural language draft."],
    ["1.0-final", "October 27, 2024", "Engineering Team", "Formal release: aligned SRS with implemented frontend demo, validated against codebase."]
  ];
  elements.push(createStyledTable(revHeaders, revRows, [14, 18, 22, 46]));

  elements.push(createHeading2("1.3", "Intended Readership"));
  elements.push(createParagraph("In accordance with software engineering practice, distinct stakeholder groups consult this document for specific operational purposes:"));
  elements.push(createBullet("System End-Users & Trainees:", "Verify that daily tracking workflows, food logging, and interactive workout tools fulfill everyday fitness needs."));
  elements.push(createBullet("Coaches & Nutritionists (Professionals):", "Confirm that the Professional Dashboard accommodates service plan management, application review, and client overview."));
  elements.push(createBullet("Product Owners & Project Managers:", "Steer release milestones, prioritize backlog items according to business value, and validate project scope."));
  elements.push(createBullet("Developers & Architects:", "Use user and system requirements, structured form-based specifications, and decision tables to maintain and extend the React component architecture."));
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
    "Physical fitness and health management frequently suffer from fragmented tools: users are forced to juggle disparate applications for workout timing, meal logging, social accountability, and professional discovery. Locked-In provides a unified, web-based fitness ecosystem connecting everyday trainees with certified fitness professionals (personal trainers, strength coaches, and sports nutritionists), supported by a community feed and an AI Assistant widget."
  ));

  elements.push(createHeading2("2.2", "System Objectives"));
  elements.push(createParagraph("The core strategic objectives of the Locked-In platform include:"));
  elements.push(createBullet("Holistic Health & Metric Tracking:", "Enable users to log daily body weight with duplicate prevention, record body measurements (height, waist, chest, hips), set quantified fitness goals with progress bars, log daily food intake with macronutrient tracking, and view physiological trends via lightweight client-rendered SVG charts."));
  elements.push(createBullet("Interactive Workout Runner:", "Provide an interactive workout session engine with rest countdown timers, set/rep/weight logging, volume calculation, and personal record (PR) detection, with session data persisted in browser tab storage."));
  elements.push(createBullet("Dedicated Professional Dashboard:", "Supply certified coaches and nutritionists with a dashboard to manage service plans, review client applications, view client overviews, and manage their professional profile."));
  elements.push(createBullet("Professional Discovery:", "Provide searchable coach and nutritionist directory pages allowing trainees to browse certified professional profiles filtered by specialty."));
  elements.push(createBullet("Community Socialization:", "Foster peer accountability via a moderated community feed with category-based post organization, likes, comments, and an abuse reporting mechanism."));

  elements.push(createHeading2("2.3", "System Stakeholders"));
  elements.push(createParagraph("Locked-In recognizes four primary stakeholder classes with distinct operational interests:"));

  const stakeholderHeaders = ["Stakeholder Class", "Specific Actors", "Operational Interest / Responsibilities"];
  const stakeholderRows = [
    [
      "End Users\n(Direct Beneficiaries)",
      "• General Trainees (Alex, Sara, Omar)\n• Certified Coaches\n• Sports Nutritionists",
      "Trainees log daily weights, meals, and workouts, and interact in the community. Professionals manage their service plans and review client applications through the Professional Dashboard."
    ],
    [
      "System Managers\n(Operational Overseers)",
      "• Platform Administrators (Nina)\n• IT Support & DevOps Staff",
      "Responsible for reviewing professional credential applications, managing user accounts (search, suspend, reactivate), and moderating reported community content."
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

  elements.push(createHeading2("2.4", "Architecture Baseline: Frontend Demo SPA"));
  elements.push(createParagraph(
    "Locked-In Version 1.0 is delivered as a frontend-only single-page application (SPA) built with React (JSX) and the Vite build system, styled with Bootstrap and modular CSS. All data is persisted in browser sessionStorage, providing tab-scoped persistence without requiring a backend server or database. The backend directory contains Django scaffolding for future development, but no live API endpoints are operational in this release. The application uses demo accounts with PBKDF2-hashed passwords (via the Web Crypto API) for authentication simulation. Role-Based Access Control (RBAC) is enforced at the route level using React gate components (AdminGate, ProfessionalGate)."
  ));

  elements.push(createHeading2("2.5", "Definitions, Acronyms, and Abbreviations"));
  const defHeaders = ["Term / Acronym", "Definition & Context in Locked-In"];
  const defRows = [
    ["SRS", "Software Requirements Specification; this official baseline document."],
    ["RBAC", "Role-Based Access Control; security mechanism restricting portal views according to user roles (Trainee, Coach, Nutritionist, Admin)."],
    ["TDD", "Test-Driven Development; writing automated unit tests prior to functional code implementation."],
    ["PBKDF2", "Password-Based Key Derivation Function 2; cryptographic algorithm utilizing HMAC-SHA256 and unique salts for demo password verification via the Web Crypto API."],
    ["SPA", "Single-Page Application; a web application that loads a single HTML shell and dynamically renders content via JavaScript without full page reloads."],
    ["SVG", "Scalable Vector Graphics; XML-based vector format used for lightweight, client-side dynamic chart rendering without third-party services."],
    ["RPE", "Rating of Perceived Exertion; 1-10 subjective scale quantifying resistance training set intensity."],
    ["TDEE", "Total Daily Energy Expenditure; estimated daily caloric expenditure based on basal metabolic rate and physical activity multiplier."],
    ["BMR", "Basal Metabolic Rate; the number of calories the body needs at rest, calculated using the Mifflin-St Jeor equation."],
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

  const compareHeaders = ["Functional Domain", "MyFitnessPal [1]", "Trainerize [2]", "Strava [3]", "Locked-In (Implemented)"];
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
      "Calorie & macro calculator (Mifflin-St Jeor), daily food diary with macro progress bars"
    ],
    [
      "Active Workout Execution",
      "Passive logging only",
      "Exercise checklist with videos",
      "GPS tracking & route telemetry",
      "Interactive live session runner with rest countdown timer and volume tracking"
    ],
    [
      "Professional Portal",
      "None (consumer focused)",
      "Comprehensive paid trainer portal",
      "None (club groups only)",
      "Professional Dashboard with service plan management and credential application review"
    ],
    [
      "Body Metrics & Charts",
      "Standard line graph",
      "Progress photos & circumference",
      "Pace & elevation profiles",
      "Client SVG vector charts for weight trends with 30d/90d/all-time filters"
    ],
    [
      "Community & Feed",
      "Basic friend timeline",
      "Direct 1-on-1 trainer chat",
      "Global athletic social feed",
      "Community feed with category tags, likes, comments, and abuse reporting"
    ],
    [
      "AI Guidance",
      "Basic calorie algorithm",
      "None",
      "Automated route generation",
      "AI Assistant chat widget (demo shell with placeholder responses)"
    ]
  ];
  elements.push(createStyledTable(compareHeaders, compareRows, [20, 20, 20, 20, 20]));

  elements.push(createHeading2("3.1", "Locked-In Differentiators"));
  elements.push(createBullet("1. Unified Trainee-Professional Bridge:", "Trainees can freely utilize the platform as a complete standalone tracker, while browsing certified coach and nutritionist profiles through dedicated directory pages."));
  elements.push(createBullet("2. Dual Professional Certification Support:", "Accommodates fitness trainers who only coach workouts, nutritionists who only formulate diet plans, and dual-certified professionals managing both disciplines through a single Professional Dashboard."));
  elements.push(createBullet("3. Low-Latency Client Vector Graphics:", "Renders math-accurate SVG coordinate graphs directly in the browser with sub-100 millisecond response times, avoiding external charting dependencies."));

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
    "User Requirements are high-level statements in natural language describing what services the system provides to its users and operational constraints. Requirements are formulated using 'shall' for mandatory implemented services and 'should' for desirable enhancements, accompanied by an explicit engineering rationale."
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
    "validate all registration input fields in real time, requiring a full name, an email address with valid domain syntax, a minimum password length of 8 characters containing at least one letter and one number with no spaces, and an exact confirmation password match.",
    "Prevents malformed data and minimizes user input errors during account creation.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.3",
    "verify demo account passwords using the PBKDF2 algorithm with SHA-256 via the Web Crypto API and a distinct pseudo-random cryptographic salt.",
    "Demonstrates secure password verification practices even within the frontend demo environment.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.4",
    "enforce Role-Based Access Control (RBAC) across all application routes, denying regular trainees and unauthenticated visitors access to the Professional Dashboard (/professionals/*) and Administrative consoles (/admin/*) via React gate components.",
    "Guarantees security and privacy isolation between regular platform consumers, professional providers, and administrative auditors.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-1.5",
    "allow authenticated users to modify their personal profile details (display name, email, biography up to 500 characters, activity level) and change their demo password with prior current-password verification.",
    "Empowers users to maintain current contact and fitness readiness information.",
    true
  ));

  elements.push(createHeading2("4.2", "Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createRequirement(
    "LI-UR-2.1",
    "allow authenticated users to log their daily body weight with validation between 20.0 kg and 500.0 kg, ensuring that logging an entry on a date with an existing record prompts the user to edit the prior record rather than creating duplicates.",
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
    "record dated body measurements for height (50-250 cm), waist (10-300 cm), chest (10-300 cm), and hips (10-300 cm), requiring that at least one measurement field is provided per entry.",
    "Provides users with body composition tracking across key measurement sites.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.4",
    "generate dynamic SVG line charts for weight trends, featuring a calibrated vertical axis zoomed to the user's data range, date markers, and selectable 30-day, 90-day, and all-time filter horizons.",
    "Delivers rapid, visually clear progress visualization without relying on external third-party chart dependencies.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-2.5",
    "enable users to formulate quantified fitness goals with configurable units (sessions, minutes, km, kg, reps), target values, current progress, and optional deadlines, displaying percentage completion progress bars.",
    "Enhances user adherence and motivation through tangible goal tracking.",
    true
  ));

  elements.push(createHeading2("4.3", "Daily Food Logging & Macronutrient Tracking"));
  elements.push(createRequirement(
    "LI-UR-3.1",
    "allow trainees to log consumed daily food items specifying food item name, calories (kcal), and macronutrient quantities (Protein, Carbohydrates, and Dietary Fat in grams).",
    "Enables trainees to actively record nutritional intake to complement training regimens.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-3.2",
    "display a real-time daily nutrition dashboard summarizing total consumed calories and macronutrient splits against calculated daily targets with color-coded progress bars and a calorie ring visualization.",
    "Provides immediate visual feedback regarding dietary adherence.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-3.3",
    "allow users to delete previously logged food entries, clear the daily log, and maintain a nutrition history displaying recent daily totals accessible across past dates.",
    "Permits users to rectify logging errors and review past nutritional patterns.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-3.4",
    "provide a calorie and macro calculator using the Mifflin-St Jeor equation, accepting user sex, age, height, weight, activity level, and fitness goal to estimate BMR, TDEE, target calories, and suggested macronutrient splits with BMI estimation.",
    "Offers evidence-based nutritional guidance to help users set appropriate dietary targets.",
    true
  ));

  elements.push(createHeading2("4.4", "Exercise Catalog & Interactive Workout Session Engine"));
  elements.push(createRequirement(
    "LI-UR-4.1",
    "provide a searchable exercise catalog filterable by primary muscle group (Chest, Back, Legs, Shoulders, Arms, Core) and equipment type, with a visual muscle group selection grid.",
    "Allows users to rapidly discover exercises tailored to available equipment and target muscles.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.2",
    "allow solo trainees to browse, search, and filter pre-built workout routines, and initiate workout sessions from selected routines.",
    "Supports self-guided trainees who do not employ a personal coach.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.3",
    "provide an active workout session runner that tracks completed sets, target repetitions, actual repetitions, and resistance weight, with a real-time progress bar and cumulative statistics (total sets, reps, volume in kg, and PR count).",
    "Replaces manual gym notebooks with an interactive digital workout logger.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.4",
    "execute a visual countdown rest timer between workout sets with adjustable duration (+15s / -15s controls), pause functionality, and a skip option, displayed in a high-contrast overlay bar.",
    "Ensures lifters maintain consistent rest intervals between resistance sets.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-4.5",
    "record completed workout sessions into the user's training history (persisted in browser tab storage), calculating total tonnage lifted and identifying personal record (PR) milestones with a dedicated Records view.",
    "Supports the physiological principle of progressive overload by quantifying cumulative workout volume.",
    true
  ));

  elements.push(createHeading2("4.5", "Professional Dashboard & Directory"));
  elements.push(createRequirement(
    "LI-UR-5.1",
    "require professional applicants to submit verifiable credentials including full name, email, role classification (Coach, Nutritionist, or Dual Specialist), certification names, certification IDs, experience level, specialties, and a professional bio.",
    "Ensures that only practitioners with documented credentials can apply for professional status on the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.2",
    "provide searchable directory pages for coaches and nutritionists, allowing trainees to browse professional profiles filtered by specialty, with search functionality.",
    "Enables trainees to discover and evaluate potential fitness professionals.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.3",
    "provide verified professionals with a dedicated dashboard to manage service plans (create, edit, delete coaching packages with pricing and included features), review client applications (accept or decline), and view an overview of active clients and financials.",
    "Gives professionals the tools to manage their coaching business within the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-5.4",
    "allow professionals to edit their profile details (display name, bio, specialties, experience, certifications, profile picture) directly from the Professional Dashboard.",
    "Ensures professionals can maintain an accurate and up-to-date public profile.",
    true
  ));

  elements.push(createHeading2("4.6", "Community Hub & AI Assistant"));
  elements.push(createRequirement(
    "LI-UR-6.1",
    "provide an interactive community feed where authenticated users can publish text posts with category selection (General, Tip, Workout, Nutrition, Progress, Question), and view a live feed of community activity.",
    "Builds an encouraging social ecosystem that boosts long-term platform retention.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-6.2",
    "allow community members to interact with posts via likes and threaded comments, filter posts by category and sort order (newest, most liked, most discussed), with an explicit abuse reporting mechanism via a report modal.",
    "Facilitates peer discovery while maintaining platform safety.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-6.3",
    "provide a floating AI Assistant chat widget accessible from all pages, rendering a conversational interface for user queries with placeholder responses indicating that AI service integration is pending.",
    "Provides the UI framework for future AI-powered fitness guidance integration.",
    true
  ));

  elements.push(createHeading2("4.7", "Administrative Governance & Content Moderation"));
  elements.push(createRequirement(
    "LI-UR-7.1",
    "provide administrators with a user management dashboard to search, filter by role/status/validity, inspect user details, and manage account statuses (activate, suspend, or place under review).",
    "Empowers staff to enforce terms of service and protect the community from malicious actors.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-7.2",
    "provide an administrative approval queue for reviewing professional credential applications, allowing admins to filter by status (pending, approved, rejected) and take action on each application.",
    "Ensures that only vetted professionals are granted verified status on the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-UR-7.3",
    "provide a moderation reports dashboard where administrators can review user-submitted content flags (spam, harassment, dangerous advice, bot activity), filter by status (open, under review, resolved), and take appropriate action.",
    "Maintains community safety by providing administrators with structured moderation tools.",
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

  elements.push(createHeading3("5.1.1", "Structured Specification: Log Daily Body Weight & Render Trend Chart"));
  const spec1 = {
    "Function": "LockedIn/Tracking/5.1.1: Log Daily Body Weight & Render Trend Chart",
    "Description": "Records a daily body weight measurement for an authenticated trainee, updates the weight history, and recomputes the SVG chart polyline coordinates.",
    "Inputs": "User profile identifier, date of measurement (ISO 8601), weight value (positive float), unit flag (kg or lb), optional textual note (max 200 chars).",
    "Source": "Fitness Dashboard weight entry form submitted by authenticated trainee.",
    "Outputs": "Updated weight history array, SVG path definition coordinates, chart range filtering.",
    "Destination": "Browser sessionStorage (tab-scoped), Profile SVG chart DOM node.",
    "Action": "1. Verify user authentication via demo session.\n2. Convert entered weight to canonical kilograms if input unit is lb (kg = value / 2.2046226218).\n3. Validate that weight is within limits (20.0 kg to 500.0 kg).\n4. Check if an entry already exists for the specified date. If exists, prompt user to edit the existing record or cancel.\n5. Commit record to sessionStorage.\n6. Re-index chronological dataset.\n7. Recompute SVG coordinate scale and polyline path for the active chart range (30d, 90d, or all-time).\n8. Emit success confirmation to user interface.",
    "Requires": "Authenticated demo session; active browser DOM.",
    "Pre-condition": "User must be authenticated via demo login. Form input must contain valid numeric date and weight within limits.",
    "Post-condition": "Weight record stored in sessionStorage; SVG chart re-rendered reflecting new entry without full page refresh.",
    "Side effects": "Recalculates milestone goal completion percentage bar if target weight goal is active."
  };
  elements.push(createFormBasedSpec(spec1));

  elements.push(createSpacer(10));

  elements.push(createHeading3("5.1.2", "Structured Specification: Calculate Nutritional Targets via Mifflin-St Jeor"));
  const spec2 = {
    "Function": "LockedIn/Nutrition/5.1.2: Calculate Nutritional Targets via Mifflin-St Jeor",
    "Description": "Computes a trainee's estimated daily caloric intake and macronutrient split using the Mifflin-St Jeor equation, based on entered biometric data, activity level, and fitness goal.",
    "Inputs": "Sex (male/female), age (15-100 years), height (100-250 cm), weight (30-300 kg), activity level (PAL multiplier 1.2-1.9), fitness goal (lose/maintain/gain), protein target preference (auto/1.6/2.0/2.2 g/kg), fat percentage (20-35%).",
    "Source": "Nutrition Tracker calculator form submitted by authenticated trainee.",
    "Outputs": "BMR (kcal), TDEE (kcal), target daily calories (kcal), macro gram targets (Protein, Carbs, Fat in grams), macro percentage splits, BMI value and category.",
    "Destination": "Nutrition Tracker results panel and daily macro target bars.",
    "Action": "1. Validate all input fields against permitted ranges.\n2. Calculate BMR using Mifflin-St Jeor:\n   - Male: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5\n   - Female: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161\n3. Calculate TDEE = BMR × activity multiplier.\n4. Apply goal offset:\n   - Lose: Target = TDEE - 500 (floored at 1200 kcal female / 1500 kcal male)\n   - Maintain: Target = TDEE\n   - Gain: Target = TDEE + 300\n5. Calculate macronutrient grams:\n   - Protein (g) = weight_kg × protein_multiplier\n   - Fat (g) = (Target × fat_pct) / 9\n   - Carbs (g) = (Target - Protein_kcal - Fat_kcal) / 4\n   - Validate carbs >= 50 g minimum.\n6. Calculate BMI = weight_kg / (height_m)².\n7. Render results and update daily target bars.",
    "Requires": "Authenticated trainee session; valid biometric input.",
    "Pre-condition": "All required calculator fields must contain valid numeric values within permitted ranges.",
    "Post-condition": "Estimated targets displayed in results panel; daily macro progress bars updated to use new targets.",
    "Side effects": "Updates the targets badge indicator from 'Targets not set' to 'Targets active'."
  };
  elements.push(createFormBasedSpec(spec2));

  // 5.2 Tabular Specifications
  elements.push(createHeading2("5.2", "Tabular Decision Specifications"));
  elements.push(createParagraph(
    "Tabular decision specifications define algorithmic logic across mutually exclusive and collectively exhaustive (MECE) conditions using a consistent computational model."
  ));

  elements.push(createHeading3("5.2.1", "Tabular Computation: Daily Caloric Target & Macronutrient Split Determination"));
  elements.push(createParagraph(
    "The table below formalizes the baseline nutrition calculation logic executed by the Nutrition Calculator based on trainee goals and Mifflin-St Jeor activity multipliers. The calorie safety floor (minimum 1,200 kcal female / 1,500 kcal male) and positive carbohydrate requirement (minimum 50 g / 200 kcal) apply universally across all conditions:"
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
    ]
  ];
  elements.push(createStyledTable(macroHeaders, macroRows, [18, 26, 26, 30]));

  // 5.3 Operational Scenarios
  elements.push(createHeading2("5.3", "Operational Scenario: Active Workout Session"));
  const scenario1 = {
    "INITIAL ASSUMPTION": "Trainee 'Alex' is authenticated in the demo session on a device at `/exercises/session`. The browser tab has sessionStorage available.",
    "NORMAL FLOW OF EVENTS": "1. Alex selects a routine and taps 'Start Workout Session'. The master workout timer initializes and loads Exercise 1: 'Barbell Incline Bench Press (Target: 4 sets x 10 reps @ 75 kg)'.\n2. Alex performs Set 1, completes 10 reps, enters the weight, and taps the checkmark button next to Set 1.\n3. The system records Set 1 (750 kg volume) and starts a countdown rest timer displayed in a high-contrast overlay bar.\n4. Alex can adjust the rest duration (+15s / -15s), pause, or skip the timer.\n5. When the countdown reaches 00:00, the next set input card is activated.\n6. Alex completes the remaining sets across all scheduled exercises.\n7. Alex taps 'Finish'. The system calculates cumulative volume and total duration.\n8. Alex taps 'Save Workout'. The session commits to sessionStorage and is available in the History and Records tabs.",
    "WHAT CAN GO WRONG": "• Browser tab closure: Since data is persisted in sessionStorage, closing the tab discards unsaved workout data. The user should save completed workouts promptly.\n• Invalid input: Entering a negative load value triggers an immediate inline rejection warning.",
    "OTHER CONCURRENT ACTIVITIES": "The workout session timer runs continuously; the rest timer overlay provides visual countdown without blocking the UI.",
    "SYSTEM STATE ON COMPLETION": "The workout session is committed to the History tab. The user's PRs are recalculated and displayed in the Records tab. A workout summary modal shows total sets, reps, volume, duration, and any new PRs achieved."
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
      "User holds registered demo credentials.",
      "User inputs email and password; system verifies credentials via PBKDF2; role-based gate renders corresponding dashboard.",
      "Demo session initialized in sessionStorage; role permissions active."
    ],
    [
      "UC-02",
      "Log Daily Weight & Measurements",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee inputs weight and measurements; system validates boundaries and single entry per date; updates dataset; re-renders SVG trend lines.",
      "Measurement persisted in sessionStorage; SVG chart reflects updated trend."
    ],
    [
      "UC-03",
      "Log Daily Food Items",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee inputs food name, calories, and macros; system tallies daily totals and updates target comparison meters.",
      "Food item persisted; remaining caloric budget recalculated."
    ],
    [
      "UC-04",
      "Execute Active Workout Session",
      "Trainee",
      "Exercise routine selected.",
      "Trainee launches session; logs sets, reps, and weight; rest timer assists recovery; completion summary saved to sessionStorage.",
      "Workout logged to history; volume tonnage recorded; PRs updated."
    ],
    [
      "UC-05",
      "Apply as Professional",
      "Aspiring Coach/Nutritionist",
      "User visits apply page.",
      "Applicant selects role type; fills credentials, certifications, specialties; submits application; application appears in admin queue.",
      "Application submitted; visible in admin applications dashboard."
    ],
    [
      "UC-06",
      "Browse Professional Directory",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee navigates to coaches or nutritionists page; browses profiles; filters by specialty; views professional details.",
      "Trainee can view professional profiles and credentials."
    ],
    [
      "UC-07",
      "Moderate Community Content & Reports",
      "Platform Administrator",
      "Admin is authenticated.",
      "Admin opens `/admin/reports`; inspects flagged post/user; selects action (Dismiss / Resolve).",
      "Flagged content reviewed; report status updated."
    ],
    [
      "UC-08",
      "Interact in Community Feed",
      "Trainee / Member",
      "User is authenticated.",
      "User posts a fitness update to the community feed with a category tag, likes peer posts, and comments on discussions.",
      "Post published to feed; engagement recorded."
    ]
  ];
  elements.push(createStyledTable(ucHeaders, ucRows, [10, 18, 14, 16, 26, 16]));

  // 5.5 Requirements Traceability Matrix
  elements.push(createHeading2("5.5", "Requirements Traceability Matrix (RTM)"));
  elements.push(createParagraph("The RTM establishes verifiable traceability connecting User Requirements to System Specifications, Use Cases, and Verification Test Suites:"));

  const rtmHeaders = ["User Requirement", "System Specification", "Primary Use Case", "Verification Test Suite"];
  const rtmRows = [
    ["LI-UR-1.1 to 1.5 (Registration, Auth & Security)", "Auth & Session Controller / RBAC Gate", "UC-01 (Authenticate)", "TC-AUTH-01 (PBKDF2 Verify, Demo Accounts & Route Gates)"],
    ["LI-UR-2.1 to 2.5 (Weight, Measurements & Goals)", "Form Spec 5.1.1 (Weight & Trends)", "UC-02 (Log Metrics)", "TC-METRIC-01 (Boundary Validation & Duplicate Prevention)"],
    ["LI-UR-3.1 to 3.4 (Daily Food Logging & Calculator)", "Form Spec 5.1.2 (Nutrition Calculator)", "UC-03 (Log Food)", "TC-NUTRI-01 (Macro Summation & Target Comparison)"],
    ["LI-UR-4.1 to 4.5 (Workout Execution & Session Runner)", "Scenario 5.3 / Table 5.2.1", "UC-04 (Execute Workout)", "TC-WORKOUT-01 (Session Runner & Rest Timer)"],
    ["LI-UR-5.1 to 5.4 (Professional Dashboard & Directory)", "Professional Apply & Dashboard", "UC-05 (Apply as Pro) & UC-06 (Browse Directory)", "TC-PRO-01 (Credential Submission & Plan Management)"],
    ["LI-UR-6.1 to 6.3 (Community & AI Assistant)", "Community Feed & Assistant Widget", "UC-08 (Community Feed)", "TC-COMM-01 (Feed Engagement & Report Modal)"],
    ["LI-UR-7.1 to 7.3 (Admin Management & Moderation)", "Admin Dashboard Modules", "UC-07 (Moderate Reports)", "TC-ADMIN-01 (User Management & Application Review)"]
  ];
  elements.push(createStyledTable(rtmHeaders, rtmRows, [24, 26, 22, 28]));

  // ==========================================
  // SECTION 6: NON-FUNCTIONAL REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("6", "Non-functional Requirements", true));

  elements.push(createParagraph(
    "Non-functional requirements specify operational constraints, performance properties, and quality boundaries governing Locked-In. These criteria define quality attributes that apply across the entire application."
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
    "render and update dynamic SVG weight and measurement charts within 100 milliseconds upon filtering horizon toggles (30d, 90d, All-time).",
    "Guarantees seamless, flicker-free client interaction.",
    true
  ));

  elements.push(createHeading3("6.1.2", "Space and Storage Requirements"));
  elements.push(createRequirement(
    "LI-NFR-2.1",
    "restrict browser sessionStorage usage to reasonable limits, enforcing a maximum of 1,000 entries per data list (weights, measurements, goals, food diary) to prevent storage exhaustion.",
    "Maintains fluid performance and prevents browser tab storage from being overwhelmed.",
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
    "comply with Web Content Accessibility Guidelines (WCAG 2.1 Level AA), providing a minimum color contrast ratio of 4.5:1 for standard text, full keyboard navigability for dashboard tabs, and appropriate ARIA attributes for interactive elements.",
    "Guarantees accessibility for visually impaired individuals and assistive technology users.",
    true
  ));

  elements.push(createHeading3("6.1.4", "Portability and Cross-Platform Compatibility"));
  elements.push(createRequirement(
    "LI-NFR-4.1",
    "maintain consistent functionality and acceptable visual presentation across supported major web browsers, including Google Chrome (v100+), Mozilla Firefox (v100+), Apple Safari (v15+), and Microsoft Edge (v100+).",
    "Ensures broad cross-platform reach without proprietary platform lock-in.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-4.2",
    "fully adapt layout presentation across viewport resolutions ranging from 375x667 pixels (mobile smartphones) to 3840x2160 pixels (4K desktop monitors) utilizing responsive fluid grid structures.",
    "Guarantees seamless user experience across mobile phones in the gym and desktop computers at home.",
    true
  ));

  elements.push(createHeading2("6.2", "Organisational & Implementation Constraints"));
  elements.push(createParagraph(
    "Organisational requirements arise from engineering development policies and imposed technology stack constraints:"
  ));
  elements.push(createRequirement(
    "LI-NFR-5.1",
    "operate under an Extreme Programming (XP) and Scrum development methodology, executing in two-week timeboxed sprints with prioritized product backlog grooming, daily scrums, and sprint reviews.",
    "Ensures rapid delivery of tangible, potentially shippable product increments.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "LI-NFR-5.2",
    "mandate Test-Driven Development (TDD) for all mathematical calculations (caloric targets, TDEE, weight unit conversions), requiring automated unit tests to pass before merging code.",
    "Prevents calculation defects from entering releases.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "LI-NFR-5.3",
    "be constructed with the frontend presentation layer implemented in modern modular React (JSX) utilizing Vite build tooling, modular CSS, and Bootstrap theme integration.",
    "Enforces component modularity, rapid hot-module replacement, and design system consistency.",
    true
  ));
  elements.push(createRequirement(
    "LI-NFR-5.4",
    "include backend scaffolding in Python utilizing the Django framework, structured as a modular monolith organized into domain applications (accounts, coaching, nutrition, workouts, community, messaging, professionals), for future backend development.",
    "Establishes the architectural foundation for eventual full-stack deployment.",
    true
  ));

  elements.push(createHeading2("6.3", "External Requirements"));
  elements.push(createRequirement(
    "LI-NFR-6.1",
    "display a health disclaimer on the nutrition tracker page stating that calorie and macronutrient estimates are for general information and are not medical advice, advising users to consult qualified health professionals.",
    "Protects platform owners from legal liability and prevents users from treating fitness estimates as medical prescriptions.",
    true
  ));

  elements.push(createHeading2("6.4", "Metrics for Specifying Non-functional Requirements"));
  const metricHeaders = ["Property", "Measure", "Locked-In Target Requirement", "Verification Method"];
  const metricRows = [
    [
      "Speed",
      "Screen refresh time",
      "SVG trend chart re-render < 100 ms upon filter toggle",
      "Chrome DevTools Performance profiler measuring DOM paint latency."
    ],
    [
      "Size",
      "Storage footprint",
      "sessionStorage data < 5 MB per browser tab",
      "Browser storage inspection via DevTools Application panel."
    ],
    [
      "Ease of use",
      "Training time",
      "Novice completes initial workout log in < 3.0 minutes",
      "Usability laboratory testing with 5 untrained test participants."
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
      "Cross-browser manual test matrix."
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
