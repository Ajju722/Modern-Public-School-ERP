export interface AIResponse {
  answer: string;
  confidence: number;
  suggestions?: string[];
}

export async function processAIChatRequest(prompt: string, role = 'GUEST'): Promise<AIResponse> {
  const query = prompt.toLowerCase();

  if (query.includes('admission') || query.includes('apply') || query.includes('eligibility')) {
    return {
      answer: "Welcome to Modern Public School! Admissions for Academic Session 2026-27 are currently OPEN for Pre-Nursery through Grade XI (Science & Commerce). Minimum age for Grade I is 5.5 years as of March 31st. You can fill out the online admission form in our portal or schedule a campus visit.",
      confidence: 0.98,
      suggestions: ["View Fee Structure", "Fill Online Admission Form", "Schedule Campus Tour", "Contact Admissions Office"]
    };
  }

  if (query.includes('fee') || query.includes('payment') || query.includes('dues')) {
    return {
      answer: "Fees can be paid online via UPI, Credit/Debit cards, or Net Banking in our ERP Portal. Tuition fees for Class 10 are ₹24,500 per term. Payments received after the 15th of the due month attract a standard late charge of ₹100/day.",
      confidence: 0.96,
      suggestions: ["Pay Fees Online", "Download Fee Receipt", "View Scholarship Criteria"]
    };
  }

  if (query.includes('curriculum') || query.includes('cbse') || query.includes('subject')) {
    return {
      answer: "Modern Public School is affiliated with CBSE (Affiliation No. 2730198). We offer Science (PCM/PCB with AI & Computer Science), Commerce with Applied Mathematics, and Humanities in Senior Secondary.",
      confidence: 0.95,
      suggestions: ["Explore Academics", "View Faculty Profiles", "Download Syllabus"]
    };
  }

  if (query.includes('bus') || query.includes('transport') || query.includes('route')) {
    return {
      answer: "Our transport network covers 18 dedicated GPS-tracked AC buses servicing Rohini, Pitampura, Shalimar Bagh, Paschim Vihar, and Ashok Vihar. Live bus tracking is available in the Parent ERP Portal.",
      confidence: 0.94,
      suggestions: ["Track Bus Live", "View Bus Routes", "Transport Manager Contact"]
    };
  }

  if (query.includes('performance') || query.includes('result') || query.includes('grade')) {
    return {
      answer: "AI Performance Insight: The overall academic trajectory for Class 10-A is positive (Average 84.2%). Aarav Gupta shows high aptitude in Physics (93%) and Mathematics (91%), but could benefit from additional practice in Hindi Literature.",
      confidence: 0.92,
      suggestions: ["Generate Full Report Card", "Schedule Teacher Conference", "View Remedial Schedule"]
    };
  }

  // Default intelligent fallback
  return {
    answer: `Thank you for reaching out to EduSphere AI Assistant for Modern Public School. Regarding "${prompt}", our system indicates that all relevant school guidelines, circulars, and portal services are active. How can I assist you further?`,
    confidence: 0.90,
    suggestions: ["Admissions Information", "Student ERP Login", "School Transport & Hostel", "Principal's Office"]
  };
}
