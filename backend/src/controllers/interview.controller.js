const pdfParse = require("pdf-parse");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const {
  generateInterviewReport,
  generateResumePdf,
} = require("../services/ai.service");

const interviewReportModel = require("../models/interviewReport.model");

// PDF.js standard fonts directory
const standardFontDataUrl = pathToFileURL(
  path.join(process.cwd(), "node_modules", "pdfjs-dist", "standard_fonts") +
    path.sep,
).href;

/**
 * @description Controller to generate interview report.
 */
async function generateInterViewReportController(req, res) {
  let parser;

  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        message: "Resume PDF file is required.",
      });
    }

    const { selfDescription, jobDescription } = req.body;

    if (!selfDescription || !jobDescription) {
      return res.status(400).json({
        message: "Self description and job description are required.",
      });
    }

    // Initialize PDF parser
    parser = new pdfParse.PDFParse({
      data: new Uint8Array(req.file.buffer),
      standardFontDataUrl,
    });

    // Extract resume text
    const resumeContent = await parser.getText();

    const resumeText = resumeContent.text?.trim();

    if (!resumeText) {
      return res.status(400).json({
        message: "Unable to extract text from the uploaded PDF.",
      });
    }

    // Generate AI interview report
    const interViewReportByAi = await generateInterviewReport({
      resume: resumeText,
      selfDescription,
      jobDescription,
    });

    // Save report
    const interviewReport = await interviewReportModel.create({
      user: req.user.id,
      resume: resumeText,
      selfDescription,
      jobDescription,
      ...interViewReportByAi,
    });

    return res.status(201).json({
      message: "Interview report generated successfully.",
      interviewReport,
    });
  } catch (error) {
    console.error("Interview report generation error:", error);

    return res.status(500).json({
      message: "Failed to generate interview report.",
      error: error.message,
    });
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
  try {
    const { interviewId } = req.params;

    const interviewReport = await interviewReportModel.findOne({
      _id: interviewId,
      user: req.user.id,
    });

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found.",
      });
    }

    return res.status(200).json({
      message: "Interview report fetched successfully.",
      interviewReport,
    });
  } catch (error) {
    console.error("Get interview report error:", error);

    return res.status(500).json({
      message: "Failed to fetch interview report.",
    });
  }
}

/**
 * @description Controller to get all interview reports.
 */
async function getAllInterviewReportsController(req, res) {
  try {
    const interviewReports = await interviewReportModel
      .find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .select(
        "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan",
      );

    return res.status(200).json({
      message: "Interview reports fetched successfully.",
      interviewReports,
    });
  } catch (error) {
    console.error("Get all interview reports error:", error);

    return res.status(500).json({
      message: "Failed to fetch interview reports.",
    });
  }
}

/**
 * @description Controller to generate resume PDF.
 */
async function generateResumePdfController(req, res) {
  try {
    const { interviewReportId } = req.params;

    const interviewReport =
      await interviewReportModel.findById(interviewReportId);

    if (!interviewReport) {
      return res.status(404).json({
        message: "Interview report not found.",
      });
    }

    const { resume, jobDescription, selfDescription } = interviewReport;

    const pdfBuffer = await generateResumePdf({
      resume,
      jobDescription,
      selfDescription,
    });

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`,
    });

    return res.send(pdfBuffer);
  } catch (error) {
    console.error("Generate resume PDF error:", error);

    return res.status(500).json({
      message: "Failed to generate resume PDF.",
    });
  }
}

module.exports = {
  generateInterViewReportController,
  getInterviewReportByIdController,
  getAllInterviewReportsController,
  generateResumePdfController,
};
