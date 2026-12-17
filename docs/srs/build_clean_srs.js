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
    spacing: { before: breakBefore ? 100 : 220, after: 90 },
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
    spacing: { before: 140, after: 50 },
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
    spacing: { before: 100, after: 35 },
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
    spacing: { before: options.spaceBefore || 20, after: options.spaceAfter || 50, line: 235 },
    alignment: options.alignment || AlignmentType.LEFT,
    children: children
  });
}

function createBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 15, after: 25, line: 220 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 20, color: boldPrefix ? COLOR_SECONDARY : COLOR_TEXT }),
      new TextRun({ text: bodyText, font: FONT, size: 20, color: COLOR_TEXT })
    ]
  });
}

function createSubBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 1 },
    spacing: { before: 10, after: 20, line: 215 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 19, color: COLOR_MUTED }),
      new TextRun({ text: bodyText, font: FONT, size: 19, color: COLOR_TEXT })
    ]
  });
}

function createRequirement(id, requirementText, rationaleText, isMandatory = true, subject = "The system") {
  return new Paragraph({
    spacing: { before: 30, after: 30, line: 225 },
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
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 20, color: COLOR_PRIMARY },
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 20 },
        children: [new TextRun({ text: title, bold: true, color: COLOR_PRIMARY, font: FONT, size: 20 })]
      }),
      new Paragraph({
        spacing: { before: 0, after: 0, line: 225 },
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

function createLinkedFeatureBox(featureNum, featureName, userReqId, userReqText) {
  const cell = new TableCell({
    width: { size: 100, type: WidthType.PERCENTAGE },
    shading: { fill: "F0F7FF", type: ShadingType.CLEAR },
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_SECONDARY },
      top: { style: BorderStyle.SINGLE, size: 4, color: "BFDBFE" },
      right: { style: BorderStyle.SINGLE, size: 4, color: "BFDBFE" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "BFDBFE" }
    },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 15 },
        children: [
          new TextRun({ text: `Feature ${featureNum}: ${featureName} `, bold: true, color: COLOR_PRIMARY, font: FONT, size: 20 }),
          new TextRun({ text: `[Linked User Requirement: ${userReqId}]`, bold: true, color: COLOR_SECONDARY, font: FONT, size: 19 })
        ]
      }),
      new Paragraph({
        spacing: { before: 0, after: 0, line: 225 },
        children: [
          new TextRun({ text: "User Service Definition: ", bold: true, color: COLOR_TEXT, font: FONT, size: 19 }),
          new TextRun({ text: userReqText, font: FONT, size: 19, color: COLOR_TEXT, italics: true })
        ]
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
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 6, color: COLOR_PRIMARY },
        bottom: { style: BorderStyle.SINGLE, size: 12, color: COLOR_PRIMARY },
        left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY },
        right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_PRIMARY }
      },
      children: [new Paragraph({
        alignment: AlignmentType.LEFT,
        children: [new TextRun({ text: h, bold: true, color: "FFFFFF", font: FONT, size: 18 })]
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
            spacing: { before: 10, after: 10, line: 210 },
            children: [new TextRun({ text: cellContent, font: FONT, size: 17, color: COLOR_TEXT })]
          })];
        } else if (Array.isArray(cellContent)) {
          cellParagraphs = cellContent;
        }

        return new TableCell({
          width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
          shading: { fill: isEven ? "FFFFFF" : COLOR_BG_ROW_ALT, type: ShadingType.CLEAR },
          margins: { top: 50, bottom: 50, left: 80, right: 80 },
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
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            children: [new TextRun({ text: field, bold: true, color: COLOR_PRIMARY, font: FONT, size: 17 })]
          })]
        }),
        new TableCell({
          width: { size: 76, type: WidthType.PERCENTAGE },
          shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
          margins: { top: 40, bottom: 40, left: 70, right: 70 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            spacing: { before: 10, after: 10, line: 210 },
            children: [new TextRun({ text: val, font: FONT, size: 17, color: COLOR_TEXT })]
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
          margins: { top: 50, bottom: 50, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.num, bold: true, size: 21, font: FONT })]
            })
          ]
        }),
        new TableCell({
          width: { size: 82, type: WidthType.PERCENTAGE },
          margins: { top: 50, bottom: 50, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              spacing: { before: 0, after: 0 },
              children: [
                new TextRun({ text: item.title, bold: true, size: 21, font: FONT })
              ]
            })
          ]
        }),
        new TableCell({
          width: { size: 10, type: WidthType.PERCENTAGE },
          margins: { top: 50, bottom: 50, left: 30, right: 30 },
          borders: { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder },
          children: [
            new Paragraph({
              alignment: AlignmentType.RIGHT,
              spacing: { before: 0, after: 0 },
              children: [new TextRun({ text: item.page, bold: true, size: 21, font: FONT })]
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
    spacing: { before: 140, after: 200 },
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
    { num: "4", title: "User Requirements (Feature Definitions)", page: "7" },
    { num: "5", title: "System Requirements (Feature Explanations & Specifications)", page: "10" },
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
    "This document establishes the official Software Requirements Specification (SRS) for Locked-In, a web-based fitness tracking, professional coaching directory, and community health platform delivered as a full-stack web application. Following software engineering standards (Sommerville, Chapter 4), this specification provides an unambiguous description of implemented system services, operational behavior, and constraints as realized in the current Version 1.0 deliverable."
  ));

  elements.push(createHeading2("1.1", "Purpose and Scope"));
  elements.push(createParagraph(
    "The primary objective of this SRS is to define WHAT services the system delivers to stakeholders, documenting the implemented features of the Locked-In web application. The application is built as a single-page application (SPA) using React with Vite and Bootstrap, backed by a Django REST API that stores all user data in a relational database. This specification serves as the formal baseline for evaluation, testing, and acceptance review."
  ));

  elements.push(createHeading2("1.2", "Document Revision History"));
  const revHeaders = ["Version", "Date", "Author(s)", "Description of Changes"];
  const revRows = [
    ["1.0-draft", "October 15, 2024", "Development Team", "Initial requirements elicitation and natural language draft."],
    ["1.0-final", "October 27, 2024", "Engineering Team", "Formal release: linked User Requirements and System Requirements as feature definitions and detailed technical explanations."],
    ["1.1", "December 17, 2026", "Engineering Team", "Removed the AI Assistant feature, which the team dropped: LI-SR-6.4 deleted and Feature 6 renamed to Community Hub & Social Collaboration."],
    ["1.2", "December 17, 2026", "Engineering Team", "Updated the architecture to match the delivered system: Django REST API with a database, server-side PBKDF2 password hashing, session cookies and CSRF protection."],
    ["1.3", "December 17, 2026", "Engineering Team", "Added LI-SR-2.7 (training summary), LI-SR-4.7 (custom routines), LI-SR-5.7 (coaching plans and subscriptions), LI-SR-5.8 (messaging with files) and LI-SR-6.4 (edit own posts, member profiles); LI-SR-6.3 now also covers reports on member accounts."]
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
    "Physical fitness and health management frequently suffer from fragmented tools: users are forced to juggle disparate applications for workout timing, meal logging, social accountability, and professional discovery. Locked-In provides a unified, web-based fitness ecosystem connecting everyday trainees with certified fitness professionals (personal trainers, strength coaches, and sports nutritionists), supported by a community feed."
  ));

  elements.push(createHeading2("2.2", "System Objectives"));
  elements.push(createParagraph("The core strategic objectives of the Locked-In platform include:"));
  elements.push(createBullet("Holistic Health & Metric Tracking:", "Enable users to log daily body weight with duplicate prevention, record body measurements (height, waist, chest, hips), set quantified fitness goals with progress bars, log daily food intake with macronutrient tracking, and view physiological trends via lightweight client-rendered SVG charts."));
  elements.push(createBullet("Interactive Workout Runner:", "Provide an interactive workout session engine with rest countdown timers, set/rep/weight logging, volume calculation, and personal record (PR) detection, with session data saved to the server."));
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

  elements.push(createHeading2("2.4", "Architecture Baseline: Django Modular Monolith & React SPA"));
  elements.push(createParagraph(
    "Locked-In Version 1.0 is delivered as a single-page application (SPA) built with React (JSX) and the Vite build system, styled with Bootstrap and modular CSS, talking to a REST API built with Django 5.1 and Django REST Framework. The backend is a modular monolith organized into domain applications (accounts, professionals, progress, nutrition, workouts, community, administration) and stores all data in a relational database (SQLite in development). Users sign in with email and password; passwords are hashed on the server with PBKDF2-SHA256, and the signed-in state is kept in a server session cookie protected by a CSRF token. The browser keeps a short-lived copy of the user's data in sessionStorage so pages load instantly, and every change is saved back to the API. Role-Based Access Control (RBAC) is enforced on the server by permission classes (IsProfessional, IsPlatformAdmin) and in the interface by React gate components (AdminGate, ProfessionalGate)."
  ));

  elements.push(createHeading2("2.5", "Definitions, Acronyms, and Abbreviations"));
  const defHeaders = ["Term / Acronym", "Definition & Context in Locked-In"];
  const defRows = [
    ["SRS", "Software Requirements Specification; this official baseline document."],
    ["RBAC", "Role-Based Access Control; security mechanism restricting portal views according to user roles (Trainee, Coach, Nutritionist, Admin)."],
    ["TDD", "Test-Driven Development; writing automated unit tests prior to functional code implementation."],
    ["PBKDF2", "Password-Based Key Derivation Function 2; password hashing algorithm (HMAC-SHA256, 870,000 iterations, unique salt per user) used by Django to store passwords on the server."],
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
  // SECTION 4: USER REQUIREMENTS (FEATURE DEFINITIONS)
  // ==========================================
  elements.push(createHeading1("4", "User Requirements (Feature Definitions)", true));

  elements.push(createParagraph(
    "In accordance with software engineering principles (Sommerville, Chapter 4), requirements are structured into two complementary tiers: User Requirements and System Requirements. User Requirements define WHAT services the system provides from the user perspective (Features). Each User Requirement below represents a primary platform feature, specifying the user persona, operational service, and business goal, and directly links to its detailed technical explanation and system specifications in Section 5."
  ));

  // 4.1 Feature 1
  elements.push(createHeading2("4.1", "Feature 1: User Identity, Authentication & Role Access Control"));
  elements.push(createRequirement(
    "LI-UR-1",
    "provide a secure user registration, authentication, and role-based access control service supporting distinct trainee and certified professional accounts with real-time field validation, secure credential verification, and role-gated navigation.",
    "Guarantees data integrity, access authorization, and security isolation across trainee, professional, and administrative users.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "General Trainee (Alex), Certified Coach (David), Platform Administrator (Nina)."));
  elements.push(createBullet("User-Facing Capability:", "Users register with validated inputs, sign in with their email and password, update personal bios, and navigate role-appropriate portals without unauthorized exposure of professional or admin tools."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.1 with Technical Feature Explanation and detailed specifications [LI-SR-1.1] through [LI-SR-1.5]."));

  // 4.2 Feature 2
  elements.push(createHeading2("4.2", "Feature 2: Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createRequirement(
    "LI-UR-2",
    "provide a comprehensive body tracking and goal analytics service enabling users to record daily weights without duplicate date distortion, log anatomical measurements, visualize progress via interactive vector charts, and track quantified milestone goals.",
    "Empowers trainees to monitor physiological adaptations and quantify body transformation progress objectively.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "General Trainees (Alex, Sara) tracking weight loss and muscular development."));
  elements.push(createBullet("User-Facing Capability:", "Log daily weight entries with automatic unit toggle (kg/lb), capture circumference measurements (chest, waist, hips), inspect SVG trend graphs across 30d/90d/all-time horizons, track goals with progress bars, and see a training summary with weekly volume and personal records."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.2 with Technical Feature Explanation and detailed specifications [LI-SR-2.1] through [LI-SR-2.7]."));

  // 4.3 Feature 3
  elements.push(createHeading2("4.3", "Feature 3: Daily Food Logging & Macronutrient Tracking"));
  elements.push(createRequirement(
    "LI-UR-3",
    "provide a daily food logging and nutritional guidance service allowing trainees to record consumed meals, track calories and macronutrients against personalized targets, calculate baseline needs via the Mifflin-St Jeor equation, and review past nutrition history.",
    "Ensures that trainees maintain dietary adherence aligned with their specific fitness objectives.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "Fitness Trainee (Sara) managing caloric deficit; Sports Nutritionist (Elena) guiding clients."));
  elements.push(createBullet("User-Facing Capability:", "Log daily meal items with macronutrient breakdowns, calculate daily targets (BMR/TDEE) with non-negative carbohydrate floor validation, and inspect daily macro progress meters."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.3 with Technical Feature Explanation and detailed specifications [LI-SR-3.1] through [LI-SR-3.5]."));

  // 4.4 Feature 4
  elements.push(createHeading2("4.4", "Feature 4: Exercise Catalog & Interactive Workout Runner"));
  elements.push(createRequirement(
    "LI-UR-4",
    "provide an interactive workout execution service featuring a searchable exercise catalog, pre-built routine execution, set-by-set logging with countdown rest timers, and automatic calculation of workout volume and personal records.",
    "Replaces manual gym notebooks with an interactive digital workout execution tool supporting progressive overload.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "Strength Athlete (Omar) executing heavy compound lifts; Solo Trainee (Alex)."));
  elements.push(createBullet("User-Facing Capability:", "Search exercises by muscle group and equipment, launch built-in or self-built routine sessions, record completed sets with reps and load, manage rest intervals via an adjustable countdown timer, and view total tonnage lifted and new PRs."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.4 with Technical Feature Explanation and detailed specifications [LI-SR-4.1] through [LI-SR-4.7]."));

  // 4.5 Feature 5
  elements.push(createHeading2("4.5", "Feature 5: Professional Coaching Portal & Directory"));
  elements.push(createRequirement(
    "LI-UR-5",
    "provide a specialized professional coaching portal and public discovery directory allowing certified trainers and nutritionists to submit credentials, publish coaching plans that trainees subscribe to, review subscription requests, manage client rosters, and exchange private messages and files with their clients.",
    "Bridges the commercial gap between certified practitioners seeking clients and trainees seeking professional guidance.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "Certified Personal Trainer (David), Sports Nutritionist (Elena), Trainee (Alex)."));
  elements.push(createBullet("User-Facing Capability:", "Professionals submit credential applications, publish workout, meal and coaching plans with pricing and plan content, accept or decline subscription requests, manage client overviews and message their clients, while trainees browse the public directory, subscribe to a plan, read the plan once accepted, and message their professional."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.5 with Technical Feature Explanation and detailed specifications [LI-SR-5.1] through [LI-SR-5.8]."));

  // 4.6 Feature 6
  elements.push(createHeading2("4.6", "Feature 6: Community Hub & Social Collaboration"));
  elements.push(createRequirement(
    "LI-UR-6",
    "provide a community social feed enabling users to share fitness updates by category, engage through likes and comments, edit or delete their own posts, view member profiles, and report inappropriate posts or accounts.",
    "Builds an encouraging social ecosystem that boosts user engagement and retention.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "Active Community Members, Solo Trainees seeking workout tips."));
  elements.push(createBullet("User-Facing Capability:", "Publish, edit and delete categorized updates, like and comment on peer posts, open member profiles, and report posts or members that break community guidelines."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.6 with Technical Feature Explanation and detailed specifications [LI-SR-6.1] through [LI-SR-6.4]."));

  // 4.7 Feature 7
  elements.push(createHeading2("4.7", "Feature 7: Administrative Governance & Content Moderation"));
  elements.push(createRequirement(
    "LI-UR-7",
    "provide platform administrators with governance consoles to manage user account statuses, audit professional credential applications, and investigate reported community content to maintain platform safety.",
    "Maintains platform security, content integrity, and compliance across all community and professional interactions.",
    true
  ));
  elements.push(createBullet("Target User Personas:", "Platform Compliance Administrator (Nina)."));
  elements.push(createBullet("User-Facing Capability:", "Search and filter user accounts (activate/suspend), review and verify professional certificates, and inspect flagged community posts with resolution actions."));
  elements.push(createBullet("Linked System Requirement:", "Expanded in Section 5.7 with Technical Feature Explanation and detailed specifications [LI-SR-7.1] through [LI-SR-7.3]."));

  // 4.8 Linkage Summary Table
  elements.push(createHeading2("4.8", "Feature-to-System Requirements Linkage Matrix"));
  elements.push(createParagraph(
    "The matrix below establishes the direct linkage between each high-level Feature (User Requirement) and its corresponding technical explanation and detailed System Requirements specified in Section 5:"
  ));

  const linkHeaders = ["Feature #", "Feature Name (User Requirement)", "User Req ID", "Technical Focus", "Linked System Reqs", "Section Ref"];
  const linkRows = [
    ["1", "User Identity & Authentication", "LI-UR-1", "Registration, server login, RBAC", "LI-SR-1.1 to 1.5", "Section 5.1"],
    ["2", "Health Metrics & Body Tracking", "LI-UR-2", "Weight validation, SVG vector charts, goals, training stats", "LI-SR-2.1 to 2.7", "Section 5.2"],
    ["3", "Food Logging & Nutrition Tracking", "LI-UR-3", "Daily food diary, Mifflin-St Jeor, carb floor", "LI-SR-3.1 to 3.5", "Section 5.3"],
    ["4", "Exercise Catalog & Workout Runner", "LI-UR-4", "Routine runner, custom routines, rest timer, volume, PRs", "LI-SR-4.1 to 4.7", "Section 5.4"],
    ["5", "Professional Coaching Portal", "LI-UR-5", "Credential submission, plans, subscriptions, messaging", "LI-SR-5.1 to 5.8", "Section 5.5"],
    ["6", "Community Hub & Social Collaboration", "LI-UR-6", "Social feed, likes/comments, own-post edits, profiles, reports", "LI-SR-6.1 to 6.4", "Section 5.6"],
    ["7", "Administrative Governance", "LI-UR-7", "User management, credential queue, reports", "LI-SR-7.1 to 7.3", "Section 5.7"]
  ];
  elements.push(createStyledTable(linkHeaders, linkRows, [10, 24, 12, 28, 14, 12]));

  // ==========================================
  // SECTION 5: SYSTEM REQUIREMENTS (FEATURE EXPLANATIONS & SPECIFICATIONS)
  // ==========================================
  elements.push(createHeading1("5", "System Requirements (Feature Explanations & Specifications)", true));

  elements.push(createParagraph(
    "Following the software engineering model illustrated in Sommerville (Chapter 4, Slide 7), this section provides the detailed technical explanations and formal system requirements specifications implementing each feature defined in Section 4. Each subsection links directly to its corresponding User Requirement, provides a comprehensive Technical Feature Explanation describing data flows, validation algorithms, and state management, and itemizes the exact System Requirements Specifications."
  ));

  // 5.1 Feature 1
  elements.push(createHeading2("5.1", "Feature 1: User Identity, Authentication & Role Access Control"));
  elements.push(createLinkedFeatureBox(
    "1",
    "User Identity, Authentication & Role Access Control",
    "LI-UR-1",
    "The system shall provide a secure user registration, authentication, and role-based access control service supporting distinct trainee and certified professional accounts with real-time field validation, secure credential verification, and role-gated navigation."
  ));

  elements.push(createHeading3("5.1.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The user identity and authentication subsystem governs account lifecycle and access control across the React interface and the Django API. During account creation, registration inputs are validated in real time against strict syntactic rules: email addresses must conform to standard domain formatting, and passwords must have a minimum length of 8 characters containing at least one alphabetical letter and one numeric digit with zero whitespace. The same rules are checked again by the server, which hashes passwords with Django's PBKDF2-SHA256 hasher (870,000 iterations and a unique salt per user) and never stores them in plain text. Login attempts are limited to 20 per minute per client. On successful authentication the server starts a session (an HttpOnly cookie) and returns the user's profile and role ('member', 'professional', or 'admin'); every write request must carry the matching CSRF token. Role-Based Access Control (RBAC) is enforced on the server by permission classes on each API view, and in the interface by wrapper gate components: AdminGate restricts access to administrative management consoles (/admin/*), while ProfessionalGate restricts access to coaching tools (/professionals/*). Unauthenticated or unauthorized navigation attempts trigger immediate redirection to the login route with appropriate contextual messaging."
  ));

  elements.push(createHeading3("5.1.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-1.1",
    "provide separate registration pathways for General Trainees and Certified Professionals (Coaches, Nutritionists, or Dual-Certified).",
    "Ensures that trainees and professionals are immediately provisioned with their respective role permissions upon account creation.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-1.2",
    "validate all registration input fields in real time, requiring a full name, an email address with valid domain syntax, a minimum password length of 8 characters containing at least one letter and one number with no spaces, and an exact confirmation password match.",
    "Prevents malformed data and minimizes user input errors during account creation.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-1.3",
    "store and verify passwords on the server using the PBKDF2 algorithm with SHA-256 and a unique salt per user, keep the signed-in state in a server session cookie, require a CSRF token on every write request, and limit login attempts to 20 per minute.",
    "Protects user credentials and sessions against theft, forgery, and password guessing.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-1.4",
    "enforce Role-Based Access Control (RBAC) across all application routes, denying regular trainees and unauthenticated visitors access to the Professional Dashboard (/professionals/*) and Administrative consoles (/admin/*) via React gate components.",
    "Guarantees security and privacy isolation between regular platform consumers, professional providers, and administrative auditors.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-1.5",
    "allow authenticated users to modify their personal profile details (display name, email, biography up to 500 characters, activity level) and change their password with prior current-password verification.",
    "Empowers users to maintain current contact and fitness readiness information.",
    true
  ));

  // 5.2 Feature 2
  elements.push(createHeading2("5.2", "Feature 2: Health Metrics, Body Tracking & Goal Analytics"));
  elements.push(createLinkedFeatureBox(
    "2",
    "Health Metrics, Body Tracking & Goal Analytics",
    "LI-UR-2",
    "The system shall provide a comprehensive body tracking and goal analytics service enabling users to record daily weights without duplicate date distortion, log anatomical measurements, visualize progress via interactive vector charts, and track quantified milestone goals."
  ));

  elements.push(createHeading3("5.2.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The health metrics engine processes biometric time-series data to deliver objective progress visualization. When a trainee submits a daily weight entry, the system verifies boundary limits (20.0 kg to 500.0 kg) and performs a calendar collision check against existing records. If an entry already exists for the selected date, the system prevents duplicate creation and prompts the user to edit the prior measurement, preserving mathematical integrity for trend calculations. Weight entries are stored in canonical metric kilograms while supporting instantaneous bidirectional UI display in imperial pounds (1 lb = 0.45359237 kg) according to active user preferences. Circumference measurements for waist, chest, hips, and height are recorded with non-negative validation, requiring at least one measurement per entry. For graphical analytics, a client-side SVG charting engine dynamically calculates minimum and maximum coordinate boundaries, normalizes data points, and renders scalable vector paths (<polyline>) within 100 milliseconds without external charting dependencies. The chart interface provides responsive temporal filtering across 30-day, 90-day, and all-time observation horizons. Quantified goals compute real-time completion percentages rendered as color-coded progress bars."
  ));

  elements.push(createHeading3("5.2.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-2.1",
    "allow authenticated users to log their daily body weight with boundary validation between 20.0 kg and 500.0 kg.",
    "Prevents physiological outliers and input errors from entering the metric tracking history.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.2",
    "prevent duplicate weight entries on identical calendar dates, prompting the user to update the existing record rather than inserting a duplicate record.",
    "Maintains mathematical integrity and prevents time-series skew in longitudinal trend charts.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.3",
    "automatically convert weight entries between metric (kilograms) and imperial (pounds) units based on active user preferences without corrupting underlying canonical base-unit storage.",
    "Accommodates international user demographics with differing regional measurement standards.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.4",
    "record dated body measurements for height (50-250 cm), waist (10-300 cm), chest (10-300 cm), and hips (10-300 cm), requiring that at least one measurement field is provided per entry.",
    "Provides users with body composition tracking across key anatomical sites.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.5",
    "generate dynamic SVG line charts for weight trends, featuring a calibrated vertical axis zoomed to the user's data range, date markers, and selectable 30-day, 90-day, and all-time filter horizons with sub-100 millisecond response times.",
    "Delivers rapid, visually clear progress visualization without relying on external third-party chart dependencies.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.6",
    "enable users to formulate quantified fitness goals with configurable units, target values, current progress, and optional deadlines, displaying dynamic percentage completion progress bars.",
    "Enhances user adherence and motivation through tangible goal tracking.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-2.7",
    "show a training summary on the member dashboard: workouts this week, sessions and minutes in the last 30 days, lifted volume per week for the last 8 weeks, and a personal records table comparing the first and best set of each exercise.",
    "Shows members whether their training is moving forward without opening every past session.",
    true
  ));

  // 5.3 Feature 3
  elements.push(createHeading2("5.3", "Feature 3: Daily Food Logging & Macronutrient Tracking"));
  elements.push(createLinkedFeatureBox(
    "3",
    "Daily Food Logging & Macronutrient Tracking",
    "LI-UR-3",
    "The system shall provide a daily food logging and nutritional guidance service allowing trainees to record consumed meals, track calories and macronutrients against personalized targets, calculate baseline needs via the Mifflin-St Jeor equation, and review past nutrition history."
  ));

  elements.push(createHeading3("5.3.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The nutrition subsystem provides nutritional accounting and evidence-based intake modeling. In the daily food diary, users log meals with item names, calories, and macronutrient quantities (protein, fat, carbohydrates in grams). The client engine aggregates daily totals and validates macronutrient caloric consistency: Calculated kcal = (Protein × 4) + (Carbohydrates × 4) + (Fat × 9). Baseline energy expenditure is calculated using the clinically validated Mifflin-St Jeor formula, estimating Basal Metabolic Rate (BMR) from biological sex, weight, height, and age, scaled by Physical Activity Level (PAL) multipliers (1.2 to 1.9) to yield Total Daily Energy Expenditure (TDEE). Caloric adjustments are applied according to user goals: a 500 kcal deficit for fat loss, energy balance for maintenance, or a 300 kcal surplus for muscle gain. To ensure physiological safety, the calculation engine enforces two mandatory constraints: an absolute caloric floor (minimum 1,200 kcal for females, 1,500 kcal for males) and a non-negative carbohydrate floor validation rule. Under this rule, carbohydrate allocation must evaluate to at least 50 g (200 kcal); if calculated carbohydrate grams fall below this threshold due to excessive protein or fat parameters, the system automatically rejects the calculation or flags an inline rebalancing alert, preventing physically impossible or dangerous dietary recommendations."
  ));

  elements.push(createHeading3("5.3.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-3.1",
    "allow trainees to log consumed daily food items specifying food item name, calories (kcal), and macronutrient quantities (Protein, Carbohydrates, and Dietary Fat in grams).",
    "Enables trainees to actively record nutritional intake to complement training regimens.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-3.2",
    "display a real-time daily nutrition dashboard summarizing total consumed calories and macronutrient splits against calculated daily targets with color-coded progress bars and a calorie ring visualization.",
    "Provides immediate visual feedback regarding dietary adherence.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-3.3",
    "allow users to delete previously logged food entries, clear the daily log, and maintain a nutrition history displaying recent daily totals accessible across past dates.",
    "Permits users to rectify logging errors and review past nutritional patterns.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-3.4",
    "provide a calorie and macro calculator using the Mifflin-St Jeor equation, accepting user sex, age, height, weight, activity level, and fitness goal to estimate BMR, TDEE, target calories, suggested macronutrient splits, and BMI.",
    "Offers evidence-based nutritional guidance to help users set appropriate dietary targets.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-3.5",
    "enforce a non-negative carbohydrate floor validation rule requiring calculated carbohydrate quantities to be at least 50 g (200 kcal), rejecting or prompting revision for any calculation where protein and fat targets exceed the calorie budget.",
    "Prevents mathematical anomalies, negative nutrient quantities, and nutritionally dangerous deficit targets.",
    true
  ));

  // 5.4 Feature 4
  elements.push(createHeading2("5.4", "Feature 4: Exercise Catalog & Interactive Workout Runner"));
  elements.push(createLinkedFeatureBox(
    "4",
    "Exercise Catalog & Interactive Workout Runner",
    "LI-UR-4",
    "The system shall provide an interactive workout execution service featuring a searchable exercise catalog, pre-built routine execution, set-by-set logging with countdown rest timers, and automatic calculation of workout volume and personal records."
  ));

  elements.push(createHeading3("5.4.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The exercise and workout execution engine coordinates resistance training tracking in the browser. The exercise catalog indexes movements across primary muscle groups (Chest, Back, Legs, Shoulders, Arms, Core) and equipment categories (Barbell, Dumbbell, Cable, Machine, Bodyweight), allowing multi-attribute filtering. Trainees can browse curated routines, build and save their own routines from the catalog, or launch live training sessions. The interactive workout runner keeps session state on the server while it runs, tracking elapsed workout time, active exercise index, scheduled sets, completed sets, target repetitions, actual repetitions, and load lifted. Between resistance sets, the runner initiates a visual rest countdown timer with high-contrast UI display, auditory/visual alerts, dynamic interval adjustment (+15s / -15s), pause, and skip controls. Upon completing a session, the system calculates cumulative workout volume (the sum of weight × completed repetitions across all sets), compares individual set performances against historical maxima to detect new personal record (PR) achievements, and saves the completed workout session to the server, updating the user's History and Records tabs and the training summary on the dashboard."
  ));

  elements.push(createHeading3("5.4.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-4.1",
    "provide a searchable exercise catalog filterable by primary muscle group and equipment type, with a visual muscle group selection grid.",
    "Allows users to rapidly discover exercises tailored to available equipment and target muscles.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.2",
    "allow solo trainees to browse, search, and filter pre-built workout routines, and initiate live workout sessions from selected routines.",
    "Supports self-guided trainees who do not employ a personal coach.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.3",
    "provide an active workout session runner that tracks completed sets, target repetitions, actual repetitions, and resistance weight, with a real-time progress bar and cumulative statistics.",
    "Replaces manual gym notebooks with an interactive digital workout logger.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.4",
    "execute a visual countdown rest timer between workout sets with adjustable duration (+15s / -15s controls), pause functionality, and a skip option, displayed in a high-contrast overlay bar.",
    "Ensures lifters maintain consistent rest intervals between resistance sets.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.5",
    "record completed workout sessions into the user's training history on the server, calculating total tonnage lifted and identifying personal record (PR) milestones with a dedicated Records view.",
    "Supports the physiological principle of progressive overload by quantifying cumulative workout volume.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.6",
    "preserve active workout session state on the server while the user navigates between pages, so an unfinished session can be resumed and no logged sets are lost.",
    "Protects user effort and ensures reliable set tracking during intense gym sessions.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-4.7",
    "allow members to build, edit, and delete their own workout routines from the exercise catalog, setting sets, repetitions, rest, and starting weight for each exercise; custom routines are validated and saved on the server and run in the workout session runner like built-in routines.",
    "Lets members follow their own program instead of only the fixed routines.",
    true
  ));

  // 5.5 Feature 5
  elements.push(createHeading2("5.5", "Feature 5: Professional Coaching Portal & Directory"));
  elements.push(createLinkedFeatureBox(
    "5",
    "Professional Coaching Portal & Directory",
    "LI-UR-5",
    "The system shall provide a specialized professional coaching portal and public discovery directory allowing certified trainers and nutritionists to submit credentials, publish coaching plans that trainees subscribe to, review subscription requests, manage client rosters, and exchange private messages and files with their clients."
  ));

  elements.push(createHeading3("5.5.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The professional coaching portal supports certified fitness professionals in delivering commercial services on Locked-In. Practitioners apply by submitting structured verification credentials, including governing body certifications (e.g., NASM, ACE, CSCS, CISSN), certification license identifiers, years of experience, coaching specialties, and a professional biography. The public coach and nutritionist directory allows trainees to discover certified professionals, search by name, and filter by specialty tags (e.g., Strength & Conditioning, Hypertrophy, Clinical Nutrition, Fat Loss). Verified professionals access the dedicated Professional Dashboard (/professionals/*) protected by role-gated routes. Through this dashboard, professionals manage service packages (creating, editing, and archiving coaching plans with title, description, monthly pricing, and service entitlements), review pending subscription requests with applicant goals, accept or decline them, and view an overview of their active client roster and financial metrics. Each plan carries its content (for example, the days of a workout program or the meals of a meal plan), which only members with an accepted subscription can read; no payment is taken by the system. A member and a professional who share a pending or active subscription can exchange private messages with PDF and image attachments."
  ));

  elements.push(createHeading3("5.5.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-5.1",
    "require professional applicants to submit verifiable credentials including full name, email, role classification (Coach, Nutritionist, or Dual Specialist), certification names, certification IDs, experience level, specialties, and a professional bio.",
    "Ensures that only practitioners with documented credentials can apply for professional status on the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.2",
    "provide searchable directory pages for coaches and nutritionists, allowing trainees to browse professional profiles filtered by specialty, with text search functionality.",
    "Enables trainees to discover and evaluate potential fitness professionals.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.3",
    "provide verified professionals with a dedicated dashboard to manage service plans (create, edit, delete coaching packages with pricing and included features), review client applications, and view an overview of active clients.",
    "Gives professionals the tools to manage their coaching business within the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.4",
    "allow professionals to inspect trainee coaching applications, review applicant health goals and background, and record acceptance or rejection decisions.",
    "Facilitates deliberate client onboarding and capacity management for trainers.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.5",
    "display active client overviews within the Professional Dashboard, detailing trainee contact details, enrolled service package, and coaching duration.",
    "Provides practitioners with an operational roster of currently managed clients.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.6",
    "allow professionals to edit their profile details (display name, bio, specialties, experience, certifications, profile picture) directly from the Professional Dashboard.",
    "Ensures professionals can maintain an accurate and up-to-date public profile.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.7",
    "allow professionals to publish workout, meal, and coaching plans with a price, billing period (monthly, weekly, or one-time), included features, and plan content, and allow members to request a subscription with a goal and a note; the professional accepts or declines each request, a member can cancel at any time, plan content is shown only to members with an active subscription, and no payment is taken by the system.",
    "Connects trainees with professionals and delivers the plan itself inside the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-5.8",
    "provide private messaging between a member and a professional who share a pending or active subscription, with unread counts, read receipts, and file attachments (PDF, PNG, JPEG, GIF, or WEBP up to 5 MB, checked by extension and file content), where attachments can be downloaded only by the two people in the conversation.",
    "Lets professionals answer questions and share plans and progress photos privately and safely.",
    true
  ));

  // 5.6 Feature 6
  elements.push(createHeading2("5.6", "Feature 6: Community Hub & Social Collaboration"));
  elements.push(createLinkedFeatureBox(
    "6",
    "Community Hub & Social Collaboration",
    "LI-UR-6",
    "The system shall provide a community social feed enabling users to share fitness updates by category, engage through likes and comments, edit or delete their own posts, view member profiles, and report inappropriate posts or accounts."
  ));

  elements.push(createHeading3("5.6.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The community hub establishes a collaborative environment that encourages peer motivation and accountability. Authenticated users publish fitness updates categorized by topic (General, Tip, Workout, Nutrition, Progress, Question). The feed provides dynamic engagement features, allowing users to like posts, author threaded comments, and sort feed items by timestamp, total likes, or discussion activity. To maintain community safety, an abuse reporting modal allows members to flag abusive, misleading, or promotional content with structured violation reasons (spam, harassment, harmful advice, bot activity), submitting reports directly to the administrative moderation queue. Members can also report another member's account, open a member's public profile (name, bio, post count, likes received and recent posts), and edit or delete their own posts; edited posts are marked as edited."
  ));

  elements.push(createHeading3("5.6.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-6.1",
    "provide an interactive community feed where authenticated users can publish text posts with category selection (General, Tip, Workout, Nutrition, Progress, Question), and view a live feed of community activity.",
    "Builds an encouraging social ecosystem that boosts long-term platform retention.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-6.2",
    "allow community members to interact with posts via likes and threaded comments, and filter posts by category and sort order (newest, most liked, most discussed).",
    "Facilitates peer discovery and meaningful social interactions.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-6.3",
    "provide an explicit abuse reporting mechanism via a report modal for both posts and member accounts, capturing violation category and explanatory details, saving each report on the server, and routing it to the admin moderation queue, where an administrator can resolve it and remove the reported post.",
    "Protects community safety and integrity through community-driven content flagging.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-6.4",
    "allow authors to edit their own posts (shown as edited) and delete them, and allow any user to open a member's public community profile showing name, bio, post count, likes received, and recent posts, without revealing the email address.",
    "Gives members control over what they publish and context about who they are talking to.",
    true
  ));

  // 5.7 Feature 7
  elements.push(createHeading2("5.7", "Feature 7: Administrative Governance & Content Moderation"));
  elements.push(createLinkedFeatureBox(
    "7",
    "Administrative Governance & Content Moderation",
    "LI-UR-7",
    "The system shall provide platform administrators with governance consoles to manage user account statuses, audit professional credential applications, and investigate reported community content to maintain platform safety."
  ));

  elements.push(createHeading3("5.7.1", "Technical Feature Explanation"));
  elements.push(createParagraph(
    "The administrative governance module equips platform administrators with back-office audit and moderation tools. Protected by AdminGate, the administrative console (/admin/*) restricts access strictly to verified administrator accounts. The user management console allows administrators to search the global user registry, filter accounts by role (trainee, coach, nutritionist, admin) and account state, inspect detailed profile parameters, and execute account status transitions (activate, suspend, or place under review). The professional verification queue presents pending credential applications submitted by prospective coaches and nutritionists, enabling administrators to review certification numbers, verify licensing authority, and either approve or reject professional status. The moderation reports console aggregates community post flags, displaying reporting user, flagged author, post snippet, violation category, and timestamp, allowing administrators to dismiss flags, issue warnings, or remove non-compliant content."
  ));

  elements.push(createHeading3("5.7.2", "System Requirements Specification"));
  elements.push(createRequirement(
    "LI-SR-7.1",
    "provide administrators with a user management dashboard to search, filter by role/status/validity, inspect user details, and manage account statuses (activate, suspend, or place under review).",
    "Empowers staff to enforce terms of service and protect the community from malicious actors.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-7.2",
    "provide an administrative approval queue for reviewing professional credential applications, allowing admins to filter by status (pending, approved, rejected) and take action on each application.",
    "Ensures that only vetted professionals are granted verified status on the platform.",
    true
  ));
  elements.push(createRequirement(
    "LI-SR-7.3",
    "provide a moderation reports dashboard where administrators can review user-submitted content flags (spam, harassment, dangerous advice, bot activity), filter by status (open, under review, resolved), and execute disciplinary actions.",
    "Maintains community safety by providing administrators with structured moderation tools.",
    true
  ));

  // 5.8 Structured Form-based Specifications
  elements.push(createHeading2("5.8", "Structured Form-Based Specifications"));
  elements.push(createParagraph(
    "In accordance with software engineering standards (Sommerville, Chapter 4, Slide 51-52), critical system functions are specified below using standard form-based specification templates:"
  ));

  elements.push(createHeading3("5.8.1", "Structured Specification: Log Daily Body Weight & Render Trend Chart"));
  const spec1 = {
    "Function": "LockedIn/Tracking/5.8.1: Log Daily Body Weight & Render Trend Chart",
    "Description": "Records a daily body weight measurement for an authenticated trainee, updates the weight history, and recomputes the SVG chart polyline coordinates.",
    "Inputs": "User profile identifier, date of measurement (ISO 8601), weight value (positive float), unit flag (kg or lb), optional textual note (max 200 chars).",
    "Source": "Fitness Dashboard weight entry form submitted by authenticated trainee.",
    "Outputs": "Updated weight history array, SVG path definition coordinates, chart range filtering.",
    "Destination": "WeightEntry table in the database (via PUT /api/progress/), Profile SVG chart DOM node.",
    "Action": "1. Verify the user's server session.\n2. Convert entered weight to canonical kilograms if input unit is lb (kg = value / 2.2046226218).\n3. Validate that weight is within limits (20.0 kg to 500.0 kg).\n4. Check if an entry already exists for the specified date. If exists, prompt user to edit the existing record or cancel.\n5. Save the record to the database through the API.\n6. Re-index chronological dataset.\n7. Recompute SVG coordinate scale and polyline path for the active chart range (30d, 90d, or all-time).\n8. Emit success confirmation to user interface.",
    "Requires": "Authenticated server session; reachable API server.",
    "Pre-condition": "User must be logged in. Form input must contain valid numeric date and weight within limits.",
    "Post-condition": "Weight record stored in the database; SVG chart re-rendered reflecting new entry without full page refresh.",
    "Side effects": "Recalculates milestone goal completion percentage bar if target weight goal is active."
  };
  elements.push(createFormBasedSpec(spec1));

  elements.push(createSpacer(6));

  elements.push(createHeading3("5.8.2", "Structured Specification: Calculate Nutritional Targets via Mifflin-St Jeor"));
  const spec2 = {
    "Function": "LockedIn/Nutrition/5.8.2: Calculate Nutritional Targets via Mifflin-St Jeor",
    "Description": "Computes a trainee's estimated daily caloric intake and macronutrient split using the Mifflin-St Jeor equation, based on entered biometric data, activity level, and fitness goal.",
    "Inputs": "Sex (male/female), age (15-100 years), height (100-250 cm), weight (30-300 kg), activity level (PAL multiplier 1.2-1.9), fitness goal (lose/maintain/gain), protein target preference (auto/1.6/2.0/2.2 g/kg), fat percentage (20-35%).",
    "Source": "Nutrition Tracker calculator form submitted by authenticated trainee.",
    "Outputs": "BMR (kcal), TDEE (kcal), target daily calories (kcal), macro gram targets (Protein, Carbs, Fat in grams), macro percentage splits, BMI value and category.",
    "Destination": "Nutrition Tracker results panel and daily macro target bars.",
    "Action": "1. Validate all input fields against permitted ranges.\n2. Calculate BMR using Mifflin-St Jeor:\n   - Male: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) + 5\n   - Female: BMR = (10 × weight_kg) + (6.25 × height_cm) - (5 × age) - 161\n3. Calculate TDEE = BMR × activity multiplier.\n4. Apply goal offset:\n   - Lose: Target = TDEE - 500 (floored at 1200 kcal female / 1500 kcal male)\n   - Maintain: Target = TDEE\n   - Gain: Target = TDEE + 300\n5. Calculate macronutrient grams:\n   - Protein (g) = weight_kg × protein_multiplier\n   - Fat (g) = (Target × fat_pct) / 9\n   - Carbs (g) = (Target - Protein_kcal - Fat_kcal) / 4\n   - Enforce non-negative carbohydrate floor validation rule (Carbs >= 50 g).\n6. Calculate BMI = weight_kg / (height_m)².\n7. Render results and update daily target bars.",
    "Requires": "Authenticated trainee session; valid biometric input.",
    "Pre-condition": "All required calculator fields must contain valid numeric values within permitted ranges.",
    "Post-condition": "Estimated targets displayed in results panel; daily macro progress bars updated to use new targets.",
    "Side effects": "Updates the targets badge indicator from 'Targets not set' to 'Targets active'."
  };
  elements.push(createFormBasedSpec(spec2));

  // 5.9 Tabular Specifications
  elements.push(createHeading2("5.9", "Tabular Decision Specifications"));
  elements.push(createParagraph(
    "Tabular decision specifications define algorithmic logic across mutually exclusive and collectively exhaustive (MECE) conditions using a consistent computational model (Sommerville, Chapter 4, Slide 53)."
  ));

  elements.push(createHeading3("5.9.1", "Tabular Computation: Daily Caloric Target & Macronutrient Split Determination"));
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

  // 5.10 Operational Scenarios
  elements.push(createHeading2("5.10", "Operational Scenario: Active Workout Session"));
  const scenario1 = {
    "INITIAL ASSUMPTION": "Trainee 'Alex' is logged in on a device at `/exercises/session` and the API server is reachable.",
    "NORMAL FLOW OF EVENTS": "1. Alex selects a routine and taps 'Start Workout Session'. The master workout timer initializes and loads Exercise 1: 'Barbell Incline Bench Press (Target: 4 sets x 10 reps @ 75 kg)'.\n2. Alex performs Set 1, completes 10 reps, enters the weight, and taps the checkmark button next to Set 1.\n3. The system records Set 1 (750 kg volume) and starts a countdown rest timer displayed in a high-contrast overlay bar.\n4. Alex can adjust the rest duration (+15s / -15s), pause, or skip the timer.\n5. When the countdown reaches 00:00, the next set input card is activated.\n6. Alex completes the remaining sets across all scheduled exercises.\n7. Alex taps 'Finish'. The system calculates cumulative volume and total duration.\n8. Alex taps 'Save Workout'. The session is saved to the server and is available in the History and Records tabs.",
    "WHAT CAN GO WRONG": "• Lost connection: If the API server cannot be reached, the save fails and the session stays open so the user can retry.\n• Invalid input: Entering a negative load value triggers an immediate inline rejection warning.",
    "OTHER CONCURRENT ACTIVITIES": "The workout session timer runs continuously; the rest timer overlay provides visual countdown without blocking the UI.",
    "SYSTEM STATE ON COMPLETION": "The workout session is committed to the History tab. The user's PRs are recalculated and displayed in the Records tab. A workout summary modal shows total sets, reps, volume, duration, and any new PRs achieved."
  };
  elements.push(createFormBasedSpec(scenario1));

  // 5.11 Key Use Cases
  elements.push(createHeading2("5.11", "Key Use Cases"));
  const ucHeaders = ["Use Case ID", "Use Case Name", "Primary Actor", "Pre-conditions", "Main Success Scenario", "Post-conditions"];
  const ucRows = [
    [
      "UC-01",
      "Authenticate & Initialize Session",
      "Trainee / Pro / Admin",
      "User holds a registered account.",
      "User inputs email and password; server verifies the PBKDF2 password hash and starts a session; role-based gate renders corresponding dashboard.",
      "Server session started; role permissions active."
    ],
    [
      "UC-02",
      "Log Daily Weight & Measurements",
      "Trainee",
      "Trainee is authenticated.",
      "Trainee inputs weight and measurements; system validates boundaries and single entry per date; updates dataset; re-renders SVG trend lines.",
      "Measurement saved to the database; SVG chart reflects updated trend."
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
      "Trainee launches session; logs sets, reps, and weight; rest timer assists recovery; completion summary saved to the server.",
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

  // 5.12 Requirements Traceability Matrix
  elements.push(createHeading2("5.12", "Requirements Traceability Matrix (RTM)"));
  elements.push(createParagraph(
    "The Requirements Traceability Matrix links each high-level Feature (User Requirement) to its corresponding System Requirements, primary Use Case, and Verification Test Suite, establishing end-to-end auditability:"
  ));

  const rtmHeaders = ["Feature & User Req", "Linked System Requirements", "Primary Use Case", "Verification Test Suite"];
  const rtmRows = [
    ["Feature 1: User Identity & Auth\n[LI-UR-1]", "LI-SR-1.1 to 1.5\n(Registration, Sessions, RBAC)", "UC-01 (Authenticate & Initialize)", "TC-AUTH-01 (Login, CSRF, Throttle & Route Gates)"],
    ["Feature 2: Health Metrics & Goals\n[LI-UR-2]", "LI-SR-2.1 to 2.7\n(Weight, Measurements, SVG Charts, Training Stats)", "UC-02 (Log Weight & Metrics)", "TC-METRIC-01 (Boundary Validation & Duplicate Prevention)"],
    ["Feature 3: Daily Food Logging\n[LI-UR-3]", "LI-SR-3.1 to 3.5\n(Food Diary, Mifflin-St Jeor, Carb Floor)", "UC-03 (Log Daily Food Items)", "TC-NUTRI-01 (Macro Summation & Target Comparison)"],
    ["Feature 4: Exercise & Workout Runner\n[LI-UR-4]", "LI-SR-4.1 to 4.7\n(Routine Runner, Custom Routines, Rest Timer, PRs)", "UC-04 (Execute Active Workout), UC-20 (Build Custom Routine)", "TC-WORKOUT-01 (Session Runner & Rest Timer)"],
    ["Feature 5: Professional Coaching\n[LI-UR-5]", "LI-SR-5.1 to 5.8\n(Credentials, Plans, Subscriptions, Messaging)", "UC-05 (Apply Pro), UC-06 (Browse Directory), UC-18 (Subscribe), UC-19 (Message)", "TC-PRO-01 (Credential Submission & Plan Management)"],
    ["Feature 6: Community Hub\n[LI-UR-6]", "LI-SR-6.1 to 6.4\n(Feed, Likes, Reports, Profiles)", "UC-08 (Interact in Community Feed), UC-11 (Report), UC-21 (Edit Own Post)", "TC-COMM-01 (Feed Engagement & Report Modal)"],
    ["Feature 7: Admin Governance\n[LI-UR-7]", "LI-SR-7.1 to 7.3\n(User Mgmt, Credential Queue, Reports)", "UC-07 (Moderate Community Reports)", "TC-ADMIN-01 (User Management & Application Review)"]
  ];
  elements.push(createStyledTable(rtmHeaders, rtmRows, [26, 26, 22, 26]));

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
    "enforce size limits on stored data, accepting a maximum of 1,000 entries per data list (weights, measurements, goals) and rejecting larger requests with a validation error.",
    "Maintains fluid performance and protects the server from oversized requests.",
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
    "implement the backend in Python using the Django framework and Django REST Framework, structured as a modular monolith organized into domain applications (accounts, professionals, progress, nutrition, workouts, community, administration), with business rules kept in a service layer (services.py) in each application.",
    "Keeps each feature self-contained and testable, so teammates can change one area without breaking another.",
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
      "API request body < 2 MB; at most 1,000 records per list",
      "Automated backend tests sending oversized requests (expect HTTP 400)."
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
