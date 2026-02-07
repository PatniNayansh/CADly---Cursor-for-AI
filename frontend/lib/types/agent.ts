export interface AgentEvent {
  type: "phase" | "model_handoff" | "finding" | "final" | "error";
  data?: any;
  phase?: string;
  message?: string;
  progress?: number;
}
