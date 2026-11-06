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
const COLOR_MUTED = "4B5563";       // Subdued gray text
const COLOR_BORDER = "CBD5E1";      // Light border slate
const COLOR_BG_HEADER = "0F2C59";   // Table header navy
const COLOR_BG_ROW_ALT = "F8FAFC";  // Table alternate row
const COLOR_BG_CALLOUT = "F1F5F9";  // Callout box light gray

// --- Document Helpers ---

function createSpacer(pt = 12) {
  return new Paragraph({
    spacing: { before: pt * 20, after: 0 },
    children: []
  });
}

function createHeading1(number, title) {
  return new Paragraph({
    spacing: { before: 400, after: 160 },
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
    spacing: { before: 280, after: 120 },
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
    spacing: { before: 200, after: 80 },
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
    spacing: { before: options.spaceBefore || 60, after: options.spaceAfter || 120, line: 280 },
    alignment: options.alignment || AlignmentType.LEFT,
    children: children
  });
}

function createBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 60, line: 260 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 21, color: boldPrefix ? COLOR_SECONDARY : COLOR_TEXT }),
      new TextRun({ text: bodyText, font: FONT, size: 21, color: COLOR_TEXT })
    ]
  });
}

function createSubBullet(boldPrefix, bodyText) {
  return new Paragraph({
    bullet: { level: 1 },
    spacing: { before: 30, after: 40, line: 250 },
    children: [
      new TextRun({ text: boldPrefix ? boldPrefix + " " : "", bold: !!boldPrefix, font: FONT, size: 20, color: COLOR_MUTED }),
      new TextRun({ text: bodyText, font: FONT, size: 20, color: COLOR_TEXT })
    ]
  });
}

// Format requirement with Slide 47 guidelines: "shall" (mandatory) or "should" (desirable), bold key term, rationale
function createRequirement(id, requirementText, rationaleText, isMandatory = true) {
  return new Paragraph({
    spacing: { before: 80, after: 80, line: 260 },
    children: [
      new TextRun({ text: `[${id}] `, bold: true, color: COLOR_SECONDARY, font: FONT, size: 21 }),
      new TextRun({ text: isMandatory ? "The system shall " : "The system should ", bold: true, font: FONT, size: 21, color: COLOR_TEXT }),
      new TextRun({ text: requirementText + " ", font: FONT, size: 21, color: COLOR_TEXT }),
      new TextRun({ text: `(Rationale: ${rationaleText})`, italics: true, color: COLOR_MUTED, font: FONT, size: 20 })
    ]
  });
}

// Callout box with left vertical accent line
function createCallout(title, body) {
  const cell = new TableCell({
    width: { size: 100, type: WidthType.PERCENTAGE },
    shading: { fill: COLOR_BG_CALLOUT, type: ShadingType.CLEAR },
    margins: { top: 140, bottom: 140, left: 180, right: 180 },
    borders: {
      left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_PRIMARY },
      top: { style: BorderStyle.NONE },
      right: { style: BorderStyle.NONE },
      bottom: { style: BorderStyle.NONE }
    },
    children: [
      new Paragraph({
        spacing: { before: 0, after: 60 },
        children: [new TextRun({ text: title, bold: true, color: COLOR_PRIMARY, font: FONT, size: 21 })]
      }),
      new Paragraph({
        spacing: { before: 0, after: 0, line: 260 },
        children: [new TextRun({ text: body, font: FONT, size: 20, color: COLOR_TEXT })]
      })
    ]
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [cell] })]
  });
}

// Table generator with styled header and alternating row fills
function createStyledTable(headers, rowsData, colWidths = []) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => new TableCell({
      width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
      shading: { fill: COLOR_BG_HEADER, type: ShadingType.CLEAR },
      margins: { top: 120, bottom: 120, left: 140, right: 140 },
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
      children: row.map((cellContent, i) => {
        let cellParagraphs = [];
        if (typeof cellContent === 'string') {
          cellParagraphs = [new Paragraph({
            spacing: { before: 20, after: 20, line: 240 },
            children: [new TextRun({ text: cellContent, font: FONT, size: 19, color: COLOR_TEXT })]
          })];
        } else if (Array.isArray(cellContent)) {
          cellParagraphs = cellContent;
        }

        return new TableCell({
          width: colWidths[i] ? { size: colWidths[i], type: WidthType.PERCENTAGE } : { size: Math.floor(100 / headers.length), type: WidthType.PERCENTAGE },
          shading: { fill: isEven ? "FFFFFF" : COLOR_BG_ROW_ALT, type: ShadingType.CLEAR },
          margins: { top: 90, bottom: 90, left: 140, right: 140 },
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

// Form-based Specification Table (Slide 51-52 format)
function createFormBasedSpec(fieldValues) {
  const rows = Object.entries(fieldValues).map(([field, val]) => {
    return new TableRow({
      children: [
        new TableCell({
          width: { size: 28, type: WidthType.PERCENTAGE },
          shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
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
          width: { size: 72, type: WidthType.PERCENTAGE },
          shading: { fill: "FFFFFF", type: ShadingType.CLEAR },
          margins: { top: 80, bottom: 80, left: 120, right: 120 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
            right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
          },
          children: [new Paragraph({
            spacing: { before: 20, after: 20, line: 240 },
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

console.log("Core table and specification helpers ready.");
