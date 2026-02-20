export type Comment = {
  id: string;
  code: string;
  reviewer: string;
  section: string;
  priority: "HIGH" | "MEDIUM" | "MINOR";
  category: string;
  status: string;
  exact_comment: string;
  required_action: string;
  response_written: boolean;
  response_text?: string;
  integrated: boolean;
  risk_weight: number;
  phase?: number;
  assigned_to?: string;
  notes?: string;
};
