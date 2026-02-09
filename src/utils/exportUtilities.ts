import type { 
  ExportData, 
  ExportOptions, 
  AssessmentResult,
  BenchmarkData,
  Recommendation,
  TrendAnalysis,
  HistoricalAssessment
} from '../types';
import { domainInfo } from '../config/assessmentData';

/**
 * Generate PDF export of assessment results
 * Uses jsPDF library for PDF generation
 */
export async function generatePDFReport(exportData: ExportData): Promise<Blob> {
  // Dynamic import to avoid bundling jsPDF unless needed
  const { default: jsPDF } = await import('jspdf');
  await import('jspdf-autotable');
  
  const pdf = new jsPDF();
  const { assessmentResult, trendAnalysis, exportOptions } = exportData;
  
  // Document setup
  pdf.setFontSize(20);
  pdf.text('CTI Maturity Assessment Report', 20, 30);
  
  // Custom branding if provided
  if (exportOptions.customBranding?.organizationName) {
    pdf.setFontSize(16);
    pdf.text(exportOptions.customBranding.organizationName, 20, 50);
  }
  
  // Assessment details
  pdf.setFontSize(12);
  pdf.text(`Assessment Date: ${new Date(assessmentResult.timestamp).toLocaleDateString()}`, 20, 70);
  pdf.text(`Assessment Type: ${assessmentResult.assessmentType.toUpperCase()}`, 20, 80);
  pdf.text(`Participant: ${assessmentResult.userInfo.name}`, 20, 90);
  pdf.text(`Organization: ${assessmentResult.userInfo.industry} | ${assessmentResult.userInfo.companySize}`, 20, 100);
  
  // Overall score
  pdf.setFontSize(16);
  pdf.text('Overall Maturity Score', 20, 130);
  pdf.setFontSize(24);
  pdf.text(`${assessmentResult.overallPercentage}%`, 20, 150);
  
  // Domain scores table
  pdf.setFontSize(14);
  pdf.text('Domain Breakdown', 20, 180);
  
  const domainTableData = assessmentResult.domainScores.map(domain => [
    domainInfo[domain.domain].name,
    `${domain.percentage}%`,
    `${domain.score}/${domain.maxScore}`,
    getMaturityLevel(domain.percentage)
  ]);
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (pdf as any).autoTable({
    startY: 190,
    head: [['Domain', 'Score', 'Points', 'Maturity Level']],
    body: domainTableData,
    theme: 'grid',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [59, 130, 246] }
  });
  
  // Benchmarking section (if included)
  if (exportOptions.includeBenchmarks && assessmentResult.benchmarkData) {
    pdf.addPage();
    addBenchmarkingSection(pdf, assessmentResult.benchmarkData);
  }
  
  // Recommendations section (if included)
  if (exportOptions.includeRecommendations && assessmentResult.recommendations) {
    pdf.addPage();
    addRecommendationsSection(pdf, assessmentResult.recommendations);
  }
  
  // Historical trends (if included)
  if (exportOptions.includeHistorical && trendAnalysis) {
    pdf.addPage();
    addTrendsSection(pdf, trendAnalysis);
  }
  
  // Footer
  pdf.setFontSize(8);
  pdf.text(`Generated on ${new Date(exportData.generatedAt).toLocaleString()}`, 20, pdf.internal.pageSize.height - 20);
  pdf.text('Powered by CTI-CMM Assessment Platform', 20, pdf.internal.pageSize.height - 10);
  
  return new Blob([pdf.output('blob')], { type: 'application/pdf' });
}

/**
 * Generate Excel export of assessment results
 * Uses SheetJS (xlsx) library for Excel generation
 */
export async function generateExcelReport(exportData: ExportData): Promise<Blob> {
  // Dynamic import to avoid bundling xlsx unless needed
  const XLSX = await import('xlsx');
  
  const { assessmentResult } = exportData;
  const workbook = XLSX.utils.book_new();
  
  // Summary worksheet
  const summaryData = [
    ['CTI Maturity Assessment Report'],
    [''],
    ['Assessment Information'],
    ['Assessment ID', assessmentResult.assessmentId],
    ['Date', new Date(assessmentResult.timestamp).toLocaleDateString()],
    ['Type', assessmentResult.assessmentType.toUpperCase()],
    ['Participant', assessmentResult.userInfo.name],
    ['Email', assessmentResult.userInfo.email],
    ['Industry', assessmentResult.userInfo.industry],
    ['Company Size', assessmentResult.userInfo.companySize],
    ['Region', assessmentResult.userInfo.region],
    ['Job Title', assessmentResult.userInfo.title],
    [''],
    ['Overall Results'],
    ['Overall Score', `${assessmentResult.overallScore}/${assessmentResult.responses.length * 4}`],
    ['Overall Percentage', `${assessmentResult.overallPercentage}%`],
    ['Maturity Level', getMaturityLevel(assessmentResult.overallPercentage)],
    [''],
    ['Domain Scores'],
    ['Domain', 'Score', 'Max Score', 'Percentage', 'Maturity Level']
  ];
  
  assessmentResult.domainScores.forEach(domain => {
    summaryData.push([
      domainInfo[domain.domain].name,
      domain.score.toString(),
      domain.maxScore.toString(),
      `${domain.percentage}%`,
      getMaturityLevel(domain.percentage)
    ]);
  });
  
  const summaryWorksheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summaryWorksheet, 'Summary');
  
  // Detailed responses worksheet
  const responsesData = [
    ['Question ID', 'Domain', 'Question Text', 'Answer', 'Score', 'Points Possible']
  ];
  
  // Note: For full implementation, you would need access to the question text
  // This is a simplified version
  assessmentResult.responses.forEach(response => {
    responsesData.push([
      response.questionId,
      response.domain.toUpperCase(),
      'Question text would be loaded from question data',
      response.answer,
      response.score.toString(),
      '4'
    ]);
  });
  
  const responsesWorksheet = XLSX.utils.aoa_to_sheet(responsesData);
  XLSX.utils.book_append_sheet(workbook, responsesWorksheet, 'Detailed Responses');
  
  // Benchmarking worksheet (if included)
  if (exportData.exportOptions.includeBenchmarks && assessmentResult.benchmarkData) {
    const benchmarkData = createBenchmarkWorksheet(assessmentResult.benchmarkData, assessmentResult);
    const benchmarkWorksheet = XLSX.utils.aoa_to_sheet(benchmarkData);
    XLSX.utils.book_append_sheet(workbook, benchmarkWorksheet, 'Benchmarking');
  }
  
  // Recommendations worksheet (if included)
  if (exportData.exportOptions.includeRecommendations && assessmentResult.recommendations) {
    const recommendationsData = createRecommendationsWorksheet(assessmentResult.recommendations);
    const recommendationsWorksheet = XLSX.utils.aoa_to_sheet(recommendationsData);
    XLSX.utils.book_append_sheet(workbook, recommendationsWorksheet, 'Recommendations');
  }
  
  // Generate Excel file
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([excelBuffer], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  });
}

/**
 * Generate JSON export of assessment results
 */
export function generateJSONExport(exportData: ExportData): Blob {
  const jsonData = {
    exportMetadata: {
      exportedAt: exportData.generatedAt,
      exportOptions: exportData.exportOptions,
      version: '1.0'
    },
    assessmentResult: exportData.assessmentResult,
    historicalData: exportData.historicalData || [],
    trendAnalysis: exportData.trendAnalysis || null
  };
  
  const jsonString = JSON.stringify(jsonData, null, 2);
  return new Blob([jsonString], { type: 'application/json' });
}

/**
 * Main export function that routes to appropriate format
 */
export async function exportAssessment(
  assessmentResult: AssessmentResult,
  exportOptions: ExportOptions,
  historicalData?: HistoricalAssessment[],
  trendAnalysis?: TrendAnalysis
): Promise<{ blob: Blob; filename: string }> {
  const exportData: ExportData = {
    assessmentResult,
    exportOptions,
    historicalData,
    trendAnalysis,
    generatedAt: new Date().toISOString()
  };
  
  const timestamp = new Date().toISOString().split('T')[0];
  const baseFilename = `cti-assessment-${assessmentResult.userInfo.name.replace(/\s+/g, '-').toLowerCase()}-${timestamp}`;
  
  let blob: Blob;
  let extension: string;
  
  switch (exportOptions.format) {
    case 'pdf':
      blob = await generatePDFReport(exportData);
      extension = 'pdf';
      break;
    case 'excel':
      blob = await generateExcelReport(exportData);
      extension = 'xlsx';
      break;
    case 'json':
      blob = generateJSONExport(exportData);
      extension = 'json';
      break;
    default:
      throw new Error(`Unsupported export format: ${exportOptions.format}`);
  }
  
  return {
    blob,
    filename: `${baseFilename}.${extension}`
  };
}

// Helper functions for PDF generation
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addBenchmarkingSection(pdf: any, benchmarkData: BenchmarkData): void {
  pdf.setFontSize(16);
  pdf.text('Industry Benchmarking', 20, 30);
  
  const benchmarkTableData = [
    ['Metric', 'Your Score', 'Industry Average', 'Percentile'],
    ['Overall Maturity', `${benchmarkData.industry.average}%`, `${benchmarkData.industry.average}%`, `${benchmarkData.industry.percentile}th`],
    ['Company Size Comparison', '-', `${benchmarkData.companySize.average}%`, `${benchmarkData.companySize.percentile}th`],
    ['Regional Comparison', '-', `${benchmarkData.region.average}%`, `${benchmarkData.region.percentile}th`]
  ];
  
  Object.entries(benchmarkData.domainComparisons).forEach(([domain, comparison]) => {
    benchmarkTableData.push([
      domainInfo[domain as keyof typeof domainInfo].name,
      `${comparison.userScore}%`,
      `${comparison.industryAverage}%`,
      `${comparison.percentile}th`
    ]);
  });
  
  pdf.autoTable({
    startY: 50,
    head: [benchmarkTableData[0]],
    body: benchmarkTableData.slice(1),
    theme: 'grid',
    styles: { fontSize: 9 },
    headStyles: { fillColor: [34, 197, 94] }
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addRecommendationsSection(pdf: any, recommendations: Recommendation[]): void {
  pdf.setFontSize(16);
  pdf.text('Improvement Recommendations', 20, 30);
  
  let currentY = 50;
  
  recommendations.forEach((rec, index) => {
    if (currentY > 250) {
      pdf.addPage();
      currentY = 30;
    }
    
    pdf.setFontSize(12);
    pdf.text(`${index + 1}. ${rec.title} (${rec.priority.toUpperCase()} Priority)`, 20, currentY);
    
    pdf.setFontSize(10);
    const splitDescription = pdf.splitTextToSize(rec.description, 170);
    pdf.text(splitDescription, 20, currentY + 10);
    
    currentY += 10 + (splitDescription.length * 5) + 5;
    
    pdf.text('Action Items:', 20, currentY);
    currentY += 8;
    
    rec.actionItems.forEach((item: string) => {
      const splitItem = pdf.splitTextToSize(`• ${item}`, 165);
      pdf.text(splitItem, 25, currentY);
      currentY += splitItem.length * 5 + 2;
    });
    
    currentY += 10;
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function addTrendsSection(pdf: any, trendAnalysis: TrendAnalysis): void {
  pdf.setFontSize(16);
  pdf.text('Historical Trends Analysis', 20, 30);
  
  pdf.setFontSize(12);
  pdf.text(`Overall Trend: ${trendAnalysis.overallTrend.toUpperCase()}`, 20, 50);
  pdf.text(`Change: ${trendAnalysis.trendPercentage > 0 ? '+' : ''}${trendAnalysis.trendPercentage.toFixed(1)}%`, 20, 65);
  
  const trendTableData = [
    ['Domain', 'Trend', 'Change %']
  ];
  
  Object.entries(trendAnalysis.domainTrends).forEach(([domain, trend]) => {
    trendTableData.push([
      domainInfo[domain as keyof typeof domainInfo].name,
      trend.trend.toUpperCase(),
      `${trend.changePercentage > 0 ? '+' : ''}${trend.changePercentage.toFixed(1)}%`
    ]);
  });
  
  pdf.autoTable({
    startY: 80,
    head: [trendTableData[0]],
    body: trendTableData.slice(1),
    theme: 'grid',
    styles: { fontSize: 10 }
  });
}

// Helper functions for Excel generation
function createBenchmarkWorksheet(benchmarkData: BenchmarkData, assessmentResult: AssessmentResult): string[][] {
  const data = [
    ['Industry Benchmarking Analysis'],
    [''],
    ['Overall Comparison'],
    ['Metric', 'Your Score', 'Benchmark Average', 'Percentile', 'Sample Size'],
    ['Industry Average', `${assessmentResult.overallPercentage}%`, `${benchmarkData.industry.average}%`, `${benchmarkData.industry.percentile}th`, benchmarkData.industry.sampleSize.toString()],
    ['Company Size', `${assessmentResult.overallPercentage}%`, `${benchmarkData.companySize.average}%`, `${benchmarkData.companySize.percentile}th`, benchmarkData.companySize.sampleSize.toString()],
    ['Regional', `${assessmentResult.overallPercentage}%`, `${benchmarkData.region.average}%`, `${benchmarkData.region.percentile}th`, benchmarkData.region.sampleSize.toString()],
    [''],
    ['Domain Comparisons'],
    ['Domain', 'Your Score', 'Industry Average', 'Percentile']
  ];
  
  Object.entries(benchmarkData.domainComparisons).forEach(([domain, comparison]) => {
    data.push([
      domainInfo[domain as keyof typeof domainInfo].name,
      `${comparison.userScore}%`,
      `${comparison.industryAverage}%`,
      `${comparison.percentile}th`
    ]);
  });
  
  return data;
}

function createRecommendationsWorksheet(recommendations: Recommendation[]): string[][] {
  const data = [
    ['Improvement Recommendations'],
    [''],
    ['Priority', 'Domain', 'Title', 'Description', 'Effort Estimate', 'Expected Impact']
  ];
  
  recommendations.forEach(rec => {
    data.push([
      rec.priority.toUpperCase(),
      rec.domain.toUpperCase(),
      rec.title,
      rec.description,
      rec.estimatedEffort,
      rec.expectedImpact
    ]);
    
    // Add action items as separate rows
    rec.actionItems.forEach((item: string, index: number) => {
      data.push([
        index === 0 ? 'Action Items:' : '',
        '',
        '',
        `• ${item}`,
        '',
        ''
      ]);
    });
    
    data.push(['', '', '', '', '', '']); // Empty row for spacing
  });
  
  return data;
}

// Utility function to determine maturity level
function getMaturityLevel(percentage: number): string {
  if (percentage >= 85) return 'Optimized & Integrated';
  if (percentage >= 65) return 'Defined & Repeatable';
  if (percentage >= 45) return 'Emerging';
  return 'Ad hoc';
}