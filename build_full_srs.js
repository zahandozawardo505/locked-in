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

function createRequirement(id, requirementText, rationaleText, isMandatory = true, subject = "The system") {
  return new Paragraph({
    spacing: { before: 60, after: 60, line: 250 },
    children: [
      new TextRun({ text: `[${id}] `, bold: true, color: COLOR_SECONDARY, font: FONT, size: 21 }),
      new TextRun({ text: `${subject} ${isMandatory ? "shall" : "should"} `, bold: true, font: FONT, size: 21, color: COLOR_TEXT }),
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
  // PAGE 2: TABLE OF CONTENTS (Using Sommerville distinction: User Requirements & System Requirements)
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
    { num: "3", title: "Similar systems", page: "7" },
    { num: "4", title: "User Requirements", page: "9" },
    { num: "5", title: "System Requirements", page: "13" },
    { num: "6", title: "Non-functional Requirements", page: "19" }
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
    "This document establishes the official Software Requirements Specification (SRS) for FitHub (development codename: Locked-In), an integrated fitness tracking, professional coaching, and community health management platform. Following software engineering standards (Ian Sommerville, Software Engineering), this document formalizes the services provided by the system, user operational interactions, domain constraints, and verifiable quality attributes."
  ));

  elements.push(createHeading2("1.1", "Purpose of the Specification"));
  elements.push(createParagraph(
    "The primary objective of this SRS is to establish an unambiguous, contractually verifiable statement of WHAT services the system shall deliver to stakeholders rather than specifying internal physical database tables or low-level implementation details. Technology stack selections (such as React, Vite, and Django) represent organizational implementation constraints that are explicitly designated as such rather than user-facing capabilities. This document serves as the foundation for sprint planning, test-case generation, and acceptance testing."
  ));

  elements.push(createHeading2("1.2", "Document Revision History"));
  const revHeaders = ["Version", "Date", "Author(s)", "Description of Changes"];
  const revRows = [
    ["1.0-draft", "October 15, 2024", "Development Team", "Initial requirements elicitation and natural language draft."],
    ["1.0-rc", "October 22, 2024", "Development Team", "Added structured form-based specifications, decision tables, and use case models."],
    ["1.0-final", "October 27, 2024", "Engineering Team", "Formal release: harmonized modular monolith architecture, validated nutrition models, durable offline storage specifications, and full traceability matrix."]
  ];
  elements.push(createStyledTable(revHeaders, revRows, [14, 18, 22, 46]));

  elements.push(createHeading2("1.3", "Intended Readership"));
  elements.push(createParagraph("In accordance with requirements engineering practice, distinct stakeholder groups consult this document for specific operational purposes:"));
  elements.push(createBullet("System End-Users & Trainees:", "Confirm that personal daily tracking, metric visualization, and interactive session tools satisfy everyday fitness needs."));
  elements.push(createBullet("Coaches & Nutritionists (Professional Users):", "Verify that the Pro Portal accommodates client roster administration, custom routine builders, and dietary prescription workflows."));
  elements.push(createBullet("Product Owners & Project Managers:", "Steer sprint release milestones, prioritize backlog items according to business value, and validate delivery scope."));
  elements.push(createBullet("System Architects & Software Developers:", "Use the user and system requirements, form-based structured specifications, and decision tables to construct decoupled frontend React components and backend Django modular applications."));
  elements.push(createBullet("System Test Engineers:", "Derive objective test suites directly from the verifiable functional and non-functional requirements."));

  elements.push(createHeading2("1.4", "Methodology Context: Agile Scrum & Extreme Programming (XP)"));
  elements.push(createParagraph(
    "FitHub couples structured requirements specification with an Agile Scrum and Extreme Programming (XP) delivery framework. Requirements are expressed as user stories broken into actionable development tasks. Software is constructed in two-week timeboxed sprints utilizing Test-Driven Development (TDD) for computational utilities, continuous integration, and frequent refactoring to maintain software maintainability."
  ));

  elements.push(createHeading2("1.5", "Methodology and Standards References"));
  elements.push(createParagraph("This specification adheres to the principles and terminology established in:"));
  elements.push(createBullet("Sommerville, Ian.", "Software Engineering, 10th Edition, Pearson Education. Specifically Chapter 4 (Requirements Engineering) and Chapter 3 (Agile Software Development)."));
  elements.push(createBullet("IEEE Std 830-1998 / ISO/IEC/IEEE 29148:2018.", "Recommended Practice for Software Requirements Specifications."));
  elements.push(createBullet("W3C Web Content Accessibility Guidelines (WCAG 2.1).", "Conformance standards for digital accessibility."));

  // ==========================================
  // SECTION 2: INTRODUCTION
  // ==========================================
  elements.push(createHeading1("2", "Introduction", true));

  elements.push(createHeading2("2.1", "System Purpose and Vision"));
  elements.push(createParagraph(
    "Physical fitness and health management frequently suffer from fragmented tools: users are forced to juggle disparate applications for workout timing, meal logging, social accountability, and personal coaching. FitHub solves this disconnect by providing a unified, web-based fitness ecosystem. It bridges the gap between everyday fitness enthusiasts and certified fitness professionals (personal trainers, strength coaches, and registered sports nutritionists), supported by an intelligent AI Assistant."
  ));

  elements.push(createHeading2("2.2", "System Objectives"));
  elements.push(createParagraph("The core strategic objectives of the FitHub platform include:"));
  elements.push(createBullet("Holistic Health & Metric Tracking:", "Enable users to log daily body weight, record multi-site body circumferences with anatomical validation, log meal macronutrients against targets, and inspect physiological trends via lightweight client-rendered SVG charts."));
  elements.push(createBullet("Offline-Resilient Workout Session Runner:", "Provide an interactive workout engine with rest countdown timers, audio alerts, and durable IndexedDB local storage that prevents session loss during network drops or accidental tab closures."));
  elements.push(createBullet("Professional Portal ('Pro Portal'):", "Supply certified coaches and nutritionists with dedicated tooling to manage client rosters, formulate workout splits, configure macronutrient meal plans, and review client adherence data."));
  elements.push(createBullet("Trainee-Coach Lifecycle Management:", "Provide a transparent discovery, request, and consent framework allowing trainees to link with certified professionals while maintaining granular privacy controls."));
  elements.push(createBullet("Community Socialization & Administrative Governance:", "Foster peer accountability via a moderated community feed and supply platform administrators with tools to verify professional credentials, inspect audit logs, and enforce safety standards."));

  elements.push(createHeading2("2.3", "System Stakeholders"));
  elements.push(createParagraph("FitHub recognizes four primary stakeholder classes with distinct operational interests:"));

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
      "• Product Owner (PO)\n• Project Executive Sponsors",
      "Own the overall product vision, prioritize features in the product backlog according to business value, risk, and cost, and authorize release deployments."
    ],
    [
      "External Stakeholders\n(Compliance & Partners)",
      "• Health Data Regulators (GDPR)\n• Ethical Review Standards\n• Payment Gateway (Stripe)",
      "Ensure adherence to international consumer data privacy laws, ethical health standards, medical disclaimer enforcement, and secure financial subscription billing."
    ]
  ];
  elements.push(createStyledTable(stakeholderHeaders, stakeholderRows, [22, 28, 50]));

  elements.push(createHeading2("2.4", "Architecture Baseline: Modular Monolith"));
  elements.push(createParagraph(
    "To ensure high engineering maintainability without operational microservice overhead, FitHub explicitly adopts a Modular Monolith architecture. The backend is implemented as a single, cohesive Django service structured into encapsulated, domain-driven applications (accounts, coaching, nutrition, workouts, community, messaging, and administration) sharing a unified relational database. The frontend is a single-page application (SPA) built with modern modular React. Communication between the frontend SPA and backend applications is mediated through versioned, stateless RESTful APIs."
  ));

  elements.push(createHeading2("2.5", "Definitions, Acronyms, and Abbreviations"));
  const defHeaders = ["Term / Acronym", "Definition & Context in FitHub"];
  const defRows = [
    ["SRS", "Software Requirements Specification; this official baseline document."],
    ["RBAC", "Role-Based Access Control; security mechanism restricting portal views according to user roles (Trainee, Coach, Nutritionist, Admin)."],
    ["TDD", "Test-Driven Development; writing automated unit tests prior to functional code implementation."],
    ["PBKDF2", "Password-Based Key Derivation Function 2; cryptographic algorithm utilizing HMAC-SHA256 and unique salts for password storage."],
    ["IndexedDB", "Durable, high-capacity client-side transactional database embedded in web browsers used for reliable offline workout and draft caching."],
    ["SVG", "Scalable Vector Graphics; XML-based vector format used for lightweight, client-side dynamic chart rendering without third-party external services."],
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
    "To establish functional baselines and ground FitHub in industry standards, a comprehensive benchmarking study of market-leading platforms was conducted. Analyzing competing products highlights unmet consumer needs and clarifies FitHub's architectural differentiators."
  ));

  elements.push(createHeading2("3.1", "Analysis of Leading Fitness Platforms"));
  elements.push(createBullet("1. MyFitnessPal (Under Armour / Francisco Partners):", "A market leader in nutrition and calorie tracking with an extensive crowd-sourced food database. However, MyFitnessPal offers minimal personal coach interaction, lacks direct trainer-to-client routine assignment, possesses no active real-time workout session runner, and suffers from a cluttered, ad-heavy interface."));
  elements.push(createBullet("2. Trainerize / TrueCoach:", "Enterprise-grade software designed strictly for personal trainers to manage paying clients. While providing robust client oversight, these platforms require steep monthly coach subscriptions ($50-$200/mo), do not offer an open self-guided tier for everyday solo gym-goers, and lack an integrated public community forum for organic peer discussion."));
  elements.push(createBullet("3. Strava:", "The benchmark in cardiovascular athletic tracking (running, cycling) with unmatched GPS mapping and social feed engagement. However, Strava is ill-suited for bodybuilding, resistance training, strength sports, or dietary macronutrient tracking, offering no tools for certified coaches or clinical nutritionists to prescribe dietary regimens."));

  elements.push(createHeading2("3.2", "Comparative Evaluation Matrix"));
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
      "Extensive food database & barcode scan",
      "Basic external sync (MyFitnessPal)",
      "None",
      "Integrated daily food logging, macro tracker & coach meal prescriptions"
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
  elements.push(createBullet("3. Low-Latency Client-Rendered Vector Analytics:", "Eliminates heavy third-party charting libraries by rendering math-accurate SVG coordinate graphs directly in the browser with sub-100 millisecond response times, maximizing mobile battery life and performance."));

  // ==========================================
  // SECTION 4: USER REQUIREMENTS (Natural Language Service Definitions)
  // ==========================================
  elements.push(createHeading1("4", "User Requirements", true));

  elements.push(createParagraph(
    "In accordance with Ian Sommerville's software engineering methodology, User Requirements are high-level statements in natural language describing what services the system is expected to provide to its users and the operational constraints under which it must operate. Requirements are formulated using 'shall' for mandatory core services and 'should' for desirable enhancements, accompanied by an explicit engineering rationale."
  ));

  // 4.1 Subsystem 1: User Identity & Access Management
  elements.push(createHeading2("4.1", "User Identity, Authentication & Account Security"));
  elements.push(createRequirement(
    "FHub-UR-1.1",
    "provide separate registration pathways for General Trainees and Certified Professionals (Coaches, Nutritionists, or Dual-Certified).",
    "Ensures that trainees and professionals are immediately provisioned with their respective role permissions upon account creation.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-1.2",
    "validate all registration input fields in real time, requiring an email address with valid domain syntax, a minimum password length of 8 characters containing uppercase, lowercase, and numeric characters, and an exact confirmation password match.",
    "Prevents malformed data from reaching backend databases and minimizes user input errors.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-1.3",
    "cryptographically hash all user passwords utilizing the PBKDF2 algorithm with SHA-256 and a distinct pseudo-random cryptographic salt before persistence.",
    "Protects user credentials from brute-force exposure in the event of database exfiltration.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-1.4",
    "enforce Role-Based Access Control (RBAC) across all application routes, denying regular trainees and unauthenticated visitors access to the Pro Portal (/professionals/*) and Administrative consoles (/admin/*).",
    "Guarantees security and privacy isolation between regular platform consumers, professional providers, and administrative auditors.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-1.5",
    "allow authenticated users to modify their personal profile details (display name, email, biography up to 500 characters, activity level) and change passwords with prior current-password verification.",
    "Empowers users to maintain current contact and fitness readiness information.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-1.6",
    "provide a self-service password reset mechanism via time-limited cryptographic email tokens and enforce an automated account lockout for 15 minutes following 5 consecutive failed login attempts.",
    "Mitigates automated brute-force credential stuffing while providing legitimate users with account recovery.",
    true
  ));

  // 4.2 Subsystem 2: Health Metrics & Body Tracking
  elements.push(createHeading2("4.2", "Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createRequirement(
    "FHub-UR-2.1",
    "allow authenticated users to log their daily body weight with physiological boundary validation between 30.0 kg and 350.0 kg (66 lb to 770 lb), ensuring that logging an entry on a date with an existing record updates and overwrites the prior record rather than creating duplicates.",
    "Prevents mathematical skew in trend graphs while permitting legitimate corrections.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-2.2",
    "automatically convert weight entries between metric (kilograms) and imperial (pounds) units based on active user preferences without corrupting underlying canonical base-unit storage.",
    "Accommodates international user demographics with differing regional measurement standards.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-2.3",
    "record dated body circumference measurements with anatomically realistic per-site validation boundaries: Neck (25-60 cm), Chest (60-180 cm), Waist (50-200 cm), Hips (60-200 cm), Biceps (20-65 cm), Thighs (35-100 cm), and Calves (25-65 cm).",
    "Prevents erroneous data entry while providing lifters with comprehensive body composition tracking.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-2.4",
    "generate dynamic SVG line charts for weight and circumference trends, featuring a calibrated vertical axis zoomed to the user's data range, explicit date markers, and selectable 30-day, 90-day, and all-time filter horizons.",
    "Delivers rapid, visually clear progress visualization without relying on external third-party chart dependencies.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-2.5",
    "enable users to formulate quantified fitness goals (e.g. Target Body Weight, Weekly Workout Frequency) and visually display percentage completion progress bars.",
    "Enhances user adherence and motivation through tangible goal tracking.",
    true
  ));

  // 4.3 Subsystem 3: Daily Food Logging & Nutrition Tracking
  elements.push(createHeading2("4.3", "Daily Food Logging & Macronutrient Tracking"));
  elements.push(createRequirement(
    "FHub-UR-3.1",
    "allow trainees to log consumed daily food items categorized by meal periods (Breakfast, Lunch, Dinner, Snacks), specifying food item name, serving size, calories (kcal), and macronutrient quantities (Protein, Carbohydrates, and Dietary Fat in grams).",
    "Enables trainees to actively record nutritional intake to complement training regimens.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-3.2",
    "display a real-time daily nutrition dashboard summarizing total consumed calories and macronutrient splits against prescribed daily targets with color-coded progress bars.",
    "Provides immediate visual feedback regarding dietary adherence.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-3.3",
    "allow users to edit, correct, or delete previously logged food entries, maintaining an auditable chronological food diary accessible across date ranges.",
    "Permits users to rectify logging errors and review past nutritional patterns.",
    true
  ));

  // 4.4 Subsystem 4: Exercise Catalog & Interactive Workout Session Engine
  elements.push(createHeading2("4.4", "Exercise Catalog & Interactive Workout Session Engine"));
  elements.push(createRequirement(
    "FHub-UR-4.1",
    "provide a searchable exercise catalog filterable by primary muscle group (Chest, Back, Legs, Shoulders, Arms, Core), required equipment (Barbell, Dumbbell, Cable, Bodyweight), and difficulty level.",
    "Allows users to rapidly construct workout routines tailored to available equipment.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-4.2",
    "allow solo trainees to build, name, and save personalized workout routines composed of selected exercises, target sets, rep ranges, and intended rest intervals.",
    "Supports self-guided trainees who do not employ a personal coach.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-4.3",
    "provide an active workout session runner that tracks completed sets, target repetitions, actual repetitions, resistance weight, and allows recording an optional Rating of Perceived Exertion (RPE on a 1-10 scale).",
    "Replaces manual gym notebooks with an interactive digital workout logger.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-4.4",
    "execute an automated countdown rest timer upon completion of each workout set, emitting an audible alert chime and high-contrast visual display when the rest window elapses.",
    "Ensures lifters maintain physiologically optimal rest intervals between heavy resistance sets.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-4.5",
    "support full offline workout execution, durably caching active workout drafts, set logs, and rest timers in client IndexedDB storage, and automatically synchronizing records with backend services once network connectivity is re-established.",
    "Prevents data loss during mobile gym signal drops or transient browser interruptions.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-4.6",
    "record completed workout sessions into the user's permanent training history, calculating total tonnage lifted and identifying personal record (PR) milestones.",
    "Supports the physiological principle of progressive overload by quantifying cumulative workout volume.",
    true
  ));

  // 4.5 Subsystem 5: Professional Coaching & Nutritionist Portal ("Pro Portal")
  elements.push(createHeading2("4.5", "Professional Coaching & Nutritionist Portal ('Pro Portal')"));
  elements.push(createRequirement(
    "FHub-UR-5.1",
    "require professional applicants to submit verifiable credentials, accredited certification IDs, and specialized service classifications (Coach, Nutritionist, or Dual).",
    "Guarantees that only legitimate, certified practitioners are authorized to prescribe training and nutrition programs to trainees.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-5.2",
    "provide a coach-client linking lifecycle allowing trainees to browse certified professional profiles, submit coaching requests, and establish an active coaching relationship upon professional acceptance, with either party retaining the right to terminate the relationship.",
    "Provides a formal, transparent protocol for client acquisition and engagement.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-5.3",
    "enable coaches to construct multi-day workout split templates and directly assign them to designated client profiles.",
    "Streamlines the dissemination of customized training programming.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-5.4",
    "enable nutritionists to calculate total daily energy expenditure (TDEE), configure target caloric thresholds, and assign specific macronutrient ratios (Protein, Carbohydrate, Fat splits) to client profiles.",
    "Ensures precision dietary guidance tailored to each client's metabolic profile and body composition goals.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-5.5",
    "restrict professional access to trainee weight and measurement charts based on explicit trainee opt-in consent, displaying anonymized compliance indicators if consent is withheld.",
    "Upholds trainee privacy ethics and regulatory standards.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-5.6",
    "generate client adherence alerts for coaches when an assigned trainee fails to log scheduled workouts or dietary entries for three consecutive days.",
    "Permits proactive coach intervention to restore client engagement.",
    false
  ));

  // 4.6 Subsystem 6: Community Hub & Social Collaboration
  elements.push(createHeading2("4.6", "Community Hub & Social Collaboration"));
  elements.push(createRequirement(
    "FHub-UR-6.1",
    "provide an interactive community feed where authenticated users can publish text posts, share completed workout summaries, and attach images.",
    "Builds an encouraging social ecosystem that boosts long-term platform retention.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-6.2",
    "allow community members to interact with posts via likes, threaded comments, and categorized topic tags (#Hypertrophy, #FatLoss, #MealPrep).",
    "Facilitates peer discovery and community knowledge sharing.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-6.3",
    "provide an explicit 'Report Content' mechanism allowing users to flag abusive, misleading, or spam posts directly to the administrative moderation queue.",
    "Maintains a respectful, safe, and spam-free environment for all users.",
    true
  ));

  // 4.7 Subsystem 7: AI Fitness Assistant & System Notifications
  elements.push(createHeading2("4.7", "AI Fitness Assistant & Notification Engine"));
  elements.push(createRequirement(
    "FHub-UR-7.1",
    "provide a floating conversational assistant widget accessible from all authenticated pages to answer exercise form, macronutrient, and navigation queries.",
    "Offers instantaneous assistance to users during workouts or dietary planning without leaving the page.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-7.2",
    "programmatically display a prominent medical disclaimer stating that AI responses constitute educational suggestions and do not substitute for licensed medical or clinical advice.",
    "Guarantees legal compliance and protects user health safety.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-7.3",
    "provide in-app and email notifications alerting users to routine assignments, coaching request decisions, missed workout reminders, and community replies.",
    "Maintains continuous communication and engagement across the platform ecosystem.",
    true
  ));

  // 4.8 Subsystem 8: Administrative Governance & Content Moderation
  elements.push(createHeading2("4.8", "Administrative Governance & Content Moderation"));
  elements.push(createRequirement(
    "FHub-UR-8.1",
    "provide administrators with a consolidated user management dashboard to search, inspect, suspend, or reactivate user accounts.",
    "Empowers staff to enforce terms of service and protect the community from malicious actors.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-8.2",
    "provide an administrative approval queue for reviewing professional licensing submissions, allowing admins to approve, request further documents, or reject applicant credentials.",
    "Ensures that only vetted professionals are granted access to prescribe regimens on the platform.",
    true
  ));
  elements.push(createRequirement(
    "FHub-UR-8.3",
    "maintain an immutable, append-only security audit log recording administrative actions, account suspensions, and role escalations.",
    "Provides traceability and accountability for regulatory oversight.",
    true
  ));

  // ==========================================
  // SECTION 5: SYSTEM REQUIREMENTS (Structured Specifications, Decision Tables, Scenarios & Use Cases)
  // ==========================================
  elements.push(createHeading1("5", "System Requirements", true));

  elements.push(createParagraph(
    "System Requirements provide a detailed, technical specification of the software functions, operational constraints, and computational models that software engineers must implement. This section formalizes core platform functions using standard structured specification techniques: Form-Based Specifications (Slide 50-52), Tabular Decision Specifications (Slide 53-54), User Scenarios (Slide 39-41), Use Case Specifications (Slide 55-56), and a Requirements Traceability Matrix (Slide 64)."
  ));

  // 5.1 Form-based Structured Specifications
  elements.push(createHeading2("5.1", "Structured Form-Based Specifications"));
  elements.push(createParagraph("The following form-based specifications formalize core data-entry and prescription workflows:"));

  elements.push(createHeading3("5.1.1", "Structured Specification: Log Daily Body Weight & Compute Trend Analytics"));
  const spec1 = {
    "Function": "FitHub/Tracking/HGAS/5.1.1: Log Daily Body Weight & Compute Trend Analytics",
    "Description": "Records a daily body weight measurement for an authenticated trainee, updates user metrics, computes rolling 7-day average, and recalculates SVG chart vector coordinates.",
    "Inputs": "Target user identifier (UID), date of measurement (ISO 8601), weight value (positive float), unit flag (kg or lb), optional textual note (max 200 chars).",
    "Source": "Client Dashboard input form submitted by authenticated trainee.",
    "Outputs": "Updated weight history array, 7-day moving average float, percentage change from initial baseline, SVG path definition coordinates.",
    "Destination": "Durable client IndexedDB storage, synchronized asynchronously to backend relational database, and Profile SVG chart DOM node.",
    "Action": "1. Verify user authentication session.\n2. Convert entered weight to canonical kilograms if input unit is lb (kg = lb * 0.45359237).\n3. Validate that weight is within physiologically plausible limits (30.0 kg to 350.0 kg / 66.0 lb to 770.0 lb).\n4. Check if an entry already exists for the specified date. If exists, prompt user to overwrite (replacing existing record) or cancel.\n5. Commit record to local IndexedDB and dispatch background API sync.\n6. Re-index chronological dataset and recalculate 7-day rolling average.\n7. Recompute SVG coordinate scale and polyline path.\n8. Emit success confirmation to user interface.",
    "Requires": "Authenticated trainee profile; active browser DOM; IndexedDB support.",
    "Pre-condition": "User must be authenticated. Form input must contain valid numeric date and weight within limits.",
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

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.1.3", "Structured Specification: Log Daily Food Item Intake"));
  const spec3 = {
    "Function": "FitHub/Nutrition/NTS/5.1.3: Log Daily Food Item Intake",
    "Description": "Records an individual meal consumption event, tallies daily caloric and macronutrient totals, and compares intake against prescribed targets.",
    "Inputs": "Trainee ID (TID), date (ISO 8601), meal period (Breakfast / Lunch / Dinner / Snack), food item name (string), serving size (string), calories (int kcal >= 0), protein (float g >= 0), carbs (float g >= 0), fat (float g >= 0).",
    "Source": "Nutrition Tracker meal entry form submitted by Trainee.",
    "Outputs": "Updated daily food diary list, cumulative daily consumed totals, remaining macro/caloric budget.",
    "Destination": "Client IndexedDB and backend nutrition diary database.",
    "Action": "1. Verify trainee session authentication.\n2. Validate that numeric inputs (calories, protein, carbs, fat) are non-negative.\n3. Store food item record indexed under TID and date.\n4. Compute day totals: Sum(Calories), Sum(Protein), Sum(Carbs), Sum(Fat).\n5. Retrieve active prescribed nutrition plan targets for the user.\n6. Calculate remaining delta: Target - Consumed for calories and each macro.\n7. Update dashboard progress bars in real time.",
    "Requires": "Active trainee account; local IndexedDB availability.",
    "Pre-condition": "Valid food name and non-negative numeric macro quantities entered.",
    "Post-condition": "Entry appended to meal period; progress meters updated.",
    "Side effects": "Triggers alert if total consumed calories exceed prescribed ceiling by > 20%."
  };
  elements.push(createFormBasedSpec(spec3));

  // 5.2 Tabular Specifications
  elements.push(createHeading2("5.2", "Tabular Decision Specifications"));
  elements.push(createParagraph(
    "Tabular decision specifications define complex algorithmic logic and alternative courses of action across mutually exclusive and collectively exhaustive (MECE) input conditions."
  ));

  elements.push(createHeading3("5.2.1", "Tabular Computation: Daily Caloric Target & Macronutrient Split Determination"));
  elements.push(createParagraph(
    "The table below formalizes the baseline nutrition calculation logic executed by the AI Assistant and Pro Portal based on trainee goals and Mifflin-St Jeor activity multipliers. The calorie safety floor (minimum 1,200 kcal for biological females, 1,500 kcal for biological males) applies universally across all deficit conditions:"
  ));

  const macroHeaders = ["Trainee Goal", "Physical Activity Level (PAL Multiplier)", "Caloric Intake Computation (TDEE Offset)", "Macronutrient Allocation Rule"];
  const macroRows = [
    [
      "Fat Loss / Cut",
      "Sedentary (PAL <= 1.2)\nLightly Active (1.2 < PAL <= 1.375)",
      "Target = Max(TDEE - 500 kcal, SafetyFloor)\n[SafetyFloor: 1200 kcal female / 1500 kcal male]",
      "Protein: 2.0 g/kg bodyweight (Preserve lean mass)\nDietary Fat: 25% of target calories\nCarbohydrates: Remaining caloric balance"
    ],
    [
      "Fat Loss / Cut",
      "Moderately Active (1.375 < PAL <= 1.55)\nVery Active (1.55 < PAL <= 1.725)\nExtremely Active (PAL > 1.725)",
      "Target = Max(TDEE - 400 kcal, SafetyFloor)\n[SafetyFloor: 1200 kcal female / 1500 kcal male]",
      "Protein: 2.0 g/kg bodyweight\nDietary Fat: 25% of target calories\nCarbohydrates: Remaining caloric balance"
    ],
    [
      "Maintenance / Recomposition",
      "Any Activity Level (PAL > 1.0)",
      "Target = TDEE ± 0 kcal\n(Energy Balance)",
      "Protein: 1.8 g/kg bodyweight\nDietary Fat: 30% of target calories\nCarbohydrates: Remaining caloric balance"
    ],
    [
      "Hypertrophy / Muscle Gain",
      "Moderately Active to Extremely Active\n(PAL > 1.375)",
      "Target = TDEE + 350 kcal\n(Lean hypercaloric surplus)",
      "Protein: 2.2 g/kg bodyweight\nDietary Fat: 20% of target calories\nCarbohydrates: Remaining caloric balance (surplus fuel)"
    ],
    [
      "Endurance Performance",
      "Very Active to Extremely Active\n(PAL > 1.55)",
      "Target = TDEE ± 0 kcal\n(High-flux energy balance)",
      "Protein: 1.4 g/kg bodyweight\nDietary Fat: 20% of target calories\nCarbohydrates: Remaining caloric balance (60%+ for glycogen)"
    ]
  ];
  elements.push(createStyledTable(macroHeaders, macroRows, [18, 26, 26, 30]));

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.2.2", "Tabular Computation: Progressive Overload & Load Progression Logic"));
  elements.push(createParagraph(
    "The workout engine evaluates completed exercise sets to formulate load recommendations for subsequent sessions based on Rep Completion Rate and Perceived Exertion (RPE):"
  ));
  elements.push(createParagraph(
    "Rep Completion Rate is defined mathematically as: Completion Rate = (Total Reps Completed / Total Reps Scheduled) * 100%."
  ));

  const overloadHeaders = ["Rep Completion Rate", "Set Perceived Exertion (RPE)", "Automated Load Recommendation", "Engine UI Notification"];
  const overloadRows = [
    [
      "Completion Rate >= 100%\n(All target reps achieved)",
      "RPE <= 8.0\n(2+ reps in reserve)",
      "Increase resistance load by +2.5 kg (+5 lb) for upper-body movements; +5.0 kg (+10 lb) for lower-body movements.",
      "Displays green badge: 'Target achieved with reserve. Load increased for next session.'"
    ],
    [
      "Completion Rate >= 100%\n(All target reps achieved)",
      "RPE > 8.0\n(Near maximal exertion)",
      "Maintain current resistance load. Focus on technical consolidation and repetition quality.",
      "Displays blue badge: 'Target achieved at high intensity. Maintain current weight next session.'"
    ],
    [
      "80.0% <= Completion Rate < 100.0%\n(Minor volume shortfall)",
      "Any recorded RPE (1.0 to 10.0)",
      "Maintain current resistance load. Re-attempt target volume prior to advancing load.",
      "Displays amber badge: 'Volume near target. Hold load steady to master reps.'"
    ],
    [
      "Completion Rate < 80.0%\n(Substantial volume failure)",
      "Any recorded RPE (1.0 to 10.0)",
      "Deload recommendation: reduce resistance load by -10.0% to restore technical form and fatigue management.",
      "Displays purple badge: 'Deload recommended. Load adjusted down by 10% for recovery.'"
    ]
  ];
  elements.push(createStyledTable(overloadHeaders, overloadRows, [24, 20, 28, 28]));

  // 5.3 Operational Scenarios & User Stories
  elements.push(createHeading2("5.3", "Operational Scenarios and User Stories"));
  elements.push(createParagraph(
    "User stories and scenarios ground abstract technical requirements in real-life operational situations that stakeholders can directly inspect and validate."
  ));

  elements.push(createHeading3("5.3.1", "Operational Scenario: Executing an Active Push-Day Workout Session"));
  const scenario1 = {
    "INITIAL ASSUMPTION": "Trainee 'Alex' is authenticated on a mobile device at `/exercises/session?id=push-day` inside a training facility. The device audio is unmuted and IndexedDB storage is available.",
    "NORMAL FLOW OF EVENTS": "1. Alex taps 'Start Workout Session'. The master workout timer initializes and loads Exercise 1: 'Barbell Incline Bench Press (Target: 4 sets x 10 reps @ 75 kg)'.\n2. Alex performs Set 1, completes 10 reps, enters RPE 8, and taps the checkmark button next to Set 1.\n3. The system records Set 1 (750 kg volume) into local IndexedDB and starts a 90-second countdown rest timer displayed in large high-contrast numerals.\n4. When the countdown reaches 00:00, the system emits an audible Web Audio chime and activates the Set 2 input card.\n5. Alex completes the remaining sets across all 4 scheduled exercises in the routine (Incline Bench: 4x10 @ 75kg = 3,000 kg; DB Shoulder Press: 4x10 @ 40kg total = 1,600 kg; Cable Flyes: 3x12 @ 30kg = 1,080 kg; Tricep Pushdowns: 3x12 @ 25kg = 900 kg).\n6. Alex taps 'Finish Workout'. The system calculates exact cumulative volume (6,580 kg) and workout duration (48 min).\n7. Alex taps 'Save Workout'. The session commits to IndexedDB, dispatches to the server, and redirects to the Profile Overview dashboard.",
    "WHAT CAN GO WRONG": "• Network disconnection occurs: The session continues seamlessly in offline mode using client IndexedDB; a status indicator displays 'Offline Mode - Session Cached Locally'.\n• Accidental tab closure: Upon reopening the session URL, the system detects the active draft in IndexedDB and prompts: 'Active workout in progress detected (Elapsed: 22:15). Resume session?' Alex taps Resume with zero data loss.\n• Invalid input: Alex accidentally enters a negative load value (-75 kg); the input field rejects the entry with an inline validation warning.",
    "OTHER CONCURRENT ACTIVITIES": "Background auto-save executes every 15 seconds to persist active workout state to IndexedDB; rest timer chime plays through standard Web Audio API without muting device playback.",
    "SYSTEM STATE ON COMPLETION": "The workout session is committed to persistent workout history. The user's weekly workout frequency counter increments by 1. Alex is redirected to the Profile Overview dashboard showing updated statistics."
  };
  elements.push(createFormBasedSpec(scenario1));

  elements.push(createSpacer(12));

  elements.push(createHeading3("5.3.2", "Decomposed User Stories (Extreme Programming Alignment)"));
  elements.push(createParagraph(
    "In accordance with Extreme Programming (XP) practices, key user stories are decomposed into engineering tasks with effort-hour estimates:"
  ));

  elements.push(createBullet("User Story US-01 (Professional Workout Prescription):", "\"As a certified Coach, I want to construct a personalized weekly workout split for my assigned trainee, so that they have structured training guidance tailored to their athletic goals.\""));
  elements.push(createSubBullet("Task 1.1:", "Design multi-day routine builder UI with exercise search, target set/rep, and rest input controls (6 hours)."));
  elements.push(createSubBullet("Task 1.2:", "Develop backend routine persistence schema linking RoutineTemplate to TraineeProfile with validation (5 hours)."));
  elements.push(createSubBullet("Task 1.3:", "Implement automated client dashboard notification upon routine assignment (3 hours)."));
  elements.push(createSubBullet("Task 1.4:", "Develop unit tests verifying that unassigned trainees cannot read another user's assigned routine (4 hours)."));

  elements.push(createBullet("User Story US-02 (Trainee Daily Meal Logging):", "\"As a trainee, I want to log my consumed meals and compare them against my assigned macronutrient targets, so that I can maintain dietary consistency.\""));
  elements.push(createSubBullet("Task 2.1:", "Construct meal logging UI supporting breakfast, lunch, dinner, and snack entries with macro inputs (5 hours)."));
  elements.push(createSubBullet("Task 2.2:", "Develop client-side nutrition tallying algorithm computing consumed totals against target deltas (4 hours)."));
  elements.push(createSubBullet("Task 2.3:", "Build backend REST endpoints for creating, editing, and deleting food diary entries (4 hours)."));
  elements.push(createSubBullet("Task 2.4:", "Write automated unit tests verifying that caloric and macro tallies handle zero and fractional inputs accurately (3 hours)."));

  elements.push(createBullet("User Story US-03 (Offline-Resilient Session Execution):", "\"As a gym trainee, I want my active workout session to persist locally if I lose internet connectivity, so that my logged sets and timer progress are never lost.\""));
  elements.push(createSubBullet("Task 3.1:", "Implement IndexedDB wrapper service managing active workout session state (7 hours)."));
  elements.push(createSubBullet("Task 3.2:", "Build background sync manager that detects online events and dispatches queued sessions to backend (5 hours)."));
  elements.push(createSubBullet("Task 3.3:", "Implement 'Resume Active Session' modal detecting incomplete cached workouts on page mount (3 hours)."));
  elements.push(createSubBullet("Task 3.4:", "Execute automated crash-recovery tests simulating browser process kills during active sessions (4 hours)."));

  // 5.4 Use Case Modeling
  elements.push(createHeading2("5.4", "Use Case Modeling & Interaction Matrix"));
  elements.push(createParagraph("The matrix below specifies the core system use cases, participating actors, preconditions, and postconditions:"));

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
      "Log Consumed Food Items",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee selects meal period; inputs food name and macro quantities; system tallies daily totals and updates target comparison meters.",
      "Food item persisted; remaining caloric budget recalculated."
    ],
    [
      "UC-04",
      "Execute Active Workout Session",
      "Trainee",
      "Exercise routine selected.",
      "Trainee launches session; logs sets, reps, and RPE; rest timer alerts lifter; completion summary saved to IndexedDB and synchronized.",
      "Workout session logged to history; volume tonnage recorded."
    ],
    [
      "UC-05",
      "Formulate & Assign Nutrition Plan",
      "Sports Nutritionist",
      "Nutritionist verified; client assigned.",
      "Nutritionist accesses client profile; calculates caloric target; configures macro percentages; clicks assign.",
      "Plan active on client dashboard; client notified."
    ],
    [
      "UC-06",
      "Request Coaching Relationship",
      "Trainee",
      "Trainee authenticated; coach listed.",
      "Trainee browses coach profile; clicks 'Request Coaching'; coach receives notification; coach accepts; coaching link created.",
      "Client added to coach roster; shared access initialized with consent."
    ],
    [
      "UC-07",
      "Moderate Community Content",
      "Platform Administrator",
      "Admin is authenticated.",
      "Admin opens `/admin/reports`; reviews flagged post; selects action (Dismiss / Delete Post / Ban User).",
      "Flagged post removed; audit log entry recorded."
    ]
  ];
  elements.push(createStyledTable(ucHeaders, ucRows, [10, 18, 14, 16, 26, 16]));

  // 5.5 Requirements Traceability Matrix
  elements.push(createHeading2("5.5", "Requirements Traceability Matrix (RTM)"));
  elements.push(createParagraph(
    "To satisfy verification and traceability requirements (Slide 64), the RTM connects User Requirements to System Specifications, Use Cases, and Verification Test Suites:"
  ));

  const rtmHeaders = ["User Requirement", "System Specification", "Primary Use Case", "Verification Test Suite"];
  const rtmRows = [
    ["FHub-UR-1.1 to 1.3 (Registration & Auth)", "Form Spec 5.1.1 / RBAC Filter", "UC-01 (Authenticate)", "TC-AUTH-01 (PBKDF2 Hash & Role Provisioning)"],
    ["FHub-UR-1.6 (Lockout & Reset)", "Security Controller", "UC-01 (Authenticate)", "TC-AUTH-02 (5-Fail Lockout & Token Expiry)"],
    ["FHub-UR-2.1 to 2.4 (Weight & Metrics)", "Form Spec 5.1.1 (Weight & Trends)", "UC-02 (Log Metrics)", "TC-METRIC-01 (Boundary Check & Overwrite Logic)"],
    ["FHub-UR-3.1 to 3.3 (Food Logging)", "Form Spec 5.1.3 (Food Intake)", "UC-03 (Log Food)", "TC-NUTRI-01 (Macro Summation & Target Comparison)"],
    ["FHub-UR-4.3 to 4.5 (Live Workout)", "Form Spec 5.1.1 / Table 5.2.2", "UC-04 (Execute Workout)", "TC-WORKOUT-01 (IndexedDB Cache & Rest Timer Audio)"],
    ["FHub-UR-5.2 (Coach-Client Link)", "Coaching Controller", "UC-06 (Request Coach)", "TC-PRO-01 (Invitation Lifecycle & Consent Gating)"],
    ["FHub-UR-5.4 (Nutrition Plan)", "Form Spec 5.1.2 / Table 5.2.1", "UC-05 (Assign Nutrition)", "TC-NUTRI-02 (Calorie Floor & Macro Gram Math)"],
    ["FHub-UR-8.1 to 8.3 (Admin & Moderation)", "Audit Logging Service", "UC-07 (Moderate Content)", "TC-ADMIN-01 (Report Resolution & Append-Only Log)"]
  ];
  elements.push(createStyledTable(rtmHeaders, rtmRows, [24, 26, 22, 28]));

  // ==========================================
  // SECTION 6: NON-FUNCTIONAL REQUIREMENTS
  // ==========================================
  elements.push(createHeading1("6", "Non-functional Requirements", true));

  elements.push(createParagraph(
    "Non-functional requirements specify operational constraints, performance properties, and regulatory boundaries governing the system. As established in requirements engineering theory, non-functional requirements apply across the entire architecture and are often more critical than individual functional capabilities: failure to satisfy them renders the system unviable."
  ));

  elements.push(createHeading2("6.1", "Product Requirements"));
  elements.push(createParagraph("Product requirements define how the operational software product behaves regarding speed, space, dependability, and human usability."));

  elements.push(createHeading3("6.1.1", "Speed and Performance Requirements"));
  elements.push(createRequirement(
    "FHub-NFR-1.1",
    "render initial application page shells and achieve Time to Interactive (TTI) within 1.5 seconds on standard broadband connections (>= 10 Mbps).",
    "Fast page load times minimize user bounce rate and maximize engagement.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.2",
    "respond to all REST API queries (weight logs, food diary updates, exercise filtering) within a 95th percentile latency of 300 milliseconds under standard server loads.",
    "Ensures instantaneous responsiveness during interactive workout tracking.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.3",
    "render and update dynamic SVG weight and measurement charts within 100 milliseconds upon filtering horizon toggles (30d, 90d, All-time).",
    "Guarantees seamless, flicker-free client interaction.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-1.4",
    "sustain a backend transaction throughput of at least 250 requests per second during peak gym operational hours (06:00 - 09:00 and 17:00 - 21:00).",
    "Prevents system throttling during peak morning and evening workout periods.",
    true
  ));

  elements.push(createHeading3("6.1.2", "Space and Storage Requirements"));
  elements.push(createRequirement(
    "FHub-NFR-2.1",
    "restrict client-side IndexedDB and session cache memory footprint to less than 15.0 Megabytes per browser session.",
    "Guarantees fluid performance on low-memory mobile devices without exhausting tab storage.",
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
    "To satisfy verifiability criteria, human usability goals are defined with quantifiable, testable metrics:"
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.1",
    "enable a novice trainee without prior orientation to complete registration, navigate to the workout tracker, and successfully log their first workout set within 3.0 minutes of initial platform access.",
    "Verifiable usability metric directly testable during user acceptance testing.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.2",
    "maintain an operational user error rate of fewer than 1.0 user error per hour of active session use among trained users, where a user error is formally defined as an unassisted action resulting in a client-side form validation rejection or navigation to an unintended view followed by an immediate reversal within 5 seconds.",
    "Ensures UI controls and validation prompts prevent user confusion.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-3.3",
    "comply with Web Content Accessibility Guidelines (WCAG 2.1 Level AA), providing a minimum color contrast ratio of 4.5:1 for standard text and full keyboard navigability for dashboard tabs.",
    "Guarantees accessibility for visually impaired individuals and assistive technology users.",
    true
  ));

  elements.push(createHeading3("6.1.4", "Reliability, Availability & Recovery"));
  elements.push(createRequirement(
    "FHub-NFR-4.1",
    "maintain a system availability of at least 99.9% uptime throughout the calendar year, excluding scheduled off-peak maintenance windows.",
    "Unavailability during peak gym hours disrupts real-time workout tracking.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-4.2",
    "achieve a Mean Time Between Failures (MTBF) of at least 1,000 operating hours and a Rate of Failure Occurrence (ROCOF) of no more than 1.0 failure per 1,000 operational hours.",
    "Maintains mathematically consistent, high platform dependability.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-4.3",
    "preserve at least 99.5% of locally completed workout set entries across unexpected browser tab closures or connectivity interruptions through durable IndexedDB state caching, verified through simulated process-termination crash tests.",
    "Protects user effort and data integrity against transient browser crashes.",
    true
  ));

  elements.push(createHeading3("6.1.5", "Portability and Cross-Platform Compatibility"));
  elements.push(createRequirement(
    "FHub-NFR-5.1",
    "render identically across major desktop and mobile web browsers, including Google Chrome (v100+), Mozilla Firefox (v100+), Apple Safari (v15+), and Microsoft Edge (v100+).",
    "Ensures broad cross-platform reach without proprietary platform lock-in.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-5.2",
    "fully adapt layout presentation across viewport resolutions ranging from 375x667 pixels (mobile smartphones) to 3840x2160 pixels (4K desktop monitors) utilizing responsive fluid grid structures.",
    "Guarantees seamless user experience across mobile phones in the gym and desktop computers at home.",
    true
  ));

  elements.push(createHeading2("6.2", "Organisational Requirements"));
  elements.push(createParagraph(
    "Organisational requirements arise from development policies, engineering methodologies, and implementation constraints."
  ));

  elements.push(createHeading3("6.2.1", "Development Process & Agile Practices"));
  elements.push(createRequirement(
    "FHub-NFR-6.1",
    "operate under an Extreme Programming (XP) and Scrum development methodology, executing in two-week timeboxed sprints with prioritized product backlog grooming, daily 15-minute scrums, and sprint review retrospectives.",
    "Ensures rapid delivery of tangible, potentially shippable product increments.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "FHub-NFR-6.2",
    "mandate Test-Driven Development (TDD) for all algorithmic calculations (caloric targets, TDEE, weight unit conversions, and progressive overload metrics), requiring automated unit tests to pass before merging code.",
    "Prevents mathematical calculation defects from entering production releases.",
    true,
    "The development team"
  ));
  elements.push(createRequirement(
    "FHub-NFR-6.3",
    "conduct continuous code refactoring during every sprint cycle to eliminate duplicate logic, streamline component hierarchies, and maintain codebase clarity.",
    "Prevents architectural debt accumulation and facilitates long-term software maintainability.",
    true,
    "The development team"
  ));

  elements.push(createHeading3("6.2.2", "Imposed Implementation Constraints"));
  elements.push(createCallout(
    "Implementation Constraints Notice",
    "The technologies specified below are imposed design constraints stemming from the project's institutional architecture baseline. While software engineering principles prioritize WHAT over HOW, these constraints are formally documented to ensure architectural coherence across distributed development teams."
  ));
  elements.push(createRequirement(
    "FHub-NFR-7.1",
    "be constructed with the frontend presentation layer implemented in modern modular React (JSX) utilizing Vite build tooling, modular CSS, and Bootstrap theme integration, strictly prohibiting unsafe innerHTML injection.",
    "Enforces component modularity, rapid hot-module replacement, and design system consistency.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-7.2",
    "be constructed with backend services implemented in Python utilizing the Django REST Framework, structured as a modular monolith organized into isolated domain applications.",
    "Maintains clear separation of concerns and facilitates independent module maintenance.",
    true
  ));

  elements.push(createHeading2("6.3", "External Requirements"));
  elements.push(createParagraph("External requirements arise from regulatory legislation, safety, and ethical concerns outside the development team."));

  elements.push(createHeading3("6.3.1", "Security, Privacy & Legislative Compliance"));
  elements.push(createRequirement(
    "FHub-NFR-8.1",
    "enforce end-to-end data encryption in transit via TLS 1.3 for all HTTP communications and apply AES-256 encryption at rest for sensitive health records.",
    "Protects private user physiological data against unauthorized eavesdropping and interception.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-8.2",
    "comply with general data protection regulations (GDPR), providing users with automated self-service capabilities to export all personal training/nutrition records and irrevocably delete their account.",
    "Satisfies statutory right-to-data-portability and right-to-be-forgotten legal mandates.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-8.3",
    "integrate payment processing through PCI-DSS Level 1 compliant payment gateways (e.g., Stripe API), strictly prohibiting the storage of raw credit card numbers or security CVVs on FitHub servers.",
    "Protects user financial data and complies with international payment industry standards.",
    true
  ));

  elements.push(createHeading3("6.3.2", "Ethical Guidelines & Medical Disclaimers"));
  elements.push(createRequirement(
    "FHub-NFR-9.1",
    "prominently display an explicit, unskippable health disclaimer during user onboarding stating that FitHub exercise routines and nutritional advice constitute fitness guidance and do not represent clinical medical treatment or medical diagnosis.",
    "Protects platform owners from legal liability and prevents users from treating fitness advice as medical prescriptions.",
    true
  ));
  elements.push(createRequirement(
    "FHub-NFR-9.2",
    "require explicit user opt-in consent before sharing personal body weight or measurement trends with an assigned professional coach or nutritionist.",
    "Upholds patient and trainee privacy ethics regarding personal bodily data.",
    true
  ));

  // 6.4 Metrics Verification Matrix (Matching Slide 26)
  elements.push(createHeading2("6.4", "Metrics for Specifying Non-functional Requirements"));
  elements.push(createParagraph(
    "The following verification matrix synthesizes FitHub's non-functional criteria directly mapped to standard software engineering metrics:"
  ));

  const metricHeaders = ["Property", "Measure", "FitHub Target Requirement", "Verification Method"];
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
      "Client IndexedDB and cache memory < 15.0 MB",
      "Memory leak profiling via browser memory heap snapshots."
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
      "Operational user error rate < 1.0 error per hour of active use",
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
      "MTBF >= 1,000 continuous operating hours",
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
      ">= 99.5% active workout preservation across browser crashes",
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
    "Document Sign-off and Requirements Validation",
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
