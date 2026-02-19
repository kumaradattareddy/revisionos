"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Comment } from "@/lib/types";

export default function ExportPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [copyStatus, setCopyStatus] = useState("Copy to Clipboard");

  useEffect(() => {
    async function fetchData() {
      const { data } = await supabase
        .from("comments")
        .select("*")
        .order("created_at", { ascending: true }); // Keep them in order of insertion usually corresponds to order in review
      setComments((data as Comment[]) || []);
    }
    fetchData();
  }, []);

  const generateReport = () => {
    let report = "# Response to Reviewers\n\n";

    // Group by Reviewer
    const reviewers = Array.from(new Set(comments.map(c => c.reviewer))).sort();

    reviewers.forEach(reviewer => {
        report += `## Reviewer: ${reviewer}\n\n`;
        
        const reviewerComments = comments.filter(c => c.reviewer === reviewer);
        
        reviewerComments.forEach(c => {
            report += `### Comment ${c.code}\n`;
            report += `**Reviewer Comment:** ${c.exact_comment}\n\n`;
            report += `**Response:**\n${c.response_text || "[Response pending...]"}\n\n`;
            if (c.integrated) {
                report += `*Action taken and integrated into manuscript.*\n\n`;
            }
            report += `---\n\n`;
        });
    });

    return report;
  };

  const handleCopy = () => {
    const text = generateReport();
    navigator.clipboard.writeText(text);
    setCopyStatus("Copied!");
    setTimeout(() => setCopyStatus("Copy to Clipboard"), 2000);
  };

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Export Responses</h1>
        <button 
            onClick={handleCopy}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition"
        >
            {copyStatus}
        </button>
      </div>

      <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 font-mono text-sm whitespace-pre-wrap">
        {generateReport()}
      </div>
    </main>
  );
}
