import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, reviewer, section, priority, exact_comment, required_action, assigned_to } = body;

    if (!code || !exact_comment) {
      return NextResponse.json({ error: "Code and comment are required" }, { status: 400 });
    }

    const newComment = {
      code: code || "CUSTOM",
      reviewer: reviewer || "Self",
      section: section || "General",
      priority: priority || "MEDIUM",
      category: "Custom",
      exact_comment,
      required_action: required_action || "",
      risk_weight: priority === "HIGH" ? 3 : priority === "MEDIUM" ? 2 : 1,
      status: "Not Started",
      integrated: false,
      response_written: false,
      assigned_to: assigned_to || null,
      phase: 4,
      project_id: "3830dc16-1f3a-44e0-9e24-3dfed8b58a1e",
    };

    const { data, error } = await supabase
      .from("comments")
      .insert(newComment)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
